# Manual QA Checklist

Run through this before merging roadmap items 5, 6, 8 and 9 (see [ROADMAP.md](ROADMAP.md)). Unit tests cover the logic. This list covers feel, visuals and sound.

## Vending and physics
- [ ] Vend one snack from each row (A–E). Each falls from its own slot and lands in the tray.
- [ ] Vend all 23 snacks. The pile settles, stays inside the tray, and doesn't jitter.
- [ ] A bag, a box and a bar each fall and bounce in a way that looks different.
- [ ] Resize the window mid-fall and after landing. Snacks stay aligned with the machine.
- [ ] Click a snack in the tray. Its name shows.
- [ ] RESET restocks all slots and clears the tray, including when pressed during a vend.

## Keypad
- [ ] Mash keys during a vend. Nothing else is vended.
- [ ] `A7`, `F1` and a lone `D` all give `INVALID`. An emptied slot gives `SOLD OUT`.
- [ ] The physical keyboard works the same as the on-screen keypad.

## Sound
- [ ] On a fresh page load, the first click starts audio with no errors in the console.
- [ ] Each sound plays at the right moment. The motor stops when the spiral stops.
- [ ] Mute silences everything and is still on after a page reload.

## Secret snack
- [ ] Pick, vend a few, lock in the right one: the "correct" reveal shows.
- [ ] Lock in the wrong one: the "wrong" reveal shows the real secret snack.
- [ ] Vend the secret snack: the "You vended it!" reveal shows.
- [ ] Vend down to one snack: the lock-in prompt shows once.
- [ ] Counter at 7 with a secret snack active: the "Time to lock in!" prompt shows.

## Layout and accessibility
- [ ] Desktop 1280×800 and 1920×1080: nothing cut off or overlapping.
- [ ] Phone about 390×844 (devtools and a real phone if possible): the keypad is below the machine and everything is tappable.
- [ ] The whole game can be played with the keyboard only, and focus is always visible.
- [ ] With reduced motion turned on in the OS: the spiral animation is shortened and snacks still fall.
- [ ] Browsers: Chrome, Edge, Firefox, Safari (and iOS Safari if available).
