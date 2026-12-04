# Vendor Reveal Party: Project Brief

**Status:** Planning, v1 not started
**Last updated:** 2026-12-04

## 1. What this is

This is a browser version of **Vendor Reveal Party**, a game segment from the YouTube show *Good Mythical Morning*. It's a fan project. For the source material, see [`episode transcript.txt`](episode%20transcript.txt) and [`Reference Image.png`](Reference%20Image.png).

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
- **Physics-based falling.** The snack tips off the spiral, falls, bounces, and piles up in the tray at the bottom.
- Each slot holds **one item**. Once vended, the slot stays visibly empty, so the snacks still in play are easy to see.
- A **7-question counter**: a tracker that goes 1 to 7 with a "next question" control.
- An **optional secret snack**: a "Pick secret snack" button picks one at random. A reveal at the end shows whether you got it. The main mode is still free vending.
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

## 4. Interaction

### Keypad

- Letter keys **A–E**, number keys **1–7**, plus **CLEAR** and **VEND**.
- A small LED display shows the code as it's typed, for example `D3`.
- Physical keyboard input works too: type `d`, `3`, then Enter.
- Clicking a snack does **not** vend it. The keypad is the only way to vend. Hovering or clicking may show the snack's name.
- If the code is invalid or the slot is empty, the display shows a message such as `INVALID` or `SOLD OUT` and plays an error beep.
- Only one vend runs at a time. Input is ignored while the spiral is turning.

### Vend sequence

1. The keypad beeps and the display shows the code.
2. The spiral in the slot turns (animated) with a motor whirr.
3. The snack tips forward off the spiral, and a physics body is created.
4. It falls past the rows below, bounces, and lands in the tray with a thunk.
5. Vended snacks stay in the tray and pile up. Clicking a snack in the tray shows its name.

### Secret snack (optional)

- "Pick secret snack" selects one snack at random and hides it.
- The player vends snacks out. When they're ready, they press "Lock in" on a remaining snack, or the game prompts them once only one snack is left.
- The reveal screen shows the secret snack and whether the guess was right. Vending the secret snack by accident also triggers a reveal ("You vended it!").

### Question counter

- Shows "Question 3 / 7". Click to advance, and reset it with the machine.
- It's only a tracker. Nothing happens at 7 in v1 except a visual cue.

## 5. Look and feel

- Purple party theme taken from the title card in the reference image: a deep purple background with curved light bands, and chunky **yellow and orange** title text with a dark navy outline and shadow.
- The title text "VENDOR REVEAL PARTY" is recreated in CSS/SVG in that style. The show's logo image is not copied.
- The vending machine is a cartoon design: a glossy body, a glass front with a reflection, visible spirals, a keypad panel on the right, and the pickup tray at the bottom.
- Desktop first, but it must still fit and work on a phone, with the machine scaled down and the keypad below it.

## 6. Sound

All sounds are generated with the Web Audio API, so the game needs no audio files:

- Key press beep
- Error buzz
- Motor whirr while the spiral turns
- Thunk when a snack lands, louder for bigger drops
- A short fanfare for the reveal

A mute button is shown, and the setting is saved in localStorage.

## 7. Snacks and images

- All snacks are defined in one editable file: `src/data/snacks.js`.
- Each entry has `{ id, name, slot, color }`.
- **Images:** the user will supply real photos at `public/snacks/<id>.png`. If a file is missing, the game shows a colored placeholder card with the snack's name, so it's fully playable without images.

### Draft snack list (feel free to change it)

The ones marked ★ appear in the episode.

| Slot | Snack | Slot | Snack |
|---|---|---|---|
| A1 | Fritos ★ | D1 | Werther's Original |
| A2 | Doritos Nacho Cheese | D2 | Reese's Peanut Butter Cups |
| A3 | Takis Fuego | D3 | Kit Kat Matcha (Japan) |
| A4 | Pringles Original | D4 | Slim Jim |
| B1 | Planters Salted Peanuts ★ | D5 | Clif Bar ★ (the bar in Rhett's final two) |
| B2 | Wonderful Pistachios ★ | D6 | Pocky Chocolate |
| B3 | Funyuns | D7 | Hi-Chew (Japan) |
| B4 | Bugles | E1 | Fluffy Stuff Cotton Candy ★ |
| C1 | Calbee Shrimp Chips (Japan) | E2 | Cheez-It |
| C2 | Pork Rinds | E3 | Twinkies |
| C3 | Haribo Goldbears | E4 | Moon Pie |
| C4 | Circus Peanuts | | |

## 8. Tech

| Choice | Notes |
|---|---|
| **Vue 3 + plain JavaScript** | The user's preferred stack. Uses the Composition API and single-file components. |
| **Vite** | Dev server and build. Run `npm run dev`. |
| **Matter.js** | 2D physics for falling snacks and the tray pile |
| Web Audio API | Synthesized sound effects |
| No backend | Fully static. State lives in memory, and only settings are saved to localStorage. |

Node v24 and npm 11 are available on the dev machine.

### Planned structure

```
src/
  App.vue
  components/
    VendingMachine.vue   # cabinet, rows, slots, glass
    SnackSlot.vue        # spiral, snack image or placeholder, code label
    Keypad.vue           # LED display + buttons
    PickupTray.vue       # Matter.js canvas for falling and piled snacks
    QuestionCounter.vue
    SecretSnack.vue      # pick, lock in, reveal
  data/snacks.js
  composables/
    useMachine.js        # slot state, vend queue
    useSound.js          # WebAudio effects + mute
public/snacks/           # user-supplied photos (<id>.png)
docs/
```

## 9. Workflow

- **Feature branches only.** Nothing is committed directly to `main`, and nothing is pushed unless the user asks.
- The user will provide or approve a roadmap. Each roadmap item gets its own branch, for example `feature/vending-machine`.
- Runs locally only for now. No hosting.

## 10. Open questions

- Whether the roadmap comes from the user or is drafted by Claude in `docs/ROADMAP.md`.
- Final snack list (the draft is in §7).
- Image format and size for user photos. PNG with a transparent background, about 300×400, is a suggestion.
