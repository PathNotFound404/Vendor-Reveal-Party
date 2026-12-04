<script setup>
import { computed } from 'vue'
import { SLOT_CODES } from '../logic/layout.js'
import { ROWS } from '../logic/layout.js'
import { cabinetGeometry, ROW_H, SHELF_Y } from '../logic/geometry.js'
import SnackSlot from './SnackSlot.vue'
import PickupTray from './PickupTray.vue'

const props = defineProps({
  compact: { type: Boolean, default: false },
  scale: { type: Number, default: 1 },
  /** slot code -> snack object */
  snacksBySlot: { type: Object, required: true },
  /** slot code -> snack id | null */
  stock: { type: Object, required: true },
  /** { slot, phase } while a vend runs, else null */
  vending: { type: Object, default: null },
  timings: { type: Object, default: () => ({ spin: 1100, tip: 300 }) },
})
const emit = defineEmits(['show-name'])

const geo = computed(() => cabinetGeometry(props.compact))
const shelves = computed(() => ROWS.map((_, i) => geo.value.glass.y + i * ROW_H + SHELF_Y))
</script>

<template>
  <div class="stage" :style="{ width: `${geo.w * scale}px`, height: `${geo.h * scale}px` }">
    <div
      class="cabinet"
      :style="{ width: `${geo.w}px`, height: `${geo.h}px`, transform: `scale(${scale})` }"
    >
      <div class="sign" :style="{ width: `${geo.w - 60}px` }">
        <span class="light" aria-hidden="true"></span>
        <span class="brand">Snack<span class="sep">·</span>O<span class="sep">·</span>Matic</span>
        <span class="status" aria-hidden="true"><i></i>Ready</span>
      </div>

      <!-- Glass compartment -->
      <div
        class="glass-back"
        :style="{
          left: `${geo.glass.x}px`,
          top: `${geo.glass.y}px`,
          width: `${geo.glass.w}px`,
          height: `${geo.glass.h}px`,
        }"
      ></div>
      <div
        v-for="(y, i) in shelves"
        :key="i"
        class="shelf"
        :style="{ left: `${geo.glass.x}px`, top: `${y}px`, width: `${geo.glass.w}px` }"
      ></div>

      <SnackSlot
        v-for="code in SLOT_CODES"
        :key="code"
        :code="code"
        :snack="snacksBySlot[code]"
        :stocked="!!stock[code]"
        :phase="vending && vending.slot === code ? vending.phase : null"
        :spin-ms="timings.spin"
        @show-name="emit('show-name', $event)"
      />

      <div
        class="glass-front"
        :style="{
          left: `${geo.glass.x}px`,
          top: `${geo.glass.y}px`,
          width: `${geo.glass.w}px`,
          height: `${geo.glass.h}px`,
        }"
      ></div>

      <!-- Keypad panel (desktop) -->
      <div
        v-if="geo.panel"
        class="panel"
        :style="{
          left: `${geo.panel.x}px`,
          top: `${geo.panel.y}px`,
          width: `${geo.panel.w}px`,
          height: `${geo.panel.h}px`,
        }"
      >
        <slot name="panel"></slot>
      </div>

      <PickupTray :tray="geo.tray" />

      <!-- Physics layer sits above everything in the cabinet except the tray lip. -->
      <slot name="overlay" :geometry="geo"></slot>

      <div
        class="lip"
        :style="{
          left: `${geo.tray.x - 4}px`,
          top: `${geo.tray.y + geo.tray.h - 30}px`,
          width: `${geo.tray.w + 8}px`,
        }"
        aria-hidden="true"
      >
        PUSH
      </div>
    </div>
  </div>
</template>

<style scoped>
.stage {
  position: relative;
  flex: none;
}
.cabinet {
  position: absolute;
  top: 0;
  left: 0;
  transform-origin: 0 0;
  border-radius: 32px;
  background:
    linear-gradient(105deg, rgba(255, 255, 255, 0.07), rgba(255, 255, 255, 0) 28%),
    linear-gradient(#23202e, #16141e 55%, #110f17);
  border: 1px solid rgba(255, 255, 255, 0.09);
  box-shadow:
    0 40px 80px -20px rgba(8, 3, 25, 0.8),
    0 0 0 6px rgba(0, 0, 0, 0.25),
    inset 0 1px 0 rgba(255, 255, 255, 0.12);
}

.sign {
  position: absolute;
  left: 30px;
  top: 26px;
  height: 52px;
  padding: 0 22px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-radius: 14px;
  background: #0d0b13;
  border: 1px solid rgba(255, 255, 255, 0.06);
  overflow: hidden;
}
.light {
  position: absolute;
  left: 18px;
  right: 18px;
  top: 0;
  height: 2px;
  border-radius: 2px;
  background: linear-gradient(90deg, transparent, #a78bfa, #ffd60a, #fb7a24, transparent);
  box-shadow: 0 0 18px 2px rgba(167, 139, 250, 0.6);
}
.brand {
  font-family: var(--ui);
  font-weight: 800;
  font-size: 22px;
  letter-spacing: 0.32em;
  text-transform: uppercase;
  color: #f1edff;
}
.sep {
  color: #ffd60a;
  margin: 0 0.15em;
}
.status {
  display: flex;
  align-items: center;
  gap: 8px;
  font-family: var(--ui);
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: #8d86a8;
}
.status i {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #4ade80;
  box-shadow: 0 0 10px #4ade80;
}

.glass-back {
  position: absolute;
  border-radius: 14px;
  background:
    radial-gradient(120% 60% at 50% -10%, rgba(196, 181, 253, 0.35), transparent 60%),
    linear-gradient(#2b2640, #1d1a2b 60%, #17151f);
  border: 1px solid rgba(255, 255, 255, 0.08);
  box-shadow: inset 0 0 50px rgba(0, 0, 0, 0.55);
}
.shelf {
  position: absolute;
  height: 3px;
  margin-top: -1px;
  background: linear-gradient(
    90deg,
    rgba(255, 255, 255, 0.05),
    rgba(255, 255, 255, 0.35) 50%,
    rgba(255, 255, 255, 0.05)
  );
  box-shadow: 0 6px 14px rgba(0, 0, 0, 0.45);
}
.glass-front {
  position: absolute;
  pointer-events: none;
  border-radius: 14px;
  background: linear-gradient(
    120deg,
    rgba(255, 255, 255, 0) 30%,
    rgba(255, 255, 255, 0.07) 38%,
    rgba(255, 255, 255, 0) 46%,
    rgba(255, 255, 255, 0) 70%,
    rgba(255, 255, 255, 0.04) 74%,
    rgba(255, 255, 255, 0) 78%
  );
  border: 1px solid rgba(255, 255, 255, 0.12);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.15);
}
.panel {
  position: absolute;
}
.lip {
  position: absolute;
  height: 30px;
  border-radius: 6px 6px 18px 18px;
  background: linear-gradient(#24212f, #17151f);
  border: 1px solid rgba(255, 255, 255, 0.09);
  box-shadow: 0 -8px 16px rgba(0, 0, 0, 0.35);
  color: #6f6889;
  font-family: var(--ui);
  font-weight: 700;
  font-size: 11px;
  letter-spacing: 0.45em;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
}
</style>
