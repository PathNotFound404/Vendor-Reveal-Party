<script setup>
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { createPhysics } from '../composables/usePhysics.js'
import { drawSnack } from '../art/snackArt.js'
import { snackShelfCenter, snackSize, FALL_SCALE } from '../logic/geometry.js'

const props = defineProps({
  geometry: { type: Object, required: true },
  scale: { type: Number, required: true },
})
const emit = defineEmits(['impact', 'show-name'])

const canvas = ref(null)
const physics = createPhysics({ onImpact: (strength) => emit('impact', strength) })
let ctx = null
let raf = 0
let last = 0

function resize() {
  const c = canvas.value
  if (!c) return
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  const k = props.scale * dpr
  c.width = Math.round(props.geometry.w * k)
  c.height = Math.round(props.geometry.h * k)
  ctx = c.getContext('2d')
  ctx.setTransform(k, 0, 0, k, 0, 0)
}

function draw() {
  const { w, h } = props.geometry
  ctx.clearRect(0, 0, w, h)
  for (const b of physics.bodies()) {
    const { snack, w: bw, h: bh, art } = b.plugin
    ctx.save()
    ctx.translate(b.position.x, b.position.y)
    ctx.rotate(b.angle)
    ctx.shadowColor = 'rgba(0,0,0,0.35)'
    ctx.shadowBlur = 6
    ctx.shadowOffsetY = 3
    drawSnack(ctx, snack, -bw / 2, -bh / 2, bw, bh, art)
    ctx.restore()
  }
}

function frame(t) {
  physics.step(last ? t - last : 0)
  last = t
  if (ctx) draw()
  raf = requestAnimationFrame(frame)
}

/** Drop a snack from its shelf position (called when the machine drops it). */
function drop(snack) {
  const size = snackSize(snack)
  const c = snackShelfCenter(snack)
  const w = size.w * FALL_SCALE
  const h = size.h * FALL_SCALE
  // Matches the CSS tip pose: pushed 14px forward/down, scaled from the bottom.
  const bottom = c.y + size.h / 2 + 14
  physics.spawn(snack, { x: c.x, y: bottom - h / 2, w, h, angle: -0.07, art: size })
}

function clear() {
  physics.clear()
}

// Clicking a snack in the tray shows its name.
function onClick(e) {
  const host = canvas.value?.parentElement
  if (!host) return
  const r = host.getBoundingClientRect()
  const x = (e.clientX - r.left) / props.scale
  const y = (e.clientY - r.top) / props.scale
  const body = physics.bodyAt(x, y)
  if (body) emit('show-name', { name: body.plugin.snack.name, event: e })
}

watch(() => props.geometry, (g) => physics.setTray(g.tray), { immediate: true })
watch(() => [props.scale, props.geometry.w, props.geometry.h], resize)

onMounted(() => {
  resize()
  canvas.value.parentElement.addEventListener('click', onClick)
  raf = requestAnimationFrame(frame)
})
onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  canvas.value?.parentElement?.removeEventListener('click', onClick)
})

defineExpose({ drop, clear, physics })
</script>

<template>
  <canvas
    ref="canvas"
    class="physics"
    :style="{ width: `${geometry.w}px`, height: `${geometry.h}px` }"
    aria-hidden="true"
  ></canvas>
</template>

<style scoped>
.physics {
  position: absolute;
  left: 0;
  top: 0;
  pointer-events: none;
}
</style>
