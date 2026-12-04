# CLAUDE.md

A browser fan game of "Vendor Reveal Party", built with Vue 3 (plain JavaScript, Composition API), Vite, Matter.js and Web Audio.

## Read first
- `docs/PROJECT_BRIEF.md` is the spec and the source of truth for behavior.
- `docs/ROADMAP.md` gives the build order. Work one item at a time and meet its "done when" list.
- `docs/DECISIONS.md`: add a row when you make a notable decision.

## Git rules
- Never commit directly to `main`. Each roadmap item gets its own branch (names are in the roadmap).
- Don't push or open PRs unless the user asks.
- Don't modify `docs/episode transcript.txt` or `docs/Reference Image.png`.

## Commands
- `npm run dev`: dev server
- `npm test`: Vitest unit tests
- `npm run lint`: ESLint
- `npm run build`: production build

## Conventions
- Plain JavaScript, no TypeScript. Single-file components with `<script setup>`.
- Game logic lives in composables (`src/composables/`) and is unit-tested. Components stay mostly presentational.
- Snack data lives only in `src/data/snacks.js`.
- No audio or image assets for UI or sound: sounds are synthesized, and the title is recreated in CSS/SVG. Never copy the show's logo.
- Before finishing a roadmap item, run `npm test`, `npm run lint` and `npm run build`.
