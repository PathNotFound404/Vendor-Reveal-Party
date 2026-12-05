# Vendor Reveal Party: Project Brief

**Status:** v1 built on `feature/v1`, awaiting manual testing.
**Last updated:** 2026-12-04

Related docs: [ROADMAP.md](ROADMAP.md) · [DECISIONS.md](DECISIONS.md) · [QA_CHECKLIST.md](QA_CHECKLIST.md)

## 1. What this is

This is a browser version of **Vendor Reveal Party**, a game segment from the YouTube show *Good Mythical Morning*. It's an unofficial fan project and is not affiliated with the show. For the source material, see [`episode transcript.txt`](episode%20transcript.txt) and [`Reference Image.png`](Reference%20Image.png).

### How the game works on the show

- A vending machine is filled with snacks: foreign, domestic, and weird ones. Each snack sits in a numbered slot.
- One player has a hidden snack, either picked by them or chosen at random.
- The other player asks **up to 7 yes/no questions**. The twist is that questions **can't be about physical traits** like "does it have chocolate?". They have to be about concepts, for example:
  - "Would parents call the school district if a kindergarten teacher handed this out?"
  - "Does it scream great-grandma?"
  - "Would you want this in a food fight?"
  - "If snacks had college degrees, would this one have one?"
- After each answer, the guesser **vends out every snack they've ruled out**. Vended snacks pile up in the bottom tray.
- When one snack is left, the guesser locks it in. If they're wrong, both players eat the penalty snack.
- Show extras that are **not in v1**: a ghost pepper penalty snack, and three hidden "?" mystery bags (one advantage, one disadvantage, one useless). The guesser must open one of the bags each round.

## 2. Scope for v1

v1 is a **single-player sandbox**: one person uses a good-looking, interactive vending machine and vends snacks out of it.

### In scope

- A vending machine with 23 slots, each holding a snack picture.
- Vending with a **keypad only**: type a slot code, press VEND, and the spiral turns until the snack drops.
- **Physics-based falling.** The snack tips off the spiral, falls past the rows below, bounces, and piles up in the tray at the bottom.
- Each slot holds **one item**. Once vended, the slot stays visibly empty, so the snacks still in play are easy to see.
- A **7-question counter**: a tracker that goes 1 to 7 with a "next question" control.
- An **optional secret snack**: player 2 chooses one (or asks for a random one) while the guesser looks away. The player locks in a guess with the keypad, and a reveal shows whether they got it. The main mode is still free vending.
- Synthesized **sound effects** with a mute toggle.
- A **reset machine** button that restocks everything.

### Out of scope for v1 (possible later)

- Two-player or online multiplayer, or pass-and-play turns
- Ghost pepper penalty slot
- Mystery "?" bags
- Undo or putting a snack back
- Hosting and deployment
- Real product photos (placeholders are used until the user supplies photos)

## 3. Machine layout

The layout matches the episode: 5 rows from top to bottom, holding **4 / 4 / 4 / 7 / 4** snacks, for **23 slots** in total. Slots use letter codes.

```
Row A (wide):    A1   A2   A3   A4
Row B (wide):    B1   B2   B3   B4
Row C (wide):    C1   C2   C3   C4
Row D (narrow):  D1 D2 D3 D4 D5 D6 D7
Row E (wide):    E1   E2   E3   E4
                 ───────────────────
                 [   PICKUP TRAY   ]
```

- Rows A, B, C and E have wide slots for bags and boxes.
- Row D has narrow slots for candy, bars and small items.
- Codes are shown on a label strip under each slot, like a real machine.
- Valid codes: `A1–A4`, `B1–B4`, `C1–C4`, `D1–D7`, `E1–E4`. Anything else (e.g. `A7`) is invalid.

## 4. Interaction

### Keypad

- Letter keys **A–E**, number keys **1–7**, plus **CLEAR**, **VEND** and **LOCK IN**.
- **LOCK IN** only does something while a secret snack is active. Otherwise it is greyed out.
- A small LED display shows the code as it's typed, for example `D3`.
- Physical keyboard input works too: type `d`, `3`, then Enter to vend. `Backspace`/`Escape` clears. `L` is LOCK IN.
- Clicking a snack does **not** vend it. The keypad is the only way to vend. Hovering or clicking may show the snack's name.

#### Input rules

| Situation | Result |
|---|---|
| Number pressed first (no letter yet) | Ignored, short error beep |
| Letter pressed after a letter (e.g. `D` then `B`) | The new letter replaces the old one (`B`) |
| Key pressed when the code is already complete (e.g. `D3` then `5`) | Starts a new code: a letter starts fresh, a number is ignored |
| VEND / LOCK IN with an incomplete code | Display shows `INVALID`, error buzz |
| VEND on a code that doesn't exist (e.g. `A7`) | Display shows `INVALID`, error buzz |
| VEND on an empty slot | Display shows `SOLD OUT`, error buzz |
| LOCK IN on an empty slot | Display shows `SOLD OUT`, error buzz |

