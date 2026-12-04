import { describe, it, expect } from 'vitest'
import { SNACKS, SHAPES } from '../src/data/snacks.js'
import { SLOT_CODES, isValidCode } from '../src/logic/layout.js'

describe('snacks.js', () => {
  it('has 23 snacks, one per slot', () => {
    expect(SNACKS).toHaveLength(23)
    expect(SLOT_CODES).toHaveLength(23)
    expect(new Set(SNACKS.map((s) => s.slot)).size).toBe(23)
  })

  it('has unique, kebab-case ids', () => {
    expect(new Set(SNACKS.map((s) => s.id)).size).toBe(23)
    for (const s of SNACKS) expect(s.id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/)
  })

  it('only uses valid slot codes and covers every slot', () => {
    for (const s of SNACKS) expect(isValidCode(s.slot)).toBe(true)
    expect(SNACKS.map((s) => s.slot).sort()).toEqual([...SLOT_CODES].sort())
  })

  it('gives every snack a name, color and known shape', () => {
    for (const s of SNACKS) {
      expect(s.name).toBeTruthy()
      expect(s.color).toMatch(/^#[0-9a-f]{6}$/i)
      expect(SHAPES).toContain(s.shape)
    }
  })
})
