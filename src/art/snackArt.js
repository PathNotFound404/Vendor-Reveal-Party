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
  Promise.all([document.fonts.load('800 40px "Inter Variable"'), document.fonts.ready]).then(() => {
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

function seam(ctx, x, y, w, h) {
  // A crimped seam: darker band with fine ridges.
  ctx.fillStyle = 'rgba(0,0,0,0.18)'
  ctx.fillRect(x, y, w, h)
  ctx.fillStyle = 'rgba(255,255,255,0.12)'
  const vertical = w >= h
  const n = Math.floor((vertical ? w : h) / 3)
  for (let i = 0; i < n; i++) {
    if (vertical) ctx.fillRect(x + i * 3, y, 1, h)
    else ctx.fillRect(x, y + i * 3, w, 1)
  }
}

function drawPlaceholder(ctx, snack, w, h) {
  const base = snack.color
  const pad = 1
  ctx.save()
  ctx.translate(pad, pad)
  const iw = w - pad * 2
  const ih = h - pad * 2
  const upright = ih >= iw

  const radius =
    snack.shape === 'box' ? 6 : snack.shape === 'bar' ? Math.min(iw, ih) * 0.28 : Math.min(iw, ih) * 0.16
  ctx.beginPath()
  ctx.roundRect(0, 0, iw, ih, radius)

  const g = ctx.createLinearGradient(0, 0, 0, ih)
  g.addColorStop(0, shade(base, 0.1))
  g.addColorStop(1, shade(base, -0.1))
  ctx.fillStyle = g
  ctx.fill()

  ctx.save()
  ctx.clip()
  if (snack.shape === 'box') {
    ctx.fillStyle = 'rgba(0,0,0,0.14)'
    ctx.fillRect(iw * 0.84, 0, iw * 0.16, ih)
    ctx.fillStyle = 'rgba(255,255,255,0.16)'
    ctx.fillRect(0, 0, iw, Math.max(4, ih * 0.06))
  } else {
    const k = Math.max(4, Math.min(iw, ih) * (snack.shape === 'bag' ? 0.1 : 0.14))
    if (snack.shape === 'bag' || upright) {
      seam(ctx, 0, 0, iw, k)
      seam(ctx, 0, ih - k, iw, k)
    } else {
      seam(ctx, 0, 0, k, ih)
      seam(ctx, iw - k, 0, k, ih)
    }
  }
  // Soft diagonal sheen.
  const sheen = ctx.createLinearGradient(0, 0, iw, ih)
  sheen.addColorStop(0, 'rgba(255,255,255,0.28)')
  sheen.addColorStop(0.4, 'rgba(255,255,255,0)')
  ctx.fillStyle = sheen
  ctx.fillRect(0, 0, iw, ih)
  ctx.restore()

  ctx.lineWidth = 1
  ctx.strokeStyle = 'rgba(255,255,255,0.22)'
  ctx.stroke()

  drawLabel(ctx, snack.name, iw, ih)
  ctx.restore()
}

function drawLabel(ctx, text, w, h) {
  const sideways = h > w * 1.6 // narrow upright items: run the name up the side
  const boxW = (sideways ? h : w) * 0.78
  const boxH = (sideways ? w : h) * 0.7

  ctx.save()
  ctx.translate(w / 2, h / 2)
  if (sideways) ctx.rotate(-Math.PI / 2)

  const family = '"Inter Variable", "Segoe UI", system-ui, sans-serif'
  let size = Math.min(17, boxH * 0.36)
  let lines
  for (; size >= 6; size -= 0.5) {
    ctx.font = `800 ${size}px ${family}`
    lines = wrap(ctx, text, boxW)
    if (lines.length * size * 1.1 <= boxH && lines.every((l) => ctx.measureText(l).width <= boxW))
      break
  }
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = '#ffffff'
  ctx.shadowColor = 'rgba(0,0,0,0.35)'
  ctx.shadowBlur = 3
  ctx.shadowOffsetY = 1
  const lh = size * 1.1
  const top = -((lines.length - 1) * lh) / 2
  lines.forEach((line, i) => ctx.fillText(line, 0, top + i * lh))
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
