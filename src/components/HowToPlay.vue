<script setup>
// Collapsible help. Whether it is open is remembered between visits.
import { ref, watch } from 'vue'

const KEY = 'vrp:howto'
const read = () => {
  try {
    return localStorage.getItem(KEY) !== 'closed'
  } catch {
    return true
  }
}
const open = ref(read())
watch(open, (v) => {
  try {
    localStorage.setItem(KEY, v ? 'open' : 'closed')
  } catch {
    // storage unavailable: just don't remember
  }
})
</script>

<template>
  <section class="help">
    <button
      type="button"
      class="toggle"
      :aria-expanded="open"
      aria-controls="howto-body"
      @click="open = !open"
    >
      <span>How to play</span>
      <svg
        class="chev"
        :class="{ open }"
        viewBox="0 0 24 24"
        width="16"
        height="16"
        aria-hidden="true"
      >
        <path
          d="M6 9l6 6 6-6"
          fill="none"
          stroke="currentColor"
          stroke-width="2.2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    </button>
    <div v-show="open" id="howto-body" class="body">
      <p>
        Type a slot code like <kbd>D3</kbd> on the keypad (or your keyboard), then press
        <kbd>VEND</kbd> (<kbd>Enter</kbd>). <kbd>Esc</kbd> clears, <kbd>L</kbd> locks in.
      </p>
      <p>
        Playing with a friend? Player 2 picks a secret snack while the guesser looks away. The
        guesser asks up to 7 yes/no questions, nothing about how it looks or tastes, and vends out
        every snack they rule out.
      </p>
    </div>
  </section>
</template>

<style scoped>
.help {
  font-size: 0.86rem;
  line-height: 1.55;
  color: var(--muted);
}
.toggle {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 32px;
  padding: 4px 2px;
  border: 0;
  background: none;
  color: var(--cream);
  font: inherit;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  cursor: pointer;
}
.toggle:hover {
  color: var(--yellow);
}
.chev {
  transition: transform 0.2s;
  transform: rotate(-90deg);
}
.chev.open {
  transform: none;
}
.body {
  padding-top: 4px;
}
.body p {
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
</style>
