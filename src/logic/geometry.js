// Fixed "logical" geometry of the machine, in px before scaling. The DOM
// (shelves, tray) and the physics world both use these numbers, so a snack
// falls from exactly where it was drawn. The whole cabinet is scaled with a CSS
// transform to fit the screen.
//
// Two modes:
//   full    – keypad panel built into the cabinet on the right (desktop)
//   compact – no keypad panel; the keypad is rendered below the machine (phone)

import { ROWS } from './layout.js'

export const GLASS = { x: 30, y: 100, w: 580, h: 750 }
export const ROW_H = GLASS.h / ROWS.length // 150
export const PANEL = { x: 630, y: 100, w: 220, h: 750 }

// Sizes of a snack standing on the shelf, by row width and shape.
const SIZES = {
  wide: { bag: { w: 88, h: 104 }, box: { w: 76, h: 100 }, bar: { w: 92, h: 44 } },
  narrow: { bag: { w: 52, h: 80 }, box: { w: 46, h: 88 }, bar: { w: 40, h: 86 } },
}

// Falling snacks shrink to this, as if they tip back from the glass. It also
// lets all 23 fit in the tray.
export const FALL_SCALE = 0.85

export function cabinetGeometry(compact) {
  const w = compact ? GLASS.x * 2 + GLASS.w : PANEL.x + PANEL.w + 30
  const trayH = compact ? 340 : 270
  const tray = { x: 30, y: 880, w: w - 60, h: trayH }
  return { compact, w, h: tray.y + tray.h + 30, glass: GLASS, panel: compact ? null : PANEL, tray }
}

/** Where a slot's snack sits: center point and size, in logical px. */
export function slotRect(code) {
  const rowIndex = ROWS.findIndex((r) => r.letter === code[0])
  const row = ROWS[rowIndex]
  const col = Number(code.slice(1)) - 1
  const slotW = GLASS.w / row.count
  return {
    x: GLASS.x + col * slotW,
    y: GLASS.y + rowIndex * ROW_H,
    w: slotW,
    h: ROW_H,
    wide: row.wide,
  }
}

export function snackSize(snack) {
  const row = ROWS.find((r) => r.letter === snack.slot[0])
  return SIZES[row.wide ? 'wide' : 'narrow'][snack.shape]
}

/** Snack center on the shelf (it stands on the shelf, 112px below row top). */
export function snackShelfCenter(snack) {
  const r = slotRect(snack.slot)
  const s = snackSize(snack)
  return { x: r.x + r.w / 2, y: r.y + 112 - s.h / 2 }
}
