// A vending spiral drawn as a real helix, seen from the front and a little
// above. Its axis runs from the glass (front, lower on screen) back into the
// shelf (higher on screen, slightly smaller). Each turn is an ellipse.
//
// Turning the coil by `phase` radians is drawn by shifting the angle along the
// whole helix, so the turns appear to slide toward the glass, the way a real
// spiral pushes a snack forward. One full turn (phase -2π) moves everything
// forward by exactly one `pitch`.
//
// The wire is split into the part behind the snack (upper half of each turn)
// and the part in front of it (lower half), so the snack can sit inside it.

const STEPS_PER_TURN = 48

/**
 * @param {object} o
 * @param {number} o.cx      center x of the front turn
 * @param {number} o.cy      center y of the front turn
 * @param {number} o.rx      horizontal radius of the front turn
 * @param {number} o.ry      vertical radius of the front turn
 * @param {number} o.turns   how many turns are visible
 * @param {number} o.pitch   screen px each turn recedes upward
 * @param {number} o.shrink  how much smaller each turn back is (0.06 = 6%)
 * @param {number} o.phase   rotation in radians (negative = feeding forward)
 * @returns {{ back: string, front: string }} SVG path data
 */
export function coilPaths({ cx, cy, rx, ry, turns, pitch, shrink = 0.06, phase = 0 }) {
  const n = Math.round(turns * STEPS_PER_TURN)
  const back = []
  const front = []
  let prev = null

  for (let i = 0; i <= n; i++) {
    const t = i / STEPS_PER_TURN // turns back from the glass
    // Rotating shifts the angle only: the wire's ends stay at the same depth
    // (the coil doesn't leave its shelf) while the turns appear to slide.
    const a = 2 * Math.PI * t + phase + Math.PI / 2
    const k = 1 - shrink * t
    const p = {
      x: cx + rx * k * Math.cos(a),
      y: cy - pitch * t + ry * k * Math.sin(a),
      front: Math.sin(a) > 0, // lower half of the turn is nearer the glass
    }
    if (!prev || prev.front !== p.front) {
      // Start a new run; repeat the previous point so runs join without gaps.
      const list = p.front ? front : back
      list.push(
        prev
          ? `M${fmt(prev.x)} ${fmt(prev.y)}L${fmt(p.x)} ${fmt(p.y)}`
          : `M${fmt(p.x)} ${fmt(p.y)}`,
      )
    } else {
      ;(p.front ? front : back).push(`L${fmt(p.x)} ${fmt(p.y)}`)
    }
    prev = p
  }
  return { back: back.join(''), front: front.join('') }
}

const fmt = (v) => Math.round(v * 10) / 10
