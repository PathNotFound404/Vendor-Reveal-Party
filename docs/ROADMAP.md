# Vendor Reveal Party: v1 Roadmap

Each item is built on its own branch and merged by pull request. Work them in order: each one builds on the last.

> **Status (2026-12-04):** all 9 items are built on one branch, `feature/v1`, with one commit per item (items 3+4 and 7+8 share a commit). The user asked for the whole roadmap on one branch. Unticked boxes need a person: listening to the sounds and running the manual QA checklist.
See [PROJECT_BRIEF.md](PROJECT_BRIEF.md) for the full spec. Section numbers (§) refer to the brief.

| # | Item | Branch |
|---|---|---|
| 1 | Project scaffold | `feature/scaffold` |
| 2 | Static machine layout | `feature/vending-machine` |
| 3 | Keypad and machine state | `feature/keypad` |
| 4 | Spiral animation and vend sequence | `feature/vend-sequence` |
| 5 | Physics: falling and the tray pile | `feature/physics` |
| 6 | Sound and mute | `feature/sound` |
| 7 | Question counter | `feature/question-counter` |
| 8 | Secret snack and reveal | `feature/secret-snack` |
| 9 | Phone layout, accessibility and polish | `feature/polish` |

---

## 1. Project scaffold

Set up Vite + Vue 3 (plain JS), Matter.js, Vitest, ESLint and Prettier, and the folder structure from §8.

**Done when:**
- [x] `npm install` then `npm run dev` shows a blank purple page with the title.
- [x] `npm run build`, `npm test` and `npm run lint` all succeed.
- [x] `src/data/snacks.js` has all 23 snacks from §7 with `{ id, name, slot, color, shape }`.
- [x] A unit test checks that `snacks.js` has 23 unique slots and ids, and that each slot matches the layout.

## 2. Static machine layout

Draw the cabinet, the 5 rows (4/4/4/7/4), the glass front, spirals, code labels, the keypad panel (buttons not wired up yet) and the tray. Add the title in the §5 style.

**Done when:**
- [x] All 23 slots show a placeholder card, or the photo if `public/snacks/<id>.png` exists.
- [x] Row D is visibly narrower than the other rows.
- [x] Hovering a snack shows its name.
- [x] The title is recreated in CSS/SVG, with no copied logo image.
- [x] Looks right at 1280×800 and above.

## 3. Keypad and machine state

Build `useMachine.js` with slot state and the keypad input rules in §4, and wire up the on-screen keypad and physical keyboard. In this step, a successful VEND simply empties the slot.

**Done when:**
- [x] Every row in the §4 input rules table works, and each has a unit test.
- [x] The LED display shows typed codes and `INVALID` / `SOLD OUT` for about 1.5 s.
- [x] The physical keyboard works: letter, number, Enter, Backspace/Escape.
- [x] Clicking a snack never vends it.
- [x] RESET restocks every slot.

## 4. Spiral animation and vend sequence

Animate the spiral turn, then the snack tipping forward. Add the vend queue: one vend at a time, and input is ignored while it runs.

**Done when:**
- [x] The spiral visibly turns and the snack tips off the front.
- [x] Keypad input during a vend is ignored.
- [x] Reset during a vend waits for the vend to finish (§4).
- [x] The emptied slot shows a bare spiral.

## 5. Physics: falling and the tray pile

Add `PhysicsLayer.vue` and `usePhysics.js`: a Matter.js canvas over the whole machine front (§4, "Physics layer"). The tipped snack becomes a body that falls to the tray.

**Done when:**
- [x] Snacks fall from their own slot, past the lower rows, and land in the tray.
- [x] `bag`, `box` and `bar` bodies look and bounce differently (§7).
- [x] All 23 snacks can be vended into a stable pile that doesn't fall out of the tray or jitter forever.
- [x] Clicking a snack in the tray shows its name.
- [x] The canvas stays aligned with the machine when the window is resized.
- [x] Reset clears the tray.

## 6. Sound and mute

Build `useSound.js`, which synthesizes all §6 sounds with Web Audio.

**Done when:**
- [ ] Key beep, error buzz, motor whirr (for as long as the spiral turns), landing thunk (scaled by impact) and reveal fanfare all play.
- [x] Audio starts after the first user interaction, and nothing breaks before that.
- [x] Mute works and is remembered after a page reload (localStorage).

## 7. Question counter

**Done when:**
- [x] Shows "Question N / 7", advances on click and stops at 7.
- [x] Shows a visual cue at 7.
- [x] Resets with the machine.

## 8. Secret snack and reveal

Build `useSecretSnack.js`, the LOCK IN key and the reveal screen (§4, "Secret snack").

**Done when:**
- [x] "Pick secret snack" picks a random snack from the slots that are still full.
- [x] Code + LOCK IN locks in a guess. LOCK IN is greyed out when no secret snack is active.
- [x] The reveal shows the secret snack and whether the guess was right, with a fanfare.
- [x] Vending the secret snack triggers the "You vended it!" reveal.
- [x] With one snack left, the game prompts once to lock in.
- [x] At question 7, with a secret snack active, a "Time to lock in!" prompt shows.
- [x] The pick and lock-in logic has unit tests.

## 9. Phone layout, accessibility and polish

**Done when:**
- [x] On a phone (about 390×844), the machine scales down, the keypad sits below it, and nothing is cut off.
- [x] Tap targets are at least 44×44 px.
- [x] The accessibility items in §9 are done (focus, `aria-live`, reduced motion, alt text).
- [ ] Every item in [QA_CHECKLIST.md](QA_CHECKLIST.md) passes.
- [x] The README is updated with screenshots.

---

## After v1 (not planned yet)

Ghost pepper penalty slot, mystery "?" bags, pass-and-play two-player mode, hosting.
