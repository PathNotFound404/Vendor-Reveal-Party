<script setup>
defineProps({
  tray: { type: Object, required: true },
})
</script>

<template>
  <!-- Visual bin only: the physics layer draws the snacks inside it. -->
  <div
    class="tray"
    :style="{
      left: `${tray.x}px`,
      top: `${tray.y}px`,
      width: `${tray.w}px`,
      height: `${tray.h}px`,
    }"
    aria-hidden="true"
  ></div>
</template>

<style scoped>
.tray {
  position: absolute;
  border-radius: 12px 12px 18px 18px;
  background:
    radial-gradient(ellipse at 50% 0%, rgba(255, 255, 255, 0.06), transparent 60%),
    linear-gradient(#0b0718, #1d1640 70%, #2a2157);
  border: 4px solid #0b0718;
  box-shadow:
    inset 0 18px 30px rgba(0, 0, 0, 0.75),
    inset 0 -6px 0 rgba(255, 255, 255, 0.05);
}
</style>
