// Matter.js world for falling snacks (brief §4, "Physics layer").
// It holds only the tray floor and walls plus vended snacks. Snacks still on the
// shelves are DOM elements, so falling snacks pass in front of them.

import Matter from 'matter-js'

const { Engine, Bodies, Body, Composite, Events, Query, Sleeping } = Matter

// Per-shape feel (brief §7).
export const MATERIALS = {
  bag: { restitution: 0.12, friction: 0.9, frictionStatic: 1.4, density: 0.0012, chamfer: 14 },
  box: { restitution: 0.34, friction: 0.5, frictionStatic: 0.8, density: 0.002, chamfer: 5 },
  bar: { restitution: 0.22, friction: 0.22, frictionStatic: 0.5, density: 0.0018, chamfer: 8 },
}

const STEP_MS = 1000 / 60
const MAX_SPEED = 22 // px per step; stops thin snacks tunnelling through the pile
const WALL = 60
const FLOOR_INSET = 14 // floor sits a little above the tray bottom, behind the lip

export function createPhysics({ onImpact = () => {} } = {}) {
  const engine = Engine.create({
    enableSleeping: true,
    positionIterations: 10,
    velocityIterations: 8,
  })
  engine.gravity.y = 1.1

  let walls = []
  let tray = null
  let acc = 0
  let lastImpactAt = 0
  const snacks = () => Composite.allBodies(engine.world).filter((b) => b.plugin?.snack)

  Events.on(engine, 'beforeUpdate', () => {
    for (const b of snacks()) {
      const v = b.velocity
      const speed = Math.hypot(v.x, v.y)
      if (speed > MAX_SPEED)
        Body.setVelocity(b, { x: (v.x / speed) * MAX_SPEED, y: (v.y / speed) * MAX_SPEED })
    }
  })

  Events.on(engine, 'collisionStart', (event) => {
    const now = engine.timing.timestamp
    for (const pair of event.pairs) {
      const speed = Math.max(pair.bodyA.speed, pair.bodyB.speed)
      const mover = pair.bodyA.speed > pair.bodyB.speed ? pair.bodyA : pair.bodyB
      if (!mover.plugin?.snack || speed < 2) continue
      // One thunk per landing, not one per contact point.
      if (now - (mover.plugin.lastImpact ?? -1e9) < 250 || now - lastImpactAt < 40) continue
      mover.plugin.lastImpact = now
      lastImpactAt = now
      onImpact(Math.min(1, speed / MAX_SPEED))
    }
  })

  /** Set the tray from the cabinet geometry (and keep existing snacks inside it). */
  function setTray(next) {
    tray = next
    Composite.remove(engine.world, walls)
    const floorY = tray.y + tray.h - FLOOR_INSET
    const top = -2000
    const height = floorY - top
    walls = [
      Bodies.rectangle(tray.x + tray.w / 2, floorY + WALL / 2, tray.w + WALL * 2, WALL, {
        isStatic: true,
      }),
      Bodies.rectangle(tray.x - WALL / 2, top + height / 2, WALL, height, { isStatic: true }),
      Bodies.rectangle(tray.x + tray.w + WALL / 2, top + height / 2, WALL, height, {
        isStatic: true,
      }),
    ]
    Composite.add(engine.world, walls)

    for (const b of snacks()) {
      const half = Math.max(b.plugin.w, b.plugin.h) / 2
      const x = Math.min(tray.x + tray.w - half, Math.max(tray.x + half, b.position.x))
      const y = Math.min(floorY - half, b.position.y)
      if (x !== b.position.x || y !== b.position.y) {
        Body.setPosition(b, { x, y })
        Sleeping.set(b, false)
      }
    }
  }

  /**
   * Drop a snack. (x, y) is its center, w×h its size; `art` is the shelf size
   * its placeholder was drawn at.
   */
  function spawn(snack, { x, y, w, h, angle = 0, art }) {
    const m = MATERIALS[snack.shape] ?? MATERIALS.box
    const body = Bodies.rectangle(x, y, w, h, {
      chamfer: { radius: Math.min(m.chamfer, w / 2 - 1, h / 2 - 1) },
      restitution: m.restitution,
      friction: m.friction,
      frictionStatic: m.frictionStatic,
      density: m.density,
      angle,
      sleepThreshold: 40,
    })
    body.plugin = { snack, w, h, art: art ?? { w, h } }
    // It slips off the front of the coil: a small push down, a slight drift and
    // a gentle, random tumble so no two drops look the same.
    const side = Math.random() < 0.5 ? -1 : 1
    Body.setVelocity(body, { x: side * (0.3 + Math.random() * 0.6), y: 0.8 })
    Body.setAngularVelocity(body, side * (0.006 + Math.random() * 0.012))
    Composite.add(engine.world, body)
    return body
  }

  function clear() {
    Composite.remove(engine.world, snacks())
  }

  /** Advance by real elapsed time, in fixed steps. */
  function step(dtMs) {
    acc = Math.min(acc + dtMs, STEP_MS * 5)
    while (acc >= STEP_MS) {
      Engine.update(engine, STEP_MS)
      acc -= STEP_MS
    }
  }

  function bodyAt(x, y) {
    // Topmost (last added) first.
    return Query.point(snacks(), { x, y }).at(-1) ?? null
  }

  return { engine, setTray, spawn, clear, step, bodies: snacks, bodyAt }
}
