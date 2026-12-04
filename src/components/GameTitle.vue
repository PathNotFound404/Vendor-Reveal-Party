<template>
  <h1 class="title" aria-label="Vendor Reveal Party">
    <span class="line yellow" aria-hidden="true">Vendor</span>
    <span class="line yellow" aria-hidden="true">Reveal</span>
    <span class="line orange" aria-hidden="true">Party</span>
  </h1>
</template>

<style scoped>
/* Recreated in CSS: chunky yellow/orange text with a navy outline and a
   stepped navy shadow. No logo image is used. */
.title {
  margin: 0;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  transform: rotate(-7deg) skewX(-6deg);
  font-family: var(--chunky);
  font-weight: 400;
  text-transform: uppercase;
  line-height: 0.86;
  font-size: var(--title-size, clamp(2.6rem, 6vw, 4.6rem));
  user-select: none;
}
.line {
  -webkit-text-stroke: 0.08em var(--navy);
  paint-order: stroke fill;
  text-shadow:
    0.02em 0.02em 0 var(--navy),
    0.04em 0.04em 0 var(--navy),
    0.06em 0.06em 0 var(--navy),
    0.08em 0.08em 0 var(--navy),
    0.1em 0.1em 0 var(--navy),
    0.12em 0.12em 0.04em rgba(0, 0, 0, 0.35);
}
.line:nth-child(2) {
  margin-left: 0.18em;
}
.line:nth-child(3) {
  margin-left: 0.05em;
  font-size: 1.12em;
}
.yellow {
  color: var(--yellow);
}
.orange {
  color: var(--orange);
}
</style>
