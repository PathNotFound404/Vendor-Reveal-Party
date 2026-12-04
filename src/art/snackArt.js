// Snack pictures: the user's photo if public/snacks/<id>.png exists, otherwise a
// placeholder card drawn on a canvas. The shelves (DOM <img>) and the physics
// layer (canvas) use the same art, so a snack looks the same before and after
// it drops.

import { ref } from 'vue'
import photoIds from 'virtual:snack-photos'

const RES = 2 // placeholder pixel density
const withPhoto = new Set(photoIds)

/** Becomes true once the web fonts load, so placeholders redraw with them. */
export const fontsReady = ref(false)
if (typeof document !== 'undefined' && document.fonts) {
  Promise.all([document.fonts.load('40px "Lilita One"'), document.fonts.ready]).then(() => {
    placeholderCache.clear()
    fontsReady.value = true
  })
}

export function photoUrl(snack) {
  return withPhoto.has(snack.id) ? `${import.meta.env.BASE_URL}snacks/${snack.id}.png` : null
}

// --- Photos as images for the canvas -----------------------------------------

const photoImages = new Map() // id -> HTMLImageElement (once loaded) | 'loading' | 'failed'

function photoImage(snack) {
  const url = photoUrl(snack)
  if (!url) return null
  const entry = photoImages.get(snack.id)
  if (entry instanceof HTMLImageElement) return entry
  if (!entry) {
    photoImages.set(snack.id, 'loading')
    const img = new Image()
    img.onload = () => photoImages.set(snack.id, img)
    img.onerror = () => photoImages.set(snack.id, 'failed')
    img.src = url
  }
  return null
}

/** Something drawImage() can draw for this snack at w×h, plus how to fit it. */
export function artFor(snack, w, h) {
  const img = photoImage(snack)
  if (img) return { image: img, contain: true }
  return { image: placeholderCanvas(snack, w, h), contain: false }
}

/**
 * Draws art for a snack into the box (x, y, w, h). Photos keep their aspect.
 * `art` is the size the placeholder is rendered at (defaults to w×h), so a
 * shrunken falling snack reuses the shelf's placeholder.
 */
export function drawSnack(ctx, snack, x, y, w, h, art = { w, h }) {
  const { image, contain } = artFor(snack, art.w, art.h)
  if (!contain) {
    ctx.drawImage(image, x, y, w, h)
    return
  }
  const iw = image.naturalWidth || image.width
  const ih = image.naturalHeight || image.height
  const k = Math.min(w / iw, h / ih)
  const dw = iw * k
  const dh = ih * k
  ctx.drawImage(image, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh)
}

// --- Placeholder cards ---------------------------------------------------------

const placeholderCache = new Map()

export function placeholderCanvas(snack, w, h) {
  const key = `${snack.id}|${snack.name}|${snack.color}|${snack.shape}|${w}x${h}`
  let canvas = placeholderCache.get(key)
  if (!canvas) {
    canvas = document.createElement('canvas')
    canvas.width = Math.round(w * RES)
    canvas.height = Math.round(h * RES)
    const ctx = canvas.getContext('2d')
    ctx.scale(RES, RES)
    drawPlaceholder(ctx, snack, w, h)
    placeholderCache.set(key, canvas)
  }
  return canvas
}

const urlCache = new Map()
export function placeholderUrl(snack, w, h) {
  const canvas = placeholderCanvas(snack, w, h)
  let url = urlCache.get(canvas)
  if (!url) {
    url = canvas.toDataURL()
    urlCache.set(canvas, url)
  }
  return url
}

function shade(hex, amount) {
  const n = parseInt(hex.slice(1), 16)
  const f = (c) => Math.max(0, Math.min(255, Math.round(c + amount * 255)))
  const r = f(n >> 16)
  const g = f((n >> 8) & 255)
  const b = f(n & 255)
  return `rgb(${r},${g},${b})`
}

