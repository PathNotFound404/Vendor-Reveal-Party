<script setup>
import { computed } from 'vue'
import { SLOT_CODES } from '../logic/layout.js'
import { ROWS } from '../logic/layout.js'
import { cabinetGeometry, ROW_H } from '../logic/geometry.js'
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
const shelves = computed(() => ROWS.map((_, i) => geo.value.glass.y + i * ROW_H + 112))
</script>

<template>
  <div class="stage" :style="{ width: `${geo.w * scale}px`, height: `${geo.h * scale}px` }">
    <div
      class="cabinet"
      :style="{ width: `${geo.w}px`, height: `${geo.h}px`, transform: `scale(${scale})` }"
    >
      <div class="sign" :style="{ width: `${geo.w - 60}px` }">
        <span>SNACK</span><span class="dot">★</span><span>O</span><span class="dot">★</span
        ><span>MATIC</span>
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
        :tip-ms="timings.tip"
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
  border-radius: 34px;
  background:
    linear-gradient(100deg, rgba(255, 255, 255, 0.18), rgba(255, 255, 255, 0) 30%),
    linear-gradient(#e2382f, #b81d24 60%, #8f141c);
  border: 6px solid #1b1340;
  box-shadow:
    0 26px 0 -6px rgba(0, 0, 0, 0.35),
    inset 0 4px 0 rgba(255, 255, 255, 0.35),
    inset 0 -10px 0 rgba(0, 0, 0, 0.25);
}

.sign {
  position: absolute;
  left: 30px;
  top: 22px;
  height: 58px;
  border-radius: 14px;
  background: linear-gradient(#ffe45c, #ffc300);
  border: 4px solid #1b1340;
  box-shadow: inset 0 -5px 0 rgba(0, 0, 0, 0.15);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  font-family: var(--chunky);
  font-size: 36px;
  color: #b81d24;
  letter-spacing: 0.06em;
  -webkit-text-stroke: 2px #1b1340;
  paint-order: stroke fill;
}
.sign .dot {
  font-size: 22px;
  color: #f97316;
}

.glass-back {
  position: absolute;
  border-radius: 10px;
  background:
    radial-gradient(ellipse at 50% 30%, rgba(255, 255, 255, 0.55), transparent 70%),
    linear-gradient(#d9d3f0, #b4aadb);
  border: 5px solid #1b1340;
  box-shadow: inset 0 0 40px rgba(27, 19, 64, 0.45);
}
.shelf {
  position: absolute;
  height: 6px;
  margin-top: -2px;
  background: linear-gradient(#f3f4f6, #9ca3af);
  box-shadow: 0 3px 4px rgba(0, 0, 0, 0.25);
}
.glass-front {
  position: absolute;
  pointer-events: none;
  border-radius: 10px;
  background:
    linear-gradient(
      115deg,
      rgba(255, 255, 255, 0) 18%,
      rgba(255, 255, 255, 0.28) 22%,
      rgba(255, 255, 255, 0.08) 30%,
      rgba(255, 255, 255, 0) 34%,
      rgba(255, 255, 255, 0) 58%,
      rgba(255, 255, 255, 0.16) 61%,
      rgba(255, 255, 255, 0) 66%
    ),
    linear-gradient(rgba(165, 180, 252, 0.08), rgba(165, 180, 252, 0.08));
  border: 5px solid #1b1340;
}
.panel {
  position: absolute;
}
.lip {
  position: absolute;
  height: 34px;
  border-radius: 6px 6px 16px 16px;
  background: linear-gradient(#3a2f6b, #1b1340);
  border: 4px solid #0b0718;
  color: #a89fd6;
  font-family: var(--chunky);
  font-size: 16px;
  letter-spacing: 0.3em;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
}
</style>
