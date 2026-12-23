import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const rootDir = path.resolve(import.meta.dirname, "..");

function loadScript(relPath, context) {
  const code = fs.readFileSync(path.join(rootDir, relPath), "utf8");
  vm.runInContext(code, context, { filename: relPath });
}

const context = vm.createContext({
  globalThis: null,
  Math,
  console
});
context.globalThis = context;

loadScript("src/constants.js", context);
loadScript("src/audio.js", context);
loadScript("src/collision.js", context);
loadScript("src/levels.js", context);
loadScript("src/entities.js", context);

const SH = context.ShadowHouse;
const C = SH.CONSTANTS;
const Col = SH.Collision;
const sound = new SH.SoundManager();

// 1. Validate 6 levels and geometry safety
assert.equal(SH.LEVELS.length, 6, "Expected exactly 6 levels");

SH.LEVELS.forEach((lvl, index) => {
  assert.equal(lvl.id, index + 1, `Level index ${index} should have id ${index + 1}`);
  assert.ok(lvl.name && lvl.hint && lvl.subtitle, `Level ${lvl.id} missing text`);
  assert.ok(lvl.timeLimit >= 60, `Level ${lvl.id} timeLimit too short`);
  assert.ok(lvl.lamps.length >= 3, `Level ${lvl.id} needs at least 3 lamps`);
  assert.ok(lvl.clues.length >= 2, `Level ${lvl.id} needs at least 2 clues`);

  // Check spawn does not overlap static walls
  lvl.walls.forEach((w, wi) => {
    assert.equal(
      Col.circleIntersectsRect(lvl.playerSpawn.x, lvl.playerSpawn.y, C.PLAYER_RADIUS, w),
      false,
      `Level ${lvl.id} playerSpawn overlaps wall ${wi}`
    );

    lvl.lamps.forEach((lamp) => {
      assert.equal(
        Col.circleIntersectsRect(lamp.x, lamp.y, lamp.r || C.LAMP_RADIUS, w),
        false,
        `Level ${lvl.id} lamp ${lamp.id} overlaps wall ${wi}`
      );
    });

    lvl.clues.forEach((clue) => {
      assert.equal(
        Col.circleIntersectsRect(clue.x, clue.y, C.CLUE_RADIUS, w),
        false,
        `Level ${lvl.id} clue "${clue.label}" overlaps wall ${wi}`
      );
    });
  });

  // Check shifting walls exist from Level 2 onwards
  if (lvl.id >= 2) {
    assert.ok(lvl.shiftingWalls.length >= 2, `Level ${lvl.id} should have shifting walls`);
  }
});

// 2. Test collision resolution keeps player outside walls
const box = { x: 100, y: 100, w: 40, h: 40 };
const player = { x: 105, y: 120, r: 14 };
Col.resolveCircleWalls(player, [box], C.CANVAS_WIDTH, C.CANVAS_HEIGHT, C.WALL_THICKNESS);
assert.equal(Col.circleIntersectsRect(player.x, player.y, player.r, box), false);

// 3. Simulate state updates on Level 1 & Level 6
let score = 0;
const state1 = SH.Entities.createLevelState(SH.LEVELS[0]);
state1.elapsed = 1.0;
SH.Entities.updateLampsAndBreakers(state1, 1.0, sound, (pts) => (score += pts));
assert.ok(state1.lamps[0].charge < 100, "Lamp charge should decay over time");

// Relight lamp when player walks next to it
state1.lamps[0].charge = 40;
state1.player.x = state1.lamps[0].x;
state1.player.y = state1.lamps[0].y;
SH.Entities.updateLampsAndBreakers(state1, 0.016, sound, (pts) => (score += pts));
assert.equal(state1.lamps[0].charge, 100, "Player walking onto dim lamp should relight it");
assert.ok(score > 0, "Relighting lamp should award score");

// Collect all clues unlocks door
state1.clues.forEach((clue) => {
  state1.player.x = clue.x;
  state1.player.y = clue.y;
  SH.Entities.updatePlayer(state1, { up: false, down: false, left: false, right: false }, 0.016, sound, (pts) => (score += pts));
});
assert.equal(state1.doorUnlocked, true, "Collecting all clues should unlock exit door");

// Level 6 shifting walls and Flash Pulse test
const state6 = SH.Entities.createLevelState(SH.LEVELS[5]);
state6.elapsed = 2.0;
SH.Entities.updateShiftingWalls(state6);
state6.player.x = state6.wisps[0].x + 20;
state6.player.y = state6.wisps[0].y;
const pulsed = SH.Entities.triggerFlashPulse(state6, sound, (pts) => (score += pts));
assert.equal(pulsed, true, "Flash pulse should trigger");
assert.ok(state6.wisps[0].stunTimer > 0, "Flash pulse should stun nearby wisp");

console.log("ALL 6 LEVELS & GAMEPLAY VERIFICATION PASSED (score=" + score + ")");