- Messages (`INVALID`, `SOLD OUT`) stay on the display for **about 1.5 seconds**, then the display clears.
- Only one vend runs at a time. Keypad input is ignored while the spiral is turning.
- **Reset during a vend:** the reset is queued. The current vend finishes, then the machine restocks.

### Vend sequence

1. The keypad beeps and the display shows the code.
2. The spiral in the slot makes one full turn (animated) with a motor whirr. The spiral is drawn as a 3D helix, and the snack slides forward with it by one turn.
3. When the spiral stops, the snack slips off the front, and a physics body takes over at exactly the same position, size and angle. A snack is the same size on the shelf, while falling and in the tray.
4. It falls past the rows below, bounces, and lands in the tray with a thunk.
5. Vended snacks stay in the tray and pile up. Clicking a snack in the tray shows its name.

**Physics layer:** one transparent Matter.js canvas covers the **whole machine front**, so a snack falls as a real physics body from its slot to the tray. The physics world has the tray floor and walls. Falling snacks do not collide with the snacks still on the shelves: shelf snacks are drawn in the DOM, not the physics world.

### Secret snack (optional)

- "Pick secret snack" opens a picker showing the snacks still in the machine. **Player 2** chooses one while the guesser looks away ("Surprise me" picks one at random), and it is hidden.
- While a secret is hidden, player 2 can press and hold **Hold to peek** to see it.
- "Restock & play again" restocks the machine and opens the picker again.
- The player vends snacks out. To guess, they type a slot code and press **LOCK IN** (instead of VEND).
- When only one snack is left, the game prompts the player once to lock it in.
- The reveal screen shows the secret snack and whether the guess was right.
- Vending the secret snack by accident also triggers a reveal ("You vended it!").
- After a reveal, the player can restock and play again, or carry on free vending.

### Question counter

- Shows "Question 3 / 7". Click to advance, and it resets with the machine.
- It doesn't go past 7.
- At 7 it shows a visual cue. If a secret snack is active, it also shows a **"Time to lock in!"** prompt.
- It's a tracker only. Nothing is locked or forced at 7.

## 5. Look and feel

- Purple party theme taken from the title card in the reference image: a deep purple background with curved light bands, and chunky **yellow and orange** title text with a dark navy outline and shadow.
- The title text "VENDOR REVEAL PARTY" is recreated in CSS/SVG in that style. The show's logo image is not copied.
- The vending machine has a sleek, modern look: a dark graphite cabinet with a thin light strip, a lit dark interior, thin chrome spirals, flat keys on a keypad panel on the right, and the pickup tray at the bottom. UI text uses Inter; only the title uses the chunky display font.
- Desktop first, but it must still fit and work on a phone, with the machine scaled down and the keypad below it.

## 6. Sound

All sounds are generated with the Web Audio API, so the game needs no audio files:

- Key press beep
- Error buzz
- Motor whirr while the spiral turns
- Thunk when a snack lands, louder for bigger drops
- A short fanfare for the reveal

A mute button is shown, and the setting is saved in localStorage.

Browsers block audio until the user interacts with the page, so the `AudioContext` is created or resumed on the first click, tap or keypress. Nothing should break if sound is not available yet.

## 7. Snacks and images

- All snacks are defined in one editable file: `src/data/snacks.js`.
- Each entry has `{ id, name, slot, color, shape }`.
  - `id`: kebab-case, also the image filename (e.g. `takis-fuego`)
  - `slot`: the slot code (e.g. `A3`)
  - `color`: background color for the placeholder card
  - `shape`: `bag`, `box` or `bar`. It sets the physics body's proportions and bounciness. The body's width comes from the slot (wide or narrow row).

| Shape | Proportions | Feel |
|---|---|---|
| `bag` | Wide, medium height | Soft, low bounce |
| `box` | Rectangular, taller | Rigid, medium bounce |
| `bar` | Thin and long | Rigid, slides and tumbles |

### Images

- The user supplies photos at `public/snacks/<id>.png`.
- Format: **PNG with a transparent background, about 300×400 px** (portrait). Other sizes are scaled to fit.
- If a file is missing, the game shows a colored placeholder card with the snack's name, so it's fully playable without images.

### Draft snack list (feel free to change it)

The ones marked ★ appear in the episode.

