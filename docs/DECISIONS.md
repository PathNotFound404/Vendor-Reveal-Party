# Decision Log

Notable decisions, newest first. Add one line per decision, with the date and the reason.

| Date | Decision | Why |
|---|---|---|
| 2026-12-04 | The question counter shows a "Time to lock in!" prompt at 7 when a secret snack is active | Matches the show's 7-question limit without forcing an end to free play |
| 2026-12-04 | LOCK IN uses the keypad: type a code, then press LOCK IN | Keeps the keypad as the only way to choose a slot |
| 2026-12-04 | The Matter.js canvas covers the whole machine front, not just the tray | Snacks must fall past the lower rows as real physics bodies |
| 2026-12-04 | Snacks get a `shape` (`bag` / `box` / `bar`) | Physics bodies need sizes and bounciness |
| 2026-12-04 | Keypad input rules: a letter replaces a letter, a full code restarts on the next letter, messages show for about 1.5 s, reset during a vend is queued | Makes keypad behavior predictable and testable |
| 2026-12-04 | Image spec: PNG with a transparent background, about 300×400 | So user-supplied photos look consistent |
| 2026-12-04 | v1 scope, layout, tech stack, look and workflow (see the brief) | Kickoff answers from the user |
