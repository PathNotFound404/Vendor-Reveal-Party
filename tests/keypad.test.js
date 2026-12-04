import { describe, it, expect } from 'vitest'
import { reduceKey, keyFromKeyboard } from '../src/logic/keypad.js'

const type = (keys, start = '') => {
  let code = start
  let effect
  for (const k of keys) ({ code, effect } = reduceKey(code, k))
  return { code, effect }
}

describe('keypad input rules (brief §4)', () => {
  it('builds a code from a letter then a number', () => {
    expect(type(['D', '3'])).toEqual({ code: 'D3', effect: 'beep' })
  })

  it('ignores a number pressed first, with an error beep', () => {
    expect(reduceKey('', '3')).toEqual({ code: '', effect: 'error' })
  })

  it('replaces a letter pressed after a letter', () => {
    expect(type(['D', 'B'])).toEqual({ code: 'B', effect: 'beep' })
  })

  it('starts a new code when a letter follows a complete code', () => {
    expect(reduceKey('D3', 'A')).toEqual({ code: 'A', effect: 'beep' })
  })

  it('ignores a number after a complete code', () => {
    expect(reduceKey('D3', '5')).toEqual({ code: 'D3', effect: 'error' })
  })

  it('reports INVALID for VEND or LOCK with an incomplete code', () => {
    expect(reduceKey('', 'VEND').effect).toBe('invalid')
    expect(reduceKey('D', 'VEND').effect).toBe('invalid')
    expect(reduceKey('D', 'LOCK').effect).toBe('invalid')
  })

  it('reports INVALID for a code that does not exist', () => {
    expect(type(['A', '7', 'VEND']).effect).toBe('invalid')
    expect(type(['E', '5', 'VEND']).effect).toBe('invalid')
  })

  it('accepts row D up to 7', () => {
    expect(type(['D', '7', 'VEND'])).toEqual({ code: 'D7', effect: 'submit' })
  })

  it('submits valid codes for VEND and LOCK', () => {
    expect(reduceKey('A1', 'VEND')).toEqual({ code: 'A1', effect: 'submit' })
    expect(reduceKey('E4', 'LOCK')).toEqual({ code: 'E4', effect: 'submit' })
  })

  it('CLEAR empties the code', () => {
    expect(reduceKey('D3', 'CLEAR')).toEqual({ code: '', effect: 'clear' })
  })
})

describe('keyboard mapping', () => {
  it('maps letters, numbers, Enter, Backspace/Escape and L', () => {
    expect(keyFromKeyboard('d')).toBe('D')
    expect(keyFromKeyboard('3')).toBe('3')
    expect(keyFromKeyboard('Enter')).toBe('VEND')
    expect(keyFromKeyboard('Backspace')).toBe('CLEAR')
    expect(keyFromKeyboard('Escape')).toBe('CLEAR')
    expect(keyFromKeyboard('l')).toBe('LOCK')
  })

  it('ignores keys that are not on the keypad', () => {
    expect(keyFromKeyboard('f')).toBeNull()
    expect(keyFromKeyboard('8')).toBeNull()
    expect(keyFromKeyboard('Shift')).toBeNull()
  })
})
