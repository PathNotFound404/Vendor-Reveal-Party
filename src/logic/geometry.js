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

// Sizes of a snack, by row width and shape. A snack keeps the same size on the
// shelf, while falling and in the tray, and all 23 fit in the tray.
const SIZES = {
  wide: { bag: { w: 75, h: 88 }, box: { w: 65, h: 85 }, bar: { w: 78, h: 37 } },
  narrow: { bag: { w: 44, h: 68 }, box: { w: 39, h: 75 }, bar: { w: 34, h: 73 } },
}

/** Snacks stand on the shelf this far below the top of their row. */
export const SHELF_Y = 112

/**
 * How far a snack moves toward the glass during one turn of the spiral, in
 * screen px (forward reads as slightly lower). It equals the coil's pitch so
 * the snack and the wire move together.
 */
export const VEND_FORWARD = 7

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

/** Snack center on the shelf (it stands on the shelf, SHELF_Y below row top). */
export function snackShelfCenter(snack) {
  const r = slotRect(snack.slot)
  const s = snackSize(snack)
  return { x: r.x + r.w / 2, y: r.y + SHELF_Y - s.h / 2 }
}

/** The spiral under a slot, in the slot's own coordinates. */
export function coilShape(slotW) {
  const rx = Math.min(slotW * 0.43, 50)
  return { cx: slotW / 2, cy: SHELF_Y + 1, rx, ry: rx * 0.3, turns: 2.5, pitch: VEND_FORWARD }
}
