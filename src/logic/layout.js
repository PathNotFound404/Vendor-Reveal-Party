// The machine's rows, top to bottom: 4 / 4 / 4 / 7 / 4 = 23 slots (brief §3).
export const ROWS = [
  { letter: 'A', count: 4, wide: true },
  { letter: 'B', count: 4, wide: true },
  { letter: 'C', count: 4, wide: true },
  { letter: 'D', count: 7, wide: false },
  { letter: 'E', count: 4, wide: true },
]

export const LETTERS = ROWS.map((r) => r.letter)
export const NUMBERS = ['1', '2', '3', '4', '5', '6', '7']

/** Every valid slot code, in machine order: A1…A4, B1…, D1…D7, E1…E4. */
export const SLOT_CODES = ROWS.flatMap((row) =>
  Array.from({ length: row.count }, (_, i) => `${row.letter}${i + 1}`),
)

const VALID = new Set(SLOT_CODES)

export function isValidCode(code) {
  return VALID.has(code)
}

export function rowOf(code) {
  return ROWS.find((r) => r.letter === code[0])
}
