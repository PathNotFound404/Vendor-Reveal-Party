# Decision Log

Notable decisions, newest first. Add one line per decision, with the date and the reason.

| Date | Decision | Why |
|---|---|---|
| 2026-12-04 | Player 2 chooses the secret snack from a picker (with "Surprise me" for random) and can hold to peek | The user wanted the second player to know the secret, as on the show |
| 2026-12-04 | How to play is collapsible, and its state is remembered | The user found the always-open help annoying |
| 2026-12-04 | The spiral is drawn as a 3D helix driven by one eased value that also slides the snack; snacks are one size everywhere (the old 85% fall scale is gone) and the physics body takes over the instant the spiral stops | The old flat spiral looked janky and the snack jumped in size and paused before falling |
| 2026-12-04 | Modern restyle: graphite cabinet with a light strip, dark lit interior, flat keys, frosted side cards, Inter for UI text, flat snack cards. The chunky yellow/orange title stays | The user found the first look too cheesy and asked for something more modern |
| 2026-12-04 | Built all of v1 on one branch, `feature/v1`, with a commit per roadmap item | The user asked for the whole roadmap to be built on one branch while they were away |
| 2026-12-04 | The machine is drawn at a fixed logical size (880×1180, or 640×1250 on phones) and scaled with a CSS transform | The DOM shelves and the physics world share one coordinate system, so snacks fall from exactly where they're drawn |
| 2026-12-04 | Falling snacks shrink to 85% as they tip off (replaced later the same day, see above) | They look like they're falling back from the glass, and all 23 fit in the tray |
| 2026-12-04 | Placeholder cards are drawn on a canvas and shared by the shelves and the physics layer | A snack looks the same before and after it drops |
| 2026-12-04 | The machine's brand sign says "SNACK·O·MATIC" | An original name, so nothing is copied from the show |
| 2026-12-04 | On phones, the question counter and secret snack panel sit below the keypad (scroll down) | The machine and keypad fit on the first screen |
| 2026-12-04 | The "one snack left" prompt has a "Lock in" button that types the code + LOCK IN for you | It is a shortcut through the keypad, not a click-to-select |
| 2026-12-04 | Vending the secret is a loss (sad sound); the reveal waits ~1.3 s for it to land | You ruled out the right answer, and the snack should land before the reveal |
| 2026-12-04 | Added a "Give up & reveal" button during secret mode | A way out of a round without vending everything |
| 2026-12-04 | The question counter shows a "Time to lock in!" prompt at 7 when a secret snack is active | Matches the show's 7-question limit without forcing an end to free play |
| 2026-12-04 | LOCK IN uses the keypad: type a code, then press LOCK IN | Keeps the keypad as the only way to choose a slot |
| 2026-12-04 | The Matter.js canvas covers the whole machine front, not just the tray | Snacks must fall past the lower rows as real physics bodies |
| 2026-12-04 | Snacks get a `shape` (`bag` / `box` / `bar`) | Physics bodies need sizes and bounciness |
| 2026-12-04 | Keypad input rules: a letter replaces a letter, a full code restarts on the next letter, messages show for about 1.5 s, reset during a vend is queued | Makes keypad behavior predictable and testable |
| 2026-12-04 | Image spec: PNG with a transparent background, about 300×400 | So user-supplied photos look consistent |
| 2026-12-04 | v1 scope, layout, tech stack, look and workflow (see the brief) | Kickoff answers from the user |
