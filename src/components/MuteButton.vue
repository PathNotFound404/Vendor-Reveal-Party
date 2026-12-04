<script setup>
defineProps({ muted: { type: Boolean, required: true } })
defineEmits(['toggle'])
</script>

<template>
  <button
    type="button"
    class="party-btn ghost mute"
    :aria-pressed="muted"
    :aria-label="muted ? 'Sound off. Turn sound on' : 'Sound on. Turn sound off'"
    @click="$emit('toggle')"
  >
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
      <path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" />
      <template v-if="!muted">
        <path d="M16 8.5a5 5 0 0 1 0 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
        <path d="M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
      </template>
      <path v-else d="M16 9l5 6M21 9l-5 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
    </svg>
    <span class="label">{{ muted ? 'Muted' : 'Sound' }}</span>
  </button>
</template>

<style scoped>
.mute {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
</style>
