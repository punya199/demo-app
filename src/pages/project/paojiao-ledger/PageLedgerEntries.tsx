import { ConfigProvider, message, Pagination } from 'antd'
import dayjs from 'dayjs'
import { CSSProperties, useEffect, useMemo, useRef, useState } from 'react'
import { MdFilterAltOff } from 'react-icons/md'
import {
  assignableRounds,
  filterEntriesByItems,
  filterEntriesByMonth,
  getItemChips,
  getMonthChips,
  roundToSave,
} from './ledger-calculations'
import { useLedgerContext } from './ledger-context'
import { EditEntryFormValues, EditEntryModal } from './EditEntryModal'
import { fmtFull, THB } from './ledger-format'
import { LedgerDatePicker } from './LedgerDatePicker'
import { LedgerItemEditorModal } from './LedgerItemEditorModal'
import { LedgerItemSelect } from './LedgerItemSelect'
import { LedgerRoundSelect, LedgerRoundTag } from './LedgerRoundSelect'
import { RoundCelebration } from './RoundCelebration'
import {
  ledgerErrorMessage,
  useAddLedgerEntry,
  useDeleteLedgerEntry,
  useEditLedgerEntry,
} from './ledger-query'
import { ledgerColor, ledgerFont } from './ledger-tokens'
import { LedgerEntry, LedgerEntryDirection } from './ledger-types'
import { LedgerCard, LedgerEmptyState, LedgerField, LedgerH1 } from './ledger-ui'
import {
  ledgerInputStyle,
  ledgerMonoInputStyle,
  ledgerPillStyle,
  ledgerPrimaryButtonStyle,
} from './ledger-ui-styles'

// Four independent optional amount fields, not one exclusive direction picker - a currency
// exchange (แลกเงิน) needs both an in and an out at once, and an oil sale paid partly cash/partly
// bank needs both cash and bank on the in side at once. Forcing those into two separate rows
// used to risk splitting one settlement into two rounds if the rows ever landed non-adjacent
// (see deriveRounds' same-item-run handling in ledger-sheet-parser.ts).
const MONEY_FIELDS: { key: LedgerEntryDirection; label: string; dir: 'in' | 'out' }[] = [
  { key: 'inCash', label: 'เข้า · เงินสด', dir: 'in' },
  { key: 'inBank', label: 'เข้า · บัญชี', dir: 'in' },
  { key: 'outCash', label: 'ออก · เงินสด', dir: 'out' },
  { key: 'outBank', label: 'ออก · บัญชี', dir: 'out' },
]

const numCellStyle = { fontFamily: ledgerFont.mono, fontSize: 15, textAlign: 'right' as const }
// วันที่ 100 / รายการ 150 (fixed, ellipsis-truncated if longer) / เงินเข้า+เงินออก 75 each /
// หมายเหตุ flexible (minmax(0,1fr) - a plain 1fr won't shrink below its content's width, which
// is what let the item/note cells wrap ugly one-word-per-line at in-between widths) / จัดการ 68
// (wide enough for the bordered pill button, not just the plain text link it used to be).
const ROW_TEMPLATE = '100px 150px 75px 75px 70px minmax(0, 1fr) 68px'
const truncateStyle: CSSProperties = {
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
}

// Small bordered pill, same visual language as ledgerPillStyle - previously a bare underlined
// text link, which read as an odd one-off next to every other clickable control on this page.
const rowActionStyle: CSSProperties = {
  border: `1px solid ${ledgerColor.inputBorder}`,
  background: ledgerColor.cardSurface,
  borderRadius: 99,
  padding: '4px 12px',
  fontSize: 12,
  fontWeight: 500,
  fontFamily: ledgerFont.sans,
  color: ledgerColor.textSecondary,
  cursor: 'pointer',
  transition: 'border-color 0.15s ease, color 0.15s ease',
}

const PAGE_SIZE = 50

