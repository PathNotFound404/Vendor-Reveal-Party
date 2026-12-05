import { describe, it, expect } from 'vitest'
import { cabinetGeometry, slotRect, snackSize, GLASS } from '../src/logic/geometry.js'
import { SNACKS } from '../src/data/snacks.js'

describe('geometry', () => {
  it('fits every snack inside its slot', () => {
    for (const s of SNACKS) {
      const r = slotRect(s.slot)
      const size = snackSize(s)
      expect(size.w).toBeLessThan(r.w)
      expect(size.h).toBeLessThanOrEqual(112)
    }
  })

  it('keeps slots inside the glass', () => {
    const last = slotRect('E4')
    expect(last.x + last.w).toBeCloseTo(GLASS.x + GLASS.w)
    expect(last.y + last.h).toBeCloseTo(GLASS.y + GLASS.h)
  })

  it('puts the tray below the glass in both modes', () => {
    for (const compact of [true, false]) {
      const g = cabinetGeometry(compact)
      expect(g.tray.y).toBeGreaterThan(GLASS.y + GLASS.h)
      expect(g.tray.x + g.tray.w).toBeLessThanOrEqual(g.w)
    }
  })
})
