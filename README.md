# G0229: Shadow House

**Genre:** Horror  
**Difficulty:** Easy  
**Engine:** Single-screen 2D HTML5 Canvas + JavaScript

## How to Play

Keep the lights active while exploring 6 haunted rooms!

- **Move:** `WASD`, `Arrow Keys`, or click/tap on the floor
- **Relight Lamps:** Walk close to any dim or dark lamp to turn it back on
- **Breaker Boxes:** Walk onto orange breaker boxes (`⚡`) to recharge linked lamps at once
- **Flash Pulse:** Press `Space`, `E`, or click **Pulse** to stun nearby ghosts and boost lights
- **Restart Room:** Press `R` or click **Restart**
- **Win a Room:** Collect all blue clues to open the green **EXIT** door, then walk into it before time or lights run out

## The 6 Rooms

1. **Front Hall:** Calm starter room to learn moving, relighting lamps, and finding 2 clues.
2. **Shifting Parlor:** Moving walls slide on a beat with a 65s countdown timer.
3. **Flickering Dining Hall:** Purple Shadow Wisps patrol the room and dim nearby lamps.
4. **Basement Fuse Maze:** Orange breaker boxes recharge multiple linked lamps at once.
5. **Whispering Library:** Icy blue Cold Drafts drain middle lamps faster.
6. **Attic Heart:** Final escape! Keep lamps bright to slow down the red Shadow Stalker.

## Run Locally

Open `index.html` directly in any modern web browser, or serve the folder locally:

```bash
npx serve .
```

## Verify Tests

```bash
node tests/verify.mjs
```