const PageLedgerEntries = () => {
  const { data, base } = useLedgerContext()
  const addLedgerEntry = useAddLedgerEntry()
  const editLedgerEntry = useEditLedgerEntry()
  const deleteLedgerEntry = useDeleteLedgerEntry()

  const [fDate, setFDate] = useState(dayjs().format('YYYY-MM-DD'))
  const [fItem, setFItem] = useState(data.items[0])
  const [fAmounts, setFAmounts] = useState<Record<LedgerEntryDirection, string>>({
    inCash: '',
    inBank: '',
    outCash: '',
    outBank: '',
  })
  const [fNote, setFNote] = useState('')
  const [fRound, setFRound] = useState('')
  const [month, setMonth] = useState('all')
  const [itemFilter, setItemFilter] = useState<Set<string>>(new Set())
  const [page, setPage] = useState(1)
  const tableRef = useRef<HTMLElement>(null)
  const [editingEntry, setEditingEntry] = useState<LedgerEntry | null>(null)
  const [managingItems, setManagingItems] = useState(false)
  const [celebrateProfit, setCelebrateProfit] = useState<number | null>(null)

  // Fires the celebration when a fresh round shows up in refetched data with profit > 0 - not
  // inside handleSubmit's onSuccess, since that fires before the invalidated query has actually
  // refetched, so base.rounds there would still be the stale pre-add list. null on the first run
  // means "just mounted", not "a round closed" - it only compares against a real previous count.
  const prevRoundsCountRef = useRef<number | null>(null)
  useEffect(() => {
    const count = base.rounds.length
    if (prevRoundsCountRef.current === null) {
      prevRoundsCountRef.current = count
      return
    }
    if (count > prevRoundsCountRef.current) {
      const newest = base.rounds[base.rounds.length - 1]
      if (newest && newest.profit > 0) setCelebrateProfit(newest.profit)
    }
    prevRoundsCountRef.current = count
  }, [base.rounds])

  const monthChips = useMemo(() => getMonthChips(base.entries), [base.entries])
  // Chip list is built from all entries, not the month-filtered subset, so the row of item pills
  // stays stable as the user switches months instead of pills popping in and out.
  const itemChips = useMemo(() => getItemChips(base.entries), [base.entries])
  const toggleItemFilter = (item: string) => {
    setPage(1)
    setItemFilter((prev) => {
      const next = new Set(prev)
      if (next.has(item)) next.delete(item)
      else next.add(item)
      return next
    })
  }

  const filtered = useMemo(() => {
    const byMonth = filterEntriesByMonth(base.entries, month)
    return filterEntriesByItems(byMonth, itemFilter)
  }, [base.entries, month, itemFilter])
  // Sort by date, not just row order - an entry logged for an earlier date still gets appended
  // at the next sheet row (rows track when it was entered, not what date it's for), so a plain
  // reverse() puts it in the wrong place whenever an entry is backdated.
  const visible = useMemo(
    () => [...filtered].sort((a, b) => b.date.localeCompare(a.date) || b.row - a.row),
    [filtered]
  )
  // Clamped because deleting the only entry on the last page leaves `page` past the end.
  const currentPage = Math.min(page, Math.max(1, Math.ceil(visible.length / PAGE_SIZE)))
  const pageRows = visible.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)
  // Totals cover everything that matches the filters, not just the page on screen.
  const visibleIn = filtered.reduce((a, e) => a + e.inCash + e.inBank, 0)
  const visibleOut = filtered.reduce((a, e) => a + e.outCash + e.outBank, 0)
  const addFormRounds = assignableRounds(base.rounds, fDate, fItem)

  const handleSubmit = () => {
    const inCash = parseFloat(fAmounts.inCash) || 0
    const inBank = parseFloat(fAmounts.inBank) || 0
    const outCash = parseFloat(fAmounts.outCash) || 0
    const outBank = parseFloat(fAmounts.outBank) || 0
    const amounts = [inCash, inBank, outCash, outBank]
    const total = inCash + inBank + outCash + outBank
    if (!total || !fDate || amounts.some((a) => a < 0)) {
      message.warning('ใส่วันที่และจำนวนเงินอย่างน้อย 1 ช่องก่อน')
      return
    }
    const round = roundToSave(base.rounds, fDate, fItem, fRound)
    const entry = { date: fDate, item: fItem, inCash, inBank, outCash, outBank, note: fNote, round }
    addLedgerEntry.mutate(entry, {
      onSuccess: () => {
        setFAmounts({ inCash: '', inBank: '', outCash: '', outBank: '' })
        setFNote('')
        setFRound('')
        setPage(1)
        message.success(`บันทึกแล้ว · ${THB(total)} บาท`)
      },
      // The form keeps what was typed, so a failed save can be retried without re-entering it.
      onError: (error) =>
        message.error(ledgerErrorMessage(error, 'บันทึกไม่สำเร็จ เช็กในรายการก่อนกดบันทึกซ้ำ')),
    })
  }

  const handleEditSave = (row: number, values: EditEntryFormValues) => {
    const entry = {
      date: values.date,
      item: values.item,
      inCash: values.inCash || 0,
      inBank: values.inBank || 0,
      outCash: values.outCash || 0,
      outBank: values.outBank || 0,
      note: values.note,
      round: values.round,
    }
    const total = entry.inCash + entry.inBank + entry.outCash + entry.outBank
    editLedgerEntry.mutate(
      { row, rev: editingEntry?.rev, entry },
      {
        onSuccess: () => message.success(`แก้ไขแล้ว · ${THB(total)} บาท`),
        onError: (error) =>
          message.error(ledgerErrorMessage(error, 'แก้ไขไม่สำเร็จ ลองใหม่อีกครั้ง')),
      }
    )
  }

  const handleDeleteEntry = (row: number) => {
    deleteLedgerEntry.mutate(
      { row, rev: editingEntry?.rev },
      {
        onSuccess: () => message.success('ลบรายการแล้ว'),
        onError: (error) => message.error(ledgerErrorMessage(error, 'ลบไม่สำเร็จ ลองใหม่อีกครั้ง')),
      }
    )
  }

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 26,
        maxWidth: 800,
        margin: '0 auto',
        width: '100%',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'baseline',
          justifyContent: 'space-between',
          gap: 20,
        }}
      >
        <LedgerH1>รายการ</LedgerH1>
        <div style={{ fontSize: 13.5, color: ledgerColor.textMuted }}>เรียงจากใหม่ไปเก่า</div>
      </div>

      <LedgerCard>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            flexWrap: 'wrap',
          }}
        >
          <span style={{ fontSize: 20, fontWeight: 700 }}>เพิ่มรายการ</span>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={addLedgerEntry.isPending}
            className="paojiao-ledger-primary-btn"
            style={{ ...ledgerPrimaryButtonStyle, opacity: addLedgerEntry.isPending ? 0.6 : 1 }}
          >
            {addLedgerEntry.isPending ? 'กำลังบันทึก...' : 'บันทึกรายการ'}
          </button>
        </div>
        <div
          className="paojiao-ledger-add-grid"
          style={{
            display: 'grid',
            // Last column is minmax(0, 1fr), not a bare 1fr - a bare 1fr track won't shrink below
            // the note input's own intrinsic min-content width, which pushed it (and its label)
            // past the card's right edge at narrower viewport widths instead of shrinking to fit.
            // Same class of overflow bug as the summary line chart (see LineChartCard). Below
            // 680px there isn't room for the three fixed fields plus a usable note field, so this
            // stacks to 2 columns there (see the @media rule below) instead of squeezing indefinitely.
            gridTemplateColumns: '116px 145px 170px minmax(0, 1fr)',
            gap: 14,
          }}
        >
          <LedgerField label="วันที่">
            <LedgerDatePicker value={fDate} onChange={setFDate} />
          </LedgerField>
          <LedgerField label="รายการ">
            <LedgerItemSelect
              value={fItem}
              items={data.items}
              onChange={setFItem}
              onManageClick={() => setManagingItems(true)}
            />
          </LedgerField>
          <LedgerField label="นับในรอบ">
            <LedgerRoundSelect
              rounds={addFormRounds}
              value={fRound}
              onChange={setFRound}
              disabled={addFormRounds.length === 0}
            />
          </LedgerField>
          <LedgerField label="หมายเหตุ" style={{ minWidth: 0 }}>
            <input
              type="text"
              value={fNote}
              onChange={(e) => setFNote(e.target.value)}
              placeholder="ไม่ใส่ก็ได้"
              style={ledgerInputStyle}
            />
          </LedgerField>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span style={{ fontSize: 12.5, color: ledgerColor.textMuted }}>
            เข้า / ออก · ใส่ได้มากกว่า 1 ช่อง (เช่น แลกเงิน หรือขายได้ทั้งเงินสด+บัญชี)
          </span>
          <div
            className="paojiao-ledger-pills-grid"
            style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}
          >
            {MONEY_FIELDS.map((f) => (
              <LedgerField
                key={f.key}
                label={f.label}
                className="paojiao-ledger-money-field"
                style={{ width: 108 }}
                labelStyle={{ color: f.dir === 'in' ? ledgerColor.moneyIn : ledgerColor.moneyOut }}
              >
                <input
                  type="number"
                  value={fAmounts[f.key]}
                  onChange={(e) => setFAmounts((prev) => ({ ...prev, [f.key]: e.target.value }))}
                  placeholder="0"
                  style={ledgerMonoInputStyle}
                />
              </LedgerField>
            ))}
          </div>
        </div>
      </LedgerCard>

      <LedgerCard style={{ gap: 14 }}>
        {/* Labeled + separated from the item-filter group below - both rows used the exact same
            pill style with only a small gap between them, which read as one long undifferentiated
            block of pills rather than two separate filters (month vs. item). */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <span
            style={{
              fontSize: 11.5,
              fontWeight: 700,
              color: ledgerColor.textFaint,
              letterSpacing: '0.04em',
            }}
          >
            เดือน
          </span>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            {monthChips.map((m) => (
              <button
                key={m.key}
                type="button"
                onClick={() => {
                  setMonth(m.key)
                  setPage(1)
                }}
                style={ledgerPillStyle(month === m.key)}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        <div style={{ height: 1, background: ledgerColor.rowDivider }} />

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <span
            style={{
              fontSize: 11.5,
              fontWeight: 700,
              color: ledgerColor.textFaint,
              letterSpacing: '0.04em',
            }}
          >
            รายการ
          </span>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <button
              type="button"
              onClick={() => {
                setItemFilter(new Set())
                setPage(1)
              }}
              style={ledgerPillStyle(itemFilter.size === 0)}
            >
              ทุกรายการ
            </button>
            {itemChips.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => toggleItemFilter(item)}
                style={ledgerPillStyle(itemFilter.has(item))}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      </LedgerCard>

      <section ref={tableRef} style={{ ...LedgerCardOverflowStyle, scrollMarginTop: 80 }}>
        <div className="paojiao-ledger-table-desktop">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: ROW_TEMPLATE,
              gap: 12,
              padding: '13px 22px',
              background: ledgerColor.tableHeader,
              fontSize: 12,
              fontWeight: 600,
              color: ledgerColor.textMuted,
              letterSpacing: '0.03em',
            }}
          >
            <span>วันที่</span>
            <span>รายการ</span>
            <span style={{ textAlign: 'right' }}>เงินเข้า</span>
            <span style={{ textAlign: 'right' }}>เงินออก</span>
            <span style={{ textAlign: 'center' }}>รูปแบบ</span>
            <span>หมายเหตุ</span>
            <span style={{ textAlign: 'center' }}>จัดการ</span>
          </div>
          {visible.length === 0 && (
            <LedgerEmptyState
              icon={MdFilterAltOff}
              title="ไม่พบรายการ"
              subtitle={
                base.entries.length === 0
                  ? 'ยังไม่มีรายการบันทึกไว้'
                  : 'ลองเปลี่ยนเดือนหรือหมวดหมู่ที่เลือกไว้ดูนะ'
              }
            />
          )}
          {pageRows.map((e, i) => {
            const vIn = e.inCash + e.inBank
            const vOut = e.outCash + e.outBank
            // Usually just one, but a cash<->bank transfer entry has both sides at once.
            const formats = [
              e.inCash > 0 || e.outCash > 0 ? 'เงินสด' : null,
              e.inBank > 0 || e.outBank > 0 ? 'บัญชี' : null,
            ].filter((f): f is string => f !== null)
            return (
              <div
                key={e.id}
                style={{
                  display: 'grid',
                  gridTemplateColumns: ROW_TEMPLATE,
                  gap: 12,
                  padding: '11px 22px',
                  borderBottom: `1px solid ${ledgerColor.rowDivider}`,
                  background: i % 2 ? ledgerColor.cardSurface : ledgerColor.cardSurfaceAlt,
                  alignItems: 'center',
                }}
              >
                <span
                  style={{
                    fontFamily: ledgerFont.mono,
                    fontSize: 13.5,
                    color: ledgerColor.textMuted,
                  }}
                >
                  {fmtFull(e.date)}
                </span>
                <span style={{ fontSize: 14.5, fontWeight: 500, ...truncateStyle }} title={e.item}>
                  {e.item}
                </span>
                <span
                  style={{
                    ...numCellStyle,
                    color: ledgerColor.moneyIn,
                    fontWeight: vIn ? 500 : 400,
                  }}
                >
                  {vIn ? THB(vIn) : ''}
                </span>
                <span
                  style={{
                    ...numCellStyle,
                    color: ledgerColor.moneyOut,
                    fontWeight: vOut ? 500 : 400,
                  }}
                >
                  {vOut ? THB(vOut) : ''}
                </span>
                <span style={{ fontSize: 13, color: ledgerColor.textFaint, textAlign: 'center' }}>
                  {formats.join(' / ')}
                </span>
                <span
                  style={{ fontSize: 13, color: ledgerColor.textFaint, ...truncateStyle }}
                  title={e.note}
                >
                  {e.round && (
                    <span style={{ marginRight: 6 }}>
                      <LedgerRoundTag round={e.round} />
                    </span>
                  )}
                  {e.note}
                </span>
                <div style={{ textAlign: 'center' }}>
                  <button
                    type="button"
                    onClick={() => setEditingEntry(e)}
                    className="paojiao-ledger-row-action"
                    style={rowActionStyle}
                  >
                    แก้ไข
                  </button>
                </div>
              </div>
            )
          })}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: ROW_TEMPLATE,
              gap: 12,
              padding: '15px 22px',
              borderTop: `2px solid ${ledgerColor.cardBorder}`,
              background: ledgerColor.tableFooter,
            }}
          >
            <span style={{ fontSize: 13, fontWeight: 600, color: ledgerColor.textMuted }}>รวม</span>
            <span style={{ fontSize: 13, color: ledgerColor.textFaint }}>
              {visible.length} รายการ
            </span>
            <span
              style={{
                fontFamily: ledgerFont.mono,
                fontSize: 15,
                fontWeight: 600,
                textAlign: 'right',
                color: ledgerColor.moneyIn,
              }}
            >
              {THB(visibleIn)}
            </span>
            <span
              style={{
                fontFamily: ledgerFont.mono,
                fontSize: 15,
                fontWeight: 600,
                textAlign: 'right',
                color: ledgerColor.moneyOut,
              }}
            >
              {THB(visibleOut)}
            </span>
            <span />
            <span />
            <span />
          </div>
        </div>

        <div className="paojiao-ledger-table-mobile" style={{ display: 'none' }}>
          {visible.length === 0 && (
            <LedgerEmptyState
              icon={MdFilterAltOff}
              title="ไม่พบรายการ"
              subtitle={
                base.entries.length === 0
                  ? 'ยังไม่มีรายการบันทึกไว้'
                  : 'ลองเปลี่ยนเดือนหรือหมวดหมู่ที่เลือกไว้ดูนะ'
              }
            />
          )}
          {pageRows.map((e, i) => {
            // Usually exactly one of these four is non-zero, but a cash<->bank transfer entry
            // (e.g. "ถอนเงิน") can have both an in and an out side at once - show every side
            // that's actually non-zero rather than picking just one and silently dropping the
            // other.
            const moneyLines = [
              { amount: e.inCash, label: 'เงินสดเข้า', color: ledgerColor.moneyIn },
              { amount: e.inBank, label: 'เงินเข้าบัญชี', color: ledgerColor.moneyIn },
              { amount: e.outCash, label: 'เงินสดจ่าย', color: ledgerColor.moneyOut },
              { amount: e.outBank, label: 'เงินออกบัญชี', color: ledgerColor.moneyOut },
            ].filter((line) => line.amount > 0)
            return (
              <div
                key={e.id}
                style={{
                  padding: '10px 16px',
                  borderBottom: `1px solid ${ledgerColor.rowDivider}`,
                  background: i % 2 ? ledgerColor.cardSurface : ledgerColor.cardSurfaceAlt,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 4,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'baseline',
                    justifyContent: 'space-between',
                    gap: 10,
                  }}
                >
                  <span style={{ fontSize: 14, fontWeight: 500, minWidth: 0 }}>
                    <span
                      style={{
                        fontFamily: ledgerFont.mono,
                        fontSize: 12.5,
                        color: ledgerColor.textMuted,
                        marginRight: 8,
                      }}
                    >
                      {fmtFull(e.date)}
                    </span>
                    {e.item}
                    {e.round && (
                      <span style={{ marginLeft: 6 }}>
                        <LedgerRoundTag round={e.round} />
                      </span>
                    )}
                  </span>
                  <button
                    type="button"
                    onClick={() => setEditingEntry(e)}
                    className="paojiao-ledger-row-action"
                    style={{ ...rowActionStyle, flexShrink: 0 }}
                  >
                    แก้ไข
                  </button>
                </div>
                {moneyLines.map((line, idx) => (
                  <div
                    key={line.label}
                    style={{
                      display: 'flex',
                      alignItems: 'baseline',
                      justifyContent: 'space-between',
                      gap: 10,
                    }}
                  >
                    <span
                      style={{ fontFamily: ledgerFont.mono, fontSize: 14.5, color: line.color }}
                    >
                      {line.label} {THB(line.amount)} บาท
                    </span>
                    {idx === 0 && e.note && (
                      <span style={{ fontSize: 12, color: ledgerColor.textFaint }}>{e.note}</span>
                    )}
                  </div>
                ))}
              </div>
            )
          })}
          <div
            style={{
              padding: '12px 16px',
              borderTop: `2px solid ${ledgerColor.cardBorder}`,
              background: ledgerColor.tableFooter,
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: 13,
            }}
          >
            <span style={{ fontWeight: 600, color: ledgerColor.textMuted }}>
              รวม {visible.length} รายการ
            </span>
            <span style={{ fontFamily: ledgerFont.mono, fontWeight: 600 }}>
              <span style={{ color: ledgerColor.moneyIn }}>{THB(visibleIn)}</span>
              {' / '}
              <span style={{ color: ledgerColor.moneyOut }}>{THB(visibleOut)}</span>
            </span>
          </div>
        </div>
      </section>

      <ConfigProvider theme={{ token: { colorPrimary: ledgerColor.accent } }}>
        <Pagination
          align="center"
          current={currentPage}
          pageSize={PAGE_SIZE}
          total={visible.length}
          showSizeChanger={false}
          hideOnSinglePage
          onChange={(next) => {
            setPage(next)
            tableRef.current?.scrollIntoView({ block: 'start' })
          }}
        />
      </ConfigProvider>

      <style>{`
        @media (max-width: 680px) {
          .paojiao-ledger-add-grid {
            grid-template-columns: 1fr 1fr !important;
          }
        }
        @media (max-width: 768px) {
          .paojiao-ledger-table-desktop {
            display: none !important;
          }
          .paojiao-ledger-table-mobile {
            display: block !important;
          }
          .paojiao-ledger-pills-grid {
            display: grid !important;
            grid-template-columns: repeat(4, max-content) !important;
          }
        }
        /* The 4 money fields alone (button already on its own row from the rule above) still
           don't fit one row below this width - fold them into a 2x2 grid here instead, and let
           each field stretch to fill its column (1fr, not max-content) rather than sitting at
           its fixed 108px desktop width with unused space on either side. */
        @media (max-width: 500px) {
          .paojiao-ledger-pills-grid {
            grid-template-columns: repeat(2, 1fr) !important;
          }
          .paojiao-ledger-money-field {
            width: 100% !important;
          }
        }
      `}</style>

      <EditEntryModal
        open={editingEntry !== null}
        entry={editingEntry}
        items={data.items}
        rounds={base.rounds}
        onSave={handleEditSave}
        onClose={() => setEditingEntry(null)}
        onManageItems={() => setManagingItems(true)}
        canDelete={editingEntry !== null && editingEntry.row > data.lastRoundRow}
        onDelete={handleDeleteEntry}
      />

      <LedgerItemEditorModal open={managingItems} onClose={() => setManagingItems(false)} />

      <RoundCelebration profit={celebrateProfit} onDone={() => setCelebrateProfit(null)} />
    </div>
  )
}

const LedgerCardOverflowStyle = {
  background: ledgerColor.cardSurface,
  border: `1px solid ${ledgerColor.cardBorder}`,
  borderRadius: 14,
  overflow: 'hidden' as const,
}

export default PageLedgerEntries
