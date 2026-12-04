# Vendor Reveal Party: v1 Roadmap

Each item is built on its own branch and merged by pull request. Work them in order: each one builds on the last.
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
- [ ] `npm install` then `npm run dev` shows a blank purple page with the title.
- [ ] `npm run build`, `npm test` and `npm run lint` all succeed.
- [ ] `src/data/snacks.js` has all 23 snacks from §7 with `{ id, name, slot, color, shape }`.
- [ ] A unit test checks that `snacks.js` has 23 unique slots and ids, and that each slot matches the layout.

## 2. Static machine layout

Draw the cabinet, the 5 rows (4/4/4/7/4), the glass front, spirals, code labels, the keypad panel (buttons not wired up yet) and the tray. Add the title in the §5 style.

**Done when:**
- [ ] All 23 slots show a placeholder card, or the photo if `public/snacks/<id>.png` exists.
- [ ] Row D is visibly narrower than the other rows.
- [ ] Hovering a snack shows its name.
- [ ] The title is recreated in CSS/SVG, with no copied logo image.
- [ ] Looks right at 1280×800 and above.

## 3. Keypad and machine state

Build `useMachine.js` with slot state and the keypad input rules in §4, and wire up the on-screen keypad and physical keyboard. In this step, a successful VEND simply empties the slot.

**Done when:**
- [ ] Every row in the §4 input rules table works, and each has a unit test.
- [ ] The LED display shows typed codes and `INVALID` / `SOLD OUT` for about 1.5 s.
- [ ] The physical keyboard works: letter, number, Enter, Backspace/Escape.
- [ ] Clicking a snack never vends it.
- [ ] RESET restocks every slot.

## 4. Spiral animation and vend sequence

Animate the spiral turn, then the snack tipping forward. Add the vend queue: one vend at a time, and input is ignored while it runs.

**Done when:**
- [ ] The spiral visibly turns and the snack tips off the front.
- [ ] Keypad input during a vend is ignored.
- [ ] Reset during a vend waits for the vend to finish (§4).
- [ ] The emptied slot shows a bare spiral.

## 5. Physics: falling and the tray pile

Add `PhysicsLayer.vue` and `usePhysics.js`: a Matter.js canvas over the whole machine front (§4, "Physics layer"). The tipped snack becomes a body that falls to the tray.

**Done when:**
- [ ] Snacks fall from their own slot, past the lower rows, and land in the tray.
- [ ] `bag`, `box` and `bar` bodies look and bounce differently (§7).
- [ ] All 23 snacks can be vended into a stable pile that doesn't fall out of the tray or jitter forever.
- [ ] Clicking a snack in the tray shows its name.
- [ ] The canvas stays aligned with the machine when the window is resized.
- [ ] Reset clears the tray.

## 6. Sound and mute

Build `useSound.js`, which synthesizes all §6 sounds with Web Audio.

**Done when:**
- [ ] Key beep, error buzz, motor whirr (for as long as the spiral turns), landing thunk (scaled by impact) and reveal fanfare all play.
- [ ] Audio starts after the first user interaction, and nothing breaks before that.
- [ ] Mute works and is remembered after a page reload (localStorage).

## 7. Question counter

**Done when:**
- [ ] Shows "Question N / 7", advances on click and stops at 7.
- [ ] Shows a visual cue at 7.
- [ ] Resets with the machine.

## 8. Secret snack and reveal

Build `useSecretSnack.js`, the LOCK IN key and the reveal screen (§4, "Secret snack").

**Done when:**
- [ ] "Pick secret snack" picks a random snack from the slots that are still full.
- [ ] Code + LOCK IN locks in a guess. LOCK IN is greyed out when no secret snack is active.
- [ ] The reveal shows the secret snack and whether the guess was right, with a fanfare.
- [ ] Vending the secret snack triggers the "You vended it!" reveal.
- [ ] With one snack left, the game prompts once to lock in.
- [ ] At question 7, with a secret snack active, a "Time to lock in!" prompt shows.
- [ ] The pick and lock-in logic has unit tests.

## 9. Phone layout, accessibility and polish

**Done when:**
- [ ] On a phone (about 390×844), the machine scales down, the keypad sits below it, and nothing is cut off.
- [ ] Tap targets are at least 44×44 px.
- [ ] The accessibility items in §9 are done (focus, `aria-live`, reduced motion, alt text).
- [ ] Every item in [QA_CHECKLIST.md](QA_CHECKLIST.md) passes.
- [ ] The README is updated with screenshots.

---

## After v1 (not planned yet)

Ghost pepper penalty slot, mystery "?" bags, pass-and-play two-player mode, hosting.
