<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import GameTitle from './components/GameTitle.vue'
import VendingMachine from './components/VendingMachine.vue'
import Keypad from './components/Keypad.vue'
import PhysicsLayer from './components/PhysicsLayer.vue'
import NameTip from './components/NameTip.vue'
import MuteButton from './components/MuteButton.vue'
import { SNACKS } from './data/snacks.js'
import { cabinetGeometry } from './logic/geometry.js'
import { useFitScale } from './composables/useFitScale.js'
import { useKeyboard } from './composables/useKeyboard.js'
import { createGame } from './composables/useGame.js'

const COMPACT_QUERY = '(max-width: 759px)'
const compact = ref(window.matchMedia(COMPACT_QUERY).matches)
const mq = window.matchMedia(COMPACT_QUERY)
const onMq = (e) => (compact.value = e.matches)
onMounted(() => mq.addEventListener('change', onMq))
onBeforeUnmount(() => mq.removeEventListener('change', onMq))

const snacksBySlot = Object.fromEntries(SNACKS.map((s) => [s.slot, s]))
const game = createGame({ snacks: SNACKS })
const { machine, sound } = game
const timings = computed(() => game.timings())
const ledAlert = computed(() => !!machine.state.message)

useKeyboard((key) => machine.press(key))

const physicsLayer = ref(null)
const nameTip = ref(null)
const showName = (info) => nameTip.value?.show(info)
machine.on('dropped', ({ snack }) => physicsLayer.value?.drop(snack))
machine.on('reset', () => physicsLayer.value?.clear())

const machineArea = ref(null)
const geo = computed(() => cabinetGeometry(compact.value))
const scale = useFitScale(machineArea, () => geo.value)
</script>

<template>
  <div class="layout" :class="{ compact }">
    <aside class="side">
      <GameTitle />
      <div class="toolbar">
        <button type="button" class="party-btn orange" @click="machine.reset()">
          Reset machine
        </button>
        <MuteButton :muted="sound.muted.value" @toggle="sound.toggleMute()" />
      </div>
    </aside>

    <main ref="machineArea" class="machine-area">
      <VendingMachine
        :compact="compact"
        :scale="scale"
        :snacks-by-slot="snacksBySlot"
        :stock="machine.state.stock"
        :vending="machine.state.vending"
        :timings="timings"
        @show-name="showName"
      >
        <template #overlay="{ geometry }">
          <PhysicsLayer
            ref="physicsLayer"
            :geometry="geometry"
            :scale="scale"
            @show-name="showName"
            @impact="sound.thunk"
          />
        </template>
        <template #panel>
          <Keypad
            variant="panel"
            :display="machine.display.value"
            :alert="ledAlert"
            :busy="machine.busy.value"
            @press="machine.press"
          />
        </template>
      </VendingMachine>
    </main>

    <section v-if="compact" class="below">
      <Keypad
        variant="strip"
        :display="machine.display.value"
        :alert="ledAlert"
        :busy="machine.busy.value"
        @press="machine.press"
      />
    </section>

    <NameTip ref="nameTip" />
  </div>
</template>

<style scoped>
.layout {
  height: 100dvh;
  display: grid;
  grid-template-columns: minmax(300px, 380px) 1fr;
  gap: 24px;
  padding: 24px 32px;
}
.side {
  display: flex;
  flex-direction: column;
  gap: 24px;
  padding-top: 16px;
  min-height: 0;
  overflow-y: auto;
}
.toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
.machine-area {
  min-width: 0;
  min-height: 0;
  display: flex;
  justify-content: center;
  align-items: flex-start;
}

.layout.compact {
  grid-template-columns: 1fr;
  grid-template-rows: auto 1fr auto;
  gap: 10px;
  padding: 10px 12px calc(10px + env(safe-area-inset-bottom));
  --title-size: 1.6rem;
}
.compact .side {
  padding-top: 4px;
  overflow: visible;
}
</style>
