<script setup>
import { computed } from 'vue'
import { slotRect, snackSize } from '../logic/geometry.js'
import { photoUrl, placeholderUrl, fontsReady } from '../art/snackArt.js'

const props = defineProps({
  code: { type: String, required: true },
  snack: { type: Object, default: null },
  stocked: { type: Boolean, default: true },
  /** null | 'spin' | 'tip' while this slot is vending */
  phase: { type: String, default: null },
  spinMs: { type: Number, default: 1100 },
  tipMs: { type: Number, default: 300 },
})
const emit = defineEmits(['show-name'])

const rect = computed(() => slotRect(props.code))
const size = computed(() => (props.snack ? snackSize(props.snack) : { w: 60, h: 90 }))
const src = computed(() => {
  if (!props.snack) return null
  void fontsReady.value // redraw placeholders once the fonts load
  return photoUrl(props.snack) ?? placeholderUrl(props.snack, size.value.w, size.value.h)
})
const coilSize = computed(() => Math.min(rect.value.w * 0.92, 96))

function showName(event) {
  if (!props.snack || !props.stocked) return
  emit('show-name', { name: props.snack.name, code: props.code, event })
}
</script>

<template>
  <div
    class="slot"
    :class="{ empty: !stocked, [`phase-${phase}`]: phase }"
    :style="{
      left: `${rect.x}px`,
      top: `${rect.y}px`,
      width: `${rect.w}px`,
      height: `${rect.h}px`,
      '--spin-ms': `${spinMs}ms`,
      '--tip-ms': `${tipMs}ms`,
    }"
  >
    <svg
      class="coil"
      viewBox="-50 -50 100 100"
      :width="coilSize"
      :height="coilSize"
      aria-hidden="true"
    >
      <defs>
        <linearGradient :id="`wire-${code}`" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#ffffff" stop-opacity="0.9" />
          <stop offset="0.5" stop-color="#8b8aa0" stop-opacity="0.7" />
          <stop offset="1" stop-color="#d4d4dc" stop-opacity="0.85" />
        </linearGradient>
      </defs>
      <g class="coil-turn">
        <path
          d="M 0 -22 A 22 22 0 1 1 -19 11 A 30 30 0 0 1 4 -34 A 40 40 0 1 1 -40 6 L -47 9"
          fill="none"
          :stroke="`url(#wire-${code})`"
          stroke-width="3"
          stroke-linecap="round"
        />
      </g>
    </svg>

    <img
      v-if="snack && stocked"
      class="snack"
      :src="src"
      :alt="snack.name"
      :title="snack.name"
      :width="size.w"
      :height="size.h"
      draggable="false"
      @click="showName"
    />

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
  z-index: 1; /* the front loop of the spiral sits in front of the snack */
  left: 50%;
  top: 108px;
  transform: translate(-50%, -50%) scaleY(0.32);
  opacity: 0.7;
  filter: drop-shadow(0 3px 1px rgba(0, 0, 0, 0.35));
  pointer-events: none;
}
.coil-turn {
  transform-origin: 0 0;
}
.phase-spin .coil-turn,
.phase-tip .coil-turn {
  animation: turn var(--spin-ms) cubic-bezier(0.45, 0, 0.55, 1) forwards;
}
@keyframes turn {
  to {
    transform: rotate(-360deg);
  }
}

.snack {
  position: absolute;
  left: 50%;
  bottom: 38px; /* stands on the shelf at y = 112 */
  transform: translateX(-50%);
  transform-origin: 50% 100%;
  filter: drop-shadow(0 10px 10px rgba(0, 0, 0, 0.45));
  cursor: help;
  user-select: none;
  transition: transform var(--tip-ms) ease-in;
}
.phase-spin .snack {
  animation: nudge var(--spin-ms) ease-in-out forwards;
}
.phase-tip .snack {
  /* Tip forward off the spiral; the physics body takes over from here. */
  transform: translateX(-50%) translateY(14px) scale(0.85) rotate(-4deg);
}
@keyframes nudge {
  to {
    transform: translateX(-50%) translateY(6px) scale(0.97);
  }
}

.label {
  position: absolute;
  left: 50%;
  top: 120px;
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
