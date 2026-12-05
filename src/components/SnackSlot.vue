<script setup>
import { computed, ref, watch, onBeforeUnmount } from 'vue'
import { slotRect, snackSize, coilShape, SHELF_Y, VEND_FORWARD } from '../logic/geometry.js'
import { photoUrl, placeholderUrl, fontsReady } from '../art/snackArt.js'
import { coilPaths } from '../art/coil.js'

const props = defineProps({
  code: { type: String, required: true },
  snack: { type: Object, default: null },
  stocked: { type: Boolean, default: true },
  /** null | 'spin' | 'tip' while this slot is vending */
  phase: { type: String, default: null },
  spinMs: { type: Number, default: 1100 },
})
const emit = defineEmits(['show-name'])

const rect = computed(() => slotRect(props.code))
const size = computed(() => (props.snack ? snackSize(props.snack) : { w: 60, h: 90 }))
const src = computed(() => {
  if (!props.snack) return null
  void fontsReady.value // redraw placeholders once the fonts load
  return photoUrl(props.snack) ?? placeholderUrl(props.snack, size.value.w, size.value.h)
})

// One full turn of the spiral, 0 → 1, eased. The coil and the snack are both
// driven from this one value so they always move together.
const turn = ref(0)
let raf = 0
const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2)

function spin() {
  cancelAnimationFrame(raf)
  const start = performance.now()
  const tick = (now) => {
    const x = Math.min((now - start) / props.spinMs, 1)
    turn.value = ease(x)
    if (x < 1) raf = requestAnimationFrame(tick)
  }
  raf = requestAnimationFrame(tick)
}
watch(
  () => props.phase,
  (phase) => {
    if (phase === 'spin') spin()
    else if (!phase) {
      // A full turn looks the same as no turn, so the coil can quietly reset.
      cancelAnimationFrame(raf)
      turn.value = 0
    }
  },
)
onBeforeUnmount(() => cancelAnimationFrame(raf))

const coil = computed(() =>
  coilPaths({ ...coilShape(rect.value.w), phase: -2 * Math.PI * turn.value }),
)
// The snack leaves the slot the moment the spiral stops; the physics layer
// draws it from then on, at exactly this pose.
const showSnack = computed(() => props.snack && props.stocked && props.phase !== 'tip')
const snackStyle = computed(() => ({
  transform: `translate(-50%, ${(turn.value * VEND_FORWARD).toFixed(2)}px)`,
}))

function showName(event) {
  if (!props.snack || !props.stocked) return
  emit('show-name', { name: props.snack.name, code: props.code, event })
}
</script>

<template>
  <div
    class="slot"
    :class="{ empty: !stocked }"
    :style="{
      left: `${rect.x}px`,
      top: `${rect.y}px`,
      width: `${rect.w}px`,
      height: `${rect.h}px`,
      '--shelf-y': `${SHELF_Y}px`,
    }"
  >
    <svg class="coil back" :viewBox="`0 0 ${rect.w} ${rect.h}`" aria-hidden="true">
      <path :d="coil.back" />
    </svg>

    <img
      v-if="showSnack"
      class="snack"
      :src="src"
      :alt="snack.name"
      :title="snack.name"
      :width="size.w"
      :height="size.h"
      :style="[snackStyle, { '--h': `${size.h}px` }]"
      draggable="false"
      @click="showName"
    />

    <svg class="coil front" :viewBox="`0 0 ${rect.w} ${rect.h}`" aria-hidden="true">
      <path :d="coil.front" />
    </svg>

    <div class="label" :class="{ sold: !stocked }">
      <span class="code">{{ code }}</span>
    </div>
  </div>
</template>

<style scoped>
.slot {
  position: absolute;
  display: flex;
  justify-content: center;
}
.coil {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow: visible;
  pointer-events: none;
  fill: none;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.coil.back {
  stroke: #6f6c82;
  stroke-width: 2.2;
  opacity: 0.55;
}
.coil.front {
  z-index: 1; /* the near half of each turn passes in front of the snack */
  stroke: #d9d7e6;
  stroke-width: 2.6;
  opacity: 0.85;
  filter: drop-shadow(0 2px 1px rgba(0, 0, 0, 0.45));
}

.snack {
  position: absolute;
  left: 50%;
  top: calc(var(--shelf-y) - var(--h));
  filter: drop-shadow(0 8px 8px rgba(0, 0, 0, 0.45));
  cursor: help;
  user-select: none;
  will-change: transform;
}

.label {
  position: absolute;
  left: 50%;
  top: 131px;
  transform: translateX(-50%);
  min-width: 40px;
  height: 20px;
  padding: 0 10px;
  border-radius: 999px;
  background: rgba(10, 9, 16, 0.65);
  border: 1px solid rgba(255, 255, 255, 0.08);
  display: flex;
  align-items: center;
  justify-content: center;
}
.code {
  font-family: var(--ui);
  font-weight: 700;
  font-size: 12px;
  line-height: 1;
  color: #e9e4ff;
  letter-spacing: 0.12em;
}
.label.sold .code {
  color: #5e5876;
}
</style>
