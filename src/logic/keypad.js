// Pure keypad input rules (brief §4, "Input rules").
//
// reduceKey(code, key) -> { code, effect }
//   code:   the code typed so far: '', a letter ('D'), or letter+number ('D3')
//   key:    'A'–'E', '1'–'7', 'CLEAR', 'VEND' or 'LOCK'
//   effect: 'beep'    accepted keystroke
//           'error'   keystroke ignored (error beep)
//           'clear'   display cleared
//           'invalid' VEND/LOCK with an incomplete or non-existent code
//           'submit'  VEND/LOCK with a valid code (the caller checks stock)

import { LETTERS, NUMBERS, isValidCode } from './layout.js'

export const KEYS = [...LETTERS, ...NUMBERS, 'CLEAR', 'VEND', 'LOCK']

export function reduceKey(code, key) {
  if (LETTERS.includes(key)) {
    // A letter starts a new code, or replaces a lone letter.
    return { code: key, effect: 'beep' }
  }
  if (NUMBERS.includes(key)) {
    if (code.length === 1) return { code: code + key, effect: 'beep' }
    // No letter yet, or the code is already complete: ignore.
    return { code, effect: 'error' }
  }
  if (key === 'CLEAR') return { code: '', effect: 'clear' }
  if (key === 'VEND' || key === 'LOCK') {
    if (code.length === 2 && isValidCode(code)) return { code, effect: 'submit' }
    return { code: '', effect: 'invalid' }
  }
  return { code, effect: 'error' }
}

/** Maps a physical keyboard event key to a keypad key, or null. */
export function keyFromKeyboard(eventKey) {
  if (!eventKey) return null
  const k = eventKey.length === 1 ? eventKey.toUpperCase() : eventKey
  if (LETTERS.includes(k) || NUMBERS.includes(k)) return k
  if (k === 'Enter') return 'VEND'
  if (k === 'Backspace' || k === 'Escape' || k === 'Delete') return 'CLEAR'
  if (k === 'L') return 'LOCK'
  return null
}
