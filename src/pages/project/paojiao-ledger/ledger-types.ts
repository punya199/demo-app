export type LedgerPerson = 'น้าปุ้ม' | 'ปัญญา'

export interface LedgerEntry {
  id: number
  row: number
  date: string
  item: string
  inCash: number
  inBank: number
  outCash: number
  outBank: number
  note: string
  // Close date of an earlier round this payment counts toward; '' = the round its row is in.
  // Missing from a backend deployed before this field existed.
  round?: string
  rev?: string // backend's fingerprint of the row, sent back on edit/delete to catch stale rows
}

export interface LedgerRound {
  date: string
  fromRow: number
  toRow: number
  // Every entry row counted in this round, including payments assigned to it from later rows.
  // Missing from a backend deployed before round assignment existed - fall back to fromRow-toRow.
  rows?: number[]
  profit: number
}

export interface LedgerWithdrawal {
  who: LedgerPerson
  row: number
  date: string
  bank: number
  cash: number
  note: string
  rev?: string // backend's fingerprint of the row, sent back on edit/delete to catch stale rows
}

export interface LedgerWage {
  row: number
  date: string
  amount: number
  rev?: string
}

export interface LedgerOpening {
  cash: number
  bank: number
  priorProfit: number
  priorWithdraw: Record<LedgerPerson, number>
}

export interface LedgerData {
  opening: LedgerOpening
  startDate: string
  lastRoundRow: number
  entries: LedgerEntry[]
  rounds: LedgerRound[]
  withdrawals: LedgerWithdrawal[]
  wages: LedgerWage[]
  items: string[]
  ratio?: number // น้าปุ้ม's share in percent; missing until the backend that stores it is deployed
}

export type LedgerEntryDirection = 'inCash' | 'inBank' | 'outCash' | 'outBank'

export type LedgerSummaryPeriod =
  | 'round'
  | 'oilSales'
  | 'draffSales'
  | 'day'
  | 'expenses'
  | 'month'
  | 'all'