function crimpedPath(ctx, w, h, crimp, vertical) {
  // A wrapper with zig-zag crimped ends: top & bottom if vertical, else left & right.
  const teeth = vertical ? Math.max(4, Math.round(w / 9)) : Math.max(3, Math.round(h / 9))
  ctx.beginPath()
  if (vertical) {
    const step = w / teeth
    ctx.moveTo(0, crimp)
    for (let i = 0; i < teeth; i++) {
      ctx.lineTo(i * step + step / 2, 0)
      ctx.lineTo((i + 1) * step, crimp)
    }
    ctx.bezierCurveTo(w + 3, h * 0.35, w + 3, h * 0.65, w, h - crimp)
    for (let i = teeth; i > 0; i--) {
      ctx.lineTo(i * step - step / 2, h)
      ctx.lineTo((i - 1) * step, h - crimp)
    }
    ctx.bezierCurveTo(-3, h * 0.65, -3, h * 0.35, 0, crimp)
  } else {
    const step = h / teeth
    ctx.moveTo(crimp, 0)
    ctx.lineTo(w - crimp, 0)
    for (let i = 0; i < teeth; i++) {
      ctx.lineTo(w, i * step + step / 2)
      ctx.lineTo(w - crimp, (i + 1) * step)
    }
    ctx.lineTo(crimp, h)
    for (let i = teeth; i > 0; i--) {
      ctx.lineTo(0, i * step - step / 2)
      ctx.lineTo(crimp, (i - 1) * step)
    }
  }
  ctx.closePath()
}

function drawPlaceholder(ctx, snack, w, h) {
  const base = snack.color
  const edge = shade(base, -0.28)
  const pad = 1.5
  ctx.save()
  ctx.translate(pad, pad)
  const iw = w - pad * 2
  const ih = h - pad * 2

  if (snack.shape === 'box') {
    const r = 4
    ctx.beginPath()
    ctx.roundRect(0, 0, iw, ih, r)
  } else {
    const vertical = snack.shape === 'bag' || ih > iw
    const crimp = Math.min(iw, ih) * (snack.shape === 'bag' ? 0.09 : 0.12)
    crimpedPath(ctx, iw, ih, crimp, vertical)
  }

  // Body with a glossy sheen.
  const g = ctx.createLinearGradient(0, 0, iw, ih)
  g.addColorStop(0, shade(base, 0.12))
  g.addColorStop(0.55, base)
  g.addColorStop(1, shade(base, -0.12))
  ctx.fillStyle = g
  ctx.fill()
  ctx.lineWidth = 2
  ctx.strokeStyle = edge
  ctx.stroke()

  ctx.save()
  ctx.clip()
  if (snack.shape === 'box') {
    // Top flap and a shaded side.
    ctx.fillStyle = 'rgba(0,0,0,0.16)'
    ctx.fillRect(iw * 0.82, 0, iw * 0.18, ih)
    ctx.fillStyle = 'rgba(255,255,255,0.22)'
    ctx.fillRect(0, 0, iw, ih * 0.1)
  } else {
    // Vertical shine stripe.
    const s = ctx.createLinearGradient(0, 0, iw, 0)
    s.addColorStop(0.12, 'rgba(255,255,255,0)')
    s.addColorStop(0.22, 'rgba(255,255,255,0.4)')
    s.addColorStop(0.32, 'rgba(255,255,255,0)')
    ctx.fillStyle = s
    ctx.fillRect(0, 0, iw, ih)
  }
  ctx.restore()

  drawLabel(ctx, snack.name, iw, ih)
  ctx.restore()
}

function drawLabel(ctx, text, w, h) {
  const sideways = h > w * 1.6 // narrow upright items: run the name up the side
  const boxW = (sideways ? h : w) * 0.84
  const boxH = (sideways ? w : h) * 0.8

  ctx.save()
  ctx.translate(w / 2, h / 2)
  if (sideways) ctx.rotate(-Math.PI / 2)

  const family = '"Lilita One", "Arial Black", sans-serif'
  let size = Math.min(22, boxH * 0.42)
  let lines
  for (; size >= 7; size -= 0.5) {
    ctx.font = `${size}px ${family}`
    lines = wrap(ctx, text.toUpperCase(), boxW)
    if (lines.length * size * 1.02 <= boxH && lines.every((l) => ctx.measureText(l).width <= boxW))
      break
  }
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.lineJoin = 'round'
  ctx.lineWidth = Math.max(2, size * 0.22)
  ctx.strokeStyle = '#1b1340'
  ctx.fillStyle = '#ffffff'
  const lh = size * 1.02
  const top = -((lines.length - 1) * lh) / 2
  lines.forEach((line, i) => {
    ctx.strokeText(line, 0, top + i * lh)
    ctx.fillText(line, 0, top + i * lh)
  })
  ctx.restore()
}

function wrap(ctx, text, maxW) {
  const words = text.split(/\s+/)
  const lines = []
  let line = ''
  for (const word of words) {
    const test = line ? `${line} ${word}` : word
    if (ctx.measureText(test).width <= maxW || !line) line = test
    else {
      lines.push(line)
      line = word
    }
  }
  if (line) lines.push(line)
  return lines
}
