(function (root) {
  const SH = (root.ShadowHouse = root.ShadowHouse || {});

  class ShadowHouseGame {
    constructor() {
      this.canvas = document.getElementById("game-canvas");
      this.renderer = new SH.Renderer(this.canvas);
      this.hud = new SH.HudController(document);
      this.sound = new SH.SoundManager();

      this.levels = SH.LEVELS;
      this.levelIndex = 0;
      this.score = 0;
      this.levelStartScore = 0;
      this.mode = "menu";
      this.state = SH.Entities.createLevelState(this.levels[0]);

      this.input = {
        up: false,
        down: false,
        left: false,
        right: false
      };

      this.lastTime = 0;
      this.bindEvents();
      this.hud.updateHud(this.state, this.score, this.levels.length);
      this.renderer.render(this.state);
      this.showStartMenu();

      requestAnimationFrame((ts) => this.loop(ts));
    }

    bindEvents() {
      window.addEventListener("keydown", (e) => this.onKeyDown(e));
      window.addEventListener("keyup", (e) => this.onKeyUp(e));

      this.canvas.addEventListener("pointerdown", (e) => this.onCanvasPointer(e));

      this.hud.el.btnRestart.addEventListener("click", () => this.restartLevel());
      const pulseBtn = document.getElementById("btn-pulse");
      if (pulseBtn) {
        pulseBtn.addEventListener("click", () => {
          if (this.mode === "playing") {
            this.sound.ensureContext();
            SH.Entities.triggerFlashPulse(this.state, this.sound, (pts) => this.addScore(pts));
          }
        });
      }
      this.hud.el.btnMute.addEventListener("click", () => {
        const muted = this.sound.toggleMute();
        this.hud.setMuteLabel(muted);
      });
      this.hud.el.btnLevels.addEventListener("click", () => this.showLevelSelect());
    }

    onKeyDown(e) {
      const k = e.key.toLowerCase();
      if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(k)) {
        e.preventDefault();
      }
      if (k === "w" || k === "arrowup") this.input.up = true;
      if (k === "s" || k === "arrowdown") this.input.down = true;
      if (k === "a" || k === "arrowleft") this.input.left = true;
      if (k === "d" || k === "arrowright") this.input.right = true;

      if (this.mode === "playing") {
        if (k === " " || k === "e") {
          SH.Entities.triggerFlashPulse(this.state, this.sound, (pts) => this.addScore(pts));
        } else if (k === "r") {
          this.restartLevel();
        }
      } else if (k === "enter" && this.hud.el.btnPrimary && this.hud.el.btnPrimary.onclick) {
        this.hud.el.btnPrimary.onclick();
      }
    }

    onKeyUp(e) {
      const k = e.key.toLowerCase();
      if (k === "w" || k === "arrowup") this.input.up = false;
      if (k === "s" || k === "arrowdown") this.input.down = false;
      if (k === "a" || k === "arrowleft") this.input.left = false;
      if (k === "d" || k === "arrowright") this.input.right = false;
    }

    onCanvasPointer(e) {
      if (this.mode !== "playing") return;
      this.sound.ensureContext();
      const rect = this.canvas.getBoundingClientRect();
      const scaleX = this.canvas.width / rect.width;
      const scaleY = this.canvas.height / rect.height;
      const x = (e.clientX - rect.left) * scaleX;
      const y = (e.clientY - rect.top) * scaleY;
      this.state.player.moveTarget = { x, y };
    }

    addScore(points) {
      this.score += points;
    }

    loadLevel(idx, keepScore = false) {
      this.levelIndex = Math.max(0, Math.min(this.levels.length - 1, idx));
      if (!keepScore) {
        this.score = 0;
      }
      this.levelStartScore = this.score;
      this.state = SH.Entities.createLevelState(this.levels[this.levelIndex]);
      this.mode = "playing";
      this.hud.hideOverlay();
      this.hud.updateHud(this.state, this.score, this.levels.length);
    }

    restartLevel() {
      this.sound.ensureContext();
      this.score = this.levelStartScore;
      this.loadLevel(this.levelIndex, true);
    }

    showStartMenu() {
      this.mode = "menu";
      this.hud.showOverlay({
        tag: "G0229 • HORROR • EASY",
        title: "Shadow House",
        desc: "Keep the lights active while exploring 6 haunted rooms. Grab every clue and reach the exit door!",
        showTips: true,
        showLevels: false,
        primaryLabel: "Start Room 1",
        onPrimary: () => {
          this.sound.ensureContext();
          this.loadLevel(0, false);
        },
        secondaryLabel: "Choose Room",
        onSecondary: () => this.showLevelSelect()
      });
    }

    showLevelSelect() {
      this.mode = "paused";
      this.hud.showOverlay({
        tag: "ROOM SELECT • 6 LEVELS",
        title: "Choose a Room",
        desc: "Pick any room to play or practice keeping the lights on.",
        showTips: false,
        showLevels: true,
        levels: this.levels,
        onSelectLevel: (idx) => {
          this.sound.ensureContext();
          this.loadLevel(idx, false);
        },
        primaryLabel: "Back to Current",
        onPrimary: () => {
          this.mode = "playing";
          this.hud.hideOverlay();
        }
      });
    }

    handleWin() {
      const activeLamps = this.state.lamps.filter((l) => l.active).length;
      const timeBonus = Math.ceil(this.state.timeLeft) * 5;
      const lampBonus = activeLamps * 40;
      this.addScore(timeBonus + lampBonus);
      this.hud.updateHud(this.state, this.score, this.levels.length);
      this.sound.playWin();

      const isFinal = this.levelIndex === this.levels.length - 1;
      if (isFinal) {
        this.mode = "victory";
        this.hud.showOverlay({
          tag: "ALL 6 ROOMS CLEARED",
          title: "You Escaped Shadow House!",
          desc: `Great job! You kept the lights glowing and solved every room. Final Score: ${this.score}`,
          showTips: false,
          primaryLabel: "Play Again",
          onPrimary: () => this.loadLevel(0, false),
          secondaryLabel: "Choose Room",
          onSecondary: () => this.showLevelSelect()
        });
        return;
      }

      this.mode = "won";
      const nextNum = this.levelIndex + 2;
      this.hud.showOverlay({
        tag: `ROOM ${this.state.level.id} CLEARED`,
        title: `${this.state.level.name} Safe!`,
        desc: `Time bonus: +${timeBonus} • Active lights bonus: +${lampBonus} • Total Score: ${this.score}`,
        showTips: false,
        primaryLabel: `Next: Room ${nextNum}`,
        onPrimary: () => this.loadLevel(this.levelIndex + 1, true),
        secondaryLabel: "Replay Room",
        onSecondary: () => this.restartLevel()
      });
    }

    handleLose(reason) {
      this.mode = "lost";
      this.sound.playLose();
      this.hud.showOverlay({
        tag: `ROOM ${this.state.level.id} FAILED`,
        title: "Darkness Won!",
        desc: `${reason} Score: ${this.score}`,
        showTips: false,
        primaryLabel: "Restart Room",
        onPrimary: () => this.restartLevel(),
        secondaryLabel: "Choose Room",
        onSecondary: () => this.showLevelSelect()
      });
    }

    update(dt) {
      const state = this.state;
      state.elapsed += dt;
      state.timeLeft = Math.max(0, state.timeLeft - dt);

      SH.Entities.updateShiftingWalls(state);
      SH.Entities.updatePlayer(state, this.input, dt, this.sound, (pts) => this.addScore(pts));
      SH.Entities.updateLampsAndBreakers(state, dt, this.sound, (pts) => this.addScore(pts));
      SH.Entities.updateEnemies(state, dt, this.sound);
      SH.Entities.updateEffects(state, dt);

      this.hud.updateHud(state, this.score, this.levels.length);

      // Win check
      const p = state.player;
      if (state.doorUnlocked && SH.Collision.circleIntersectsRect(p.x, p.y, p.r, state.level.door)) {
        this.handleWin();
        return;
      }

      // Lose checks
      if (state.darknessMeter >= 100) {
        this.handleLose("All the room lights went out for too long.");
      } else if (state.timeLeft <= 0) {
        this.handleLose("The countdown timer reached zero.");
      } else if (p.hearts <= 0) {
        this.handleLose("You ran out of hearts from shadow ghosts.");
      }
    }

    loop(ts) {
      if (!this.lastTime) this.lastTime = ts;
      const dt = Math.min(0.05, (ts - this.lastTime) / 1000);
      this.lastTime = ts;

      if (this.mode === "playing") {
        this.update(dt);
      }

      this.renderer.render(this.state);
      requestAnimationFrame((nextTs) => this.loop(nextTs));
    }
  }

  SH.ShadowHouseGame = ShadowHouseGame;

  if (typeof window !== "undefined" && typeof document !== "undefined") {
    window.addEventListener("DOMContentLoaded", () => {
      root.shadowHouseGame = new ShadowHouseGame();
    });
  }
})(typeof globalThis !== "undefined" ? globalThis : window);
