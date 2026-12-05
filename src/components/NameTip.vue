<script setup>
import { ref } from 'vue'

const tip = ref(null)
let timer = null

/** Show a snack name near the pointer for a moment. */
function show({ name, event }) {
  clearTimeout(timer)
  const x = event?.clientX ?? window.innerWidth / 2
  const y = event?.clientY ?? window.innerHeight / 2
  tip.value = { name, x, y }
  timer = setTimeout(() => (tip.value = null), 1800)
}

defineExpose({ show })
</script>

<template>
  <div v-if="tip" class="name-tip" :style="{ left: `${tip.x}px`, top: `${tip.y}px` }" role="status">
    {{ tip.name }}
  </div>
</template>

<style scoped>
.name-tip {
  position: fixed;
  z-index: 50;
  transform: translate(-50%, calc(-100% - 14px));
  padding: 6px 12px;
  border-radius: 999px;
  background: rgba(20, 17, 30, 0.95);
  border: 1px solid rgba(255, 255, 255, 0.14);
  color: var(--cream);
  font-weight: 650;
  font-size: 0.9rem;
  white-space: nowrap;
  pointer-events: none;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.4);
}
</style>
