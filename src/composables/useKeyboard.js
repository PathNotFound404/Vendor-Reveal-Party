import { onMounted, onBeforeUnmount } from 'vue'
import { keyFromKeyboard } from '../logic/keypad.js'

/** Sends physical keyboard input to the keypad (brief §4). */
export function useKeyboard(onKey, { enabled = () => true } = {}) {
  const handler = (e) => {
    if (!enabled() || e.ctrlKey || e.metaKey || e.altKey) return
    // Let Enter/Space activate a focused button instead of vending twice.
    const tag = e.target?.tagName
    if ((e.key === 'Enter' || e.key === ' ') && (tag === 'BUTTON' || tag === 'A')) return
    if (tag === 'INPUT' || tag === 'TEXTAREA') return
    const key = keyFromKeyboard(e.key)
    if (!key) return
    e.preventDefault()
    onKey(key)
  }
  onMounted(() => window.addEventListener('keydown', handler))
  onBeforeUnmount(() => window.removeEventListener('keydown', handler))
}
