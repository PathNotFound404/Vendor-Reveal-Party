<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import GameTitle from './components/GameTitle.vue'
import VendingMachine from './components/VendingMachine.vue'
import Keypad from './components/Keypad.vue'
import PhysicsLayer from './components/PhysicsLayer.vue'
import NameTip from './components/NameTip.vue'
import MuteButton from './components/MuteButton.vue'
import QuestionCounter from './components/QuestionCounter.vue'
import SecretSnack from './components/SecretSnack.vue'
import PromptBanner from './components/PromptBanner.vue'
import RevealModal from './components/RevealModal.vue'
import { SNACKS } from './data/snacks.js'
import { cabinetGeometry } from './logic/geometry.js'
import { useFitScale } from './composables/useFitScale.js'
import { useKeyboard } from './composables/useKeyboard.js'
import { createGame } from './composables/useGame.js'

// Phone layout: keypad below the machine (brief §5).
const COMPACT_QUERY = '(max-width: 759px)'
const mq = window.matchMedia(COMPACT_QUERY)
const compact = ref(mq.matches)
const onMq = (e) => (compact.value = e.matches)
onMounted(() => mq.addEventListener('change', onMq))
onBeforeUnmount(() => mq.removeEventListener('change', onMq))

const snacksBySlot = Object.fromEntries(SNACKS.map((s) => [s.slot, s]))

const game = createGame({ snacks: SNACKS })
const { machine, sound, counter, secret } = game
const timings = computed(() => game.timings())
const ledAlert = computed(() => !!machine.state.message)

useKeyboard((key) => machine.press(key), { enabled: () => !game.reveal.value })

const machineArea = ref(null)
const geo = computed(() => cabinetGeometry(compact.value))
const scale = useFitScale(machineArea, () => geo.value)

const physicsLayer = ref(null)
const nameTip = ref(null)
const showName = (info) => nameTip.value?.show(info)
machine.on('dropped', ({ snack }) => physicsLayer.value?.drop(snack))
machine.on('reset', () => physicsLayer.value?.clear())

const keypadProps = computed(() => ({
  display: machine.display.value,
  alert: ledAlert.value,
  busy: machine.busy.value,
  lockEnabled: secret.active.value,
}))
</script>

<template>
  <div class="layout" :class="{ compact }">
    <div class="play">
      <header class="side">
        <GameTitle />

        <template v-if="!compact">
          <QuestionCounter :n="counter.state.n" :max="counter.max" @next="game.nextQuestion" />
          <SecretSnack
            :active="secret.active.value"
            :can-pick="machine.remaining.value.length > 0"
            @pick="game.pickSecret"
            @give-up="secret.giveUp"
          />
        </template>

        <div class="toolbar">
          <button type="button" class="party-btn orange" @click="machine.reset()">
            {{ compact ? 'Reset' : 'Reset machine' }}
          </button>
          <MuteButton :muted="sound.muted.value" @toggle="sound.toggleMute()" />
        </div>

        <section v-if="!compact" class="help">
          <h2>How to play</h2>
          <p>
            Type a slot code like <kbd>D3</kbd> on the keypad (or your keyboard), then press
            <kbd>VEND</kbd> (<kbd>Enter</kbd>). <kbd>Esc</kbd> clears, <kbd>L</kbd> locks in.
          </p>
          <p>
            Playing with a friend? One of you picks a secret snack in your head. The other asks
            up to 7 yes/no questions, nothing about how it looks or tastes, and vends out every
            snack they rule out.
          </p>
        </section>
      </header>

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
          <template #panel>
            <Keypad variant="panel" v-bind="keypadProps" @press="machine.press" />
          </template>
          <template #overlay="{ geometry }">
            <PhysicsLayer
              ref="physicsLayer"
              :geometry="geometry"
              :scale="scale"
              @show-name="showName"
              @impact="sound.thunk"
            />
          </template>
        </VendingMachine>
      </main>

      <section v-if="compact" class="below">
        <Keypad variant="strip" v-bind="keypadProps" @press="machine.press" />
      </section>
    </div>

    <section v-if="compact" class="extras">
      <QuestionCounter :n="counter.state.n" :max="counter.max" @next="game.nextQuestion" />
      <SecretSnack
        :active="secret.active.value"
        :can-pick="machine.remaining.value.length > 0"
        @pick="game.pickSecret"
        @give-up="secret.giveUp"
      />
    </section>

    <PromptBanner
      v-if="game.prompt.value && !game.reveal.value"
      :prompt="game.prompt.value"
      @lock-in="game.lockInSlot"
      @dismiss="game.dismissPrompt"
    />
    <RevealModal
      v-if="game.reveal.value"
      :result="game.reveal.value"
      :by-id="secret.byId"
      @play-again="game.playAgain"
      @close="game.closeReveal"
    />
    <NameTip ref="nameTip" />
  </div>
</template>

<style scoped>
.play {
  height: 100dvh;
  display: grid;
  grid-template-columns: minmax(300px, 380px) 1fr;
  gap: 24px;
  padding: 24px 32px;
}
.side {
  display: flex;
  flex-direction: column;
  gap: 18px;
  padding: 16px 4px 4px;
  min-height: 0;
  overflow-y: auto;
}
.side > :first-child {
  margin-bottom: 10px;
}
.toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
.help {
  font-size: 0.86rem;
  line-height: 1.55;
  color: var(--muted);
}
.help h2 {
  margin: 0 0 6px;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--cream);
}
.help p {
  margin: 0 0 8px;
}
kbd {
  padding: 1px 6px;
  border-radius: 6px;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.14);
  color: var(--cream);
  font-family: inherit;
  font-size: 0.85em;
  white-space: nowrap;
}
.machine-area {
  min-width: 0;
  min-height: 0;
  display: flex;
  justify-content: center;
  align-items: flex-start;
}

/* ---- Phone ---- */
.compact .play {
  grid-template-columns: 1fr;
  grid-template-rows: auto 1fr auto;
  gap: 8px;
  padding: 8px 10px 10px;
}
.compact .side {
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 6px 4px 0;
  overflow: visible;
  --title-size: 1.45rem;
}
.compact .side > :first-child {
  margin-bottom: 0;
}
.compact .toolbar {
  flex-wrap: nowrap;
}
.compact .toolbar :deep(.party-btn) {
  font-size: 0.95rem;
  padding: 0.4em 0.8em;
}
.compact .toolbar :deep(.mute .label) {
  display: none;
}
.compact .machine-area {
  align-items: center;
}
.extras {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 4px 10px calc(24px + env(safe-area-inset-bottom));
}
</style>
