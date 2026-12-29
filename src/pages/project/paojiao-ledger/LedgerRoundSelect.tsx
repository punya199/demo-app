import { CSSProperties } from 'react'
import { fmtDay, fmtFull } from './ledger-format'
import { ledgerColor } from './ledger-tokens'
import { LedgerRound } from './ledger-types'
import { ledgerInputStyle } from './ledger-ui-styles'

interface LedgerRoundSelectProps {
  // Already narrowed to the rounds this entry may go to (see assignableRounds), newest first.
  rounds: LedgerRound[]
  value?: string
  onChange?: (round: string) => void
  disabled?: boolean
}

// Native <select>, same as the other plain inputs on the add form. Also works inside an antd
// Form.Item, which feeds it value/onChange. A value that isn't among `rounds` (e.g. the date was
// moved earlier than that round) shows as the automatic option, and the caller saves it as ''.
export const LedgerRoundSelect = ({
  rounds,
  value,
  onChange,
  disabled,
}: LedgerRoundSelectProps) => {
  const current = rounds.some((r) => r.date === value) ? value : ''
  return (
    <select
      value={current}
      onChange={(e) => onChange?.(e.target.value)}
      disabled={disabled}
      style={{ ...ledgerInputStyle, cursor: disabled ? 'not-allowed' : 'pointer' }}
    >
      <option value="">อัตโนมัติ (ตามวันที่)</option>
      {rounds.map((r) => (
        <option key={r.toRow} value={r.date}>
          รอบปิด {fmtFull(r.date)}
        </option>
      ))}
    </select>
  )
}

const roundTagStyle: CSSProperties = {
  display: 'inline-block',
  padding: '1px 8px',
  borderRadius: 99,
  background: '#FBEBDD',
  color: ledgerColor.accentHover,
  fontSize: 11.5,
  fontWeight: 500,
  whiteSpace: 'nowrap',
}

// Marks a payment that counts toward an earlier round than its own date suggests.
export const LedgerRoundTag = ({ round }: { round: string }) => (
  <span style={roundTagStyle} title={`นับในรอบปิด ${fmtFull(round)}`}>
    รอบ {fmtDay(round)}
  </span>
)