| Slot | Snack | Shape | Slot | Snack | Shape |
|---|---|---|---|---|---|
| A1 | Fritos ★ | bag | D1 | Werther's Original | bar |
| A2 | Doritos Nacho Cheese | bag | D2 | Reese's Peanut Butter Cups | bar |
| A3 | Takis Fuego | bag | D3 | Kit Kat Matcha (Japan) | bar |
| A4 | Pringles Original | box | D4 | Slim Jim | bar |
| B1 | Planters Salted Peanuts ★ | bag | D5 | Clif Bar ★ (the bar in Rhett's final two) | bar |
| B2 | Wonderful Pistachios ★ | bag | D6 | Pocky Chocolate | box |
| B3 | Funyuns | bag | D7 | Hi-Chew (Japan) | bar |
| B4 | Bugles | bag | E1 | Fluffy Stuff Cotton Candy ★ | bag |
| C1 | Calbee Shrimp Chips (Japan) | bag | E2 | Cheez-It | box |
| C2 | Pork Rinds | bag | E3 | Twinkies | box |
| C3 | Haribo Goldbears | bag | E4 | Moon Pie | box |
| C4 | Circus Peanuts | bag | | | |

## 8. Tech

| Choice | Notes |
|---|---|
| **Vue 3 + plain JavaScript** | The user's preferred stack. Uses the Composition API and single-file components. |
| **Vite** | Dev server and build. Run `npm run dev`. |
| **Matter.js** | 2D physics for falling snacks and the tray pile |
| Web Audio API | Synthesized sound effects |
| **Vitest** | Unit tests for game logic |
| ESLint + Prettier | Linting and formatting, set up with the scaffold |
| No backend | Fully static. State lives in memory, and only settings are saved to localStorage. |

Node v24 and npm 11 are available on the dev machine.

**Target browsers:** the latest Chrome, Edge, Firefox and Safari on desktop, plus Safari on iOS and Chrome on Android.

### Structure

```
build/snack-photos-plugin.js  # Vite plugin: which snacks have a photo (no 404s)
src/
  App.vue                # page layout (desktop sidebar / phone stack), wiring
  components/
    GameTitle.vue        # CSS-recreated title
    VendingMachine.vue   # cabinet, rows, glass, panel; hosts the physics layer
    SnackSlot.vue        # spiral, snack image or placeholder, code label
    PhysicsLayer.vue     # Matter.js canvas over the whole cabinet
    PickupTray.vue       # tray visuals (floor/walls match the physics)
    Keypad.vue           # LED display + buttons (panel or phone strip)
    QuestionCounter.vue
    SecretSnack.vue      # pick / peek / give up
    SecretPicker.vue     # player 2 chooses the secret snack
    HowToPlay.vue        # collapsible help
    PromptBanner.vue     # "one snack left" and "time to lock in" prompts
    RevealModal.vue      # the reveal screen
    MuteButton.vue, NameTip.vue
  art/snackArt.js        # photos + canvas-drawn placeholder cards
  data/snacks.js
  logic/                 # pure JS: layout, keypad rules, geometry, emitter
  composables/
    useGame.js           # wires machine, sound, counter, secret, prompts, reveal
    useMachine.js        # slot state, keypad, messages, vend sequence
    usePhysics.js        # Matter.js world, bodies per shape
    useSecretSnack.js    # pick, lock in, reveal logic
    useQuestionCounter.js
    useSound.js          # WebAudio effects + mute
    useKeyboard.js, useFitScale.js, useReducedMotion.js
tests/                   # Vitest unit tests
public/snacks/           # user-supplied photos (<id>.png)
docs/
```

## 9. Quality

### Testing

- **Unit tests (Vitest)** cover the pure logic: code validation, the keypad input rules (§4), slot state, the vend queue, picking a secret snack, and lock-in results.
- **Manual QA** covers what's hard to unit-test: physics feel, animation, sound, and the phone layout. See [QA_CHECKLIST.md](QA_CHECKLIST.md).

### Accessibility

- Everything works from the keyboard (§4 keypad shortcuts). Focus is visible on all buttons.
- The LED display is an `aria-live="polite"` region, so screen readers announce codes and messages.
- With `prefers-reduced-motion`, the spiral spin and screen effects are shortened. Snacks still fall, because the fall is the core of the game.
- Placeholder cards and images have the snack name as alt text.
- Tap targets on phones are at least 44×44 px.

## 10. Workflow

- **Feature branches only.** Nothing is committed directly to `main`, and nothing is pushed unless the user asks.
- Work follows [ROADMAP.md](ROADMAP.md). Each roadmap item gets its own branch, for example `feature/vending-machine`.
- Notable decisions are logged in [DECISIONS.md](DECISIONS.md).
- Runs locally only for now. No hosting.

## 11. Open questions

- Final snack list (the draft is in §7).
