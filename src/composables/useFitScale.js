import { ref, onMounted, onBeforeUnmount, watch } from 'vue'

/**
 * Scale factor that fits a w×h box into the element's content box.
 * `size` is a getter returning { w, h } (it can change, e.g. compact mode).
 */
export function useFitScale(elRef, size, { min = 0.2, max = 1.25 } = {}) {
  const scale = ref(0.5)
  let observer

  const update = () => {
    const el = elRef.value
    if (!el) return
    const { w, h } = size()
    const rect = el.getBoundingClientRect()
    const k = Math.min(rect.width / w, rect.height / h)
    scale.value = Math.max(min, Math.min(max, k))
  }

  onMounted(() => {
    observer = new ResizeObserver(update)
    observer.observe(elRef.value)
    update()
  })
  onBeforeUnmount(() => observer?.disconnect())
  watch(size, update)

  return scale
}
