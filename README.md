# Vendor Reveal Party

A browser game inspired by the "Vendor Reveal Party" segment from *Good Mythical Morning*. Type a code on the keypad, watch the spiral turn, and see your snack drop into the tray. You can also play the guessing game: have a friend pick a secret snack, vend out the ones you've ruled out, and lock in your guess.

> **Unofficial fan project.** It is not affiliated with or endorsed by *Good Mythical Morning* or Mythical Entertainment. Snack names and product images belong to their owners.

**Status:** v1 is built and in testing. See the [roadmap](docs/ROADMAP.md).

<p>
  <img src="docs/screenshots/desktop.png" alt="Desktop: the vending machine with snacks piled in the tray" width="640">
  <img src="docs/screenshots/phone.png" alt="Phone layout with the keypad below the machine" width="200">
</p>

## Running locally

Requires Node 24+.

```bash
npm install
npm run dev      # start the dev server
npm test         # run unit tests
npm run build    # production build
npm run lint     # ESLint
```

Then open the URL Vite prints (usually http://localhost:5173).

## How to play

- Type a slot code (e.g. `D3`) on the keypad or your keyboard, then press **VEND** (or Enter). `Esc` clears and `L` is LOCK IN.
- **Pick secret snack** lets player 2 choose a snack to hide (or pick one at random) while the guesser looks away. Hold **Hold to peek** to check it. Vend out the ones you rule out, then type a code and press **LOCK IN** to guess.
- The question counter tracks your 7 questions.
- **Reset** restocks the machine.

## Customizing snacks

- Edit `src/data/snacks.js` to change the snacks.
- To add photos, put them at `public/snacks/<id>.png` (PNG with a transparent background, about 300×400). Snacks without a photo show a colored placeholder card. In dev, the page reloads when you add a photo.

## Docs

- [Project brief](docs/PROJECT_BRIEF.md): the full spec
- [Roadmap](docs/ROADMAP.md): build order and "done when" criteria
- [QA checklist](docs/QA_CHECKLIST.md)
- [Decision log](docs/DECISIONS.md)
