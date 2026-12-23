(function (root) {
  const SH = (root.ShadowHouse = root.ShadowHouse || {});

  class HudController {
    constructor(doc) {
      this.doc = doc;
      this.el = {
        valLevel: doc.getElementById("val-level"),
        valLights: doc.getElementById("val-lights"),
        barLights: doc.getElementById("bar-lights"),
        hudLights: doc.getElementById("hud-lights"),
        valClues: doc.getElementById("val-clues"),
        valHearts: doc.getElementById("val-hearts"),
        hudHearts: doc.getElementById("hud-hearts"),
        valTimer: doc.getElementById("val-timer"),
        hudTimer: doc.getElementById("hud-timer"),
        valScore: doc.getElementById("val-score"),
        hintBanner: doc.getElementById("hint-banner"),
        btnMute: doc.getElementById("btn-mute"),
        btnRestart: doc.getElementById("btn-restart"),
        btnLevels: doc.getElementById("btn-levels"),
        overlay: doc.getElementById("overlay-screen"),
        overlayTag: doc.getElementById("overlay-tag"),
        overlayTitle: doc.getElementById("overlay-title"),
        overlayDesc: doc.getElementById("overlay-desc"),
        overlayTips: doc.getElementById("overlay-tips"),
        levelGrid: doc.getElementById("level-select-grid"),
        btnPrimary: doc.getElementById("btn-overlay-primary"),
        btnSecondary: doc.getElementById("btn-overlay-secondary")
      };
    }

    updateHud(state, score, totalLevels) {
      const totalLamps = state.lamps.length;
      const activeLamps = state.lamps.filter((l) => l.active).length;
      const avgCharge =
        totalLamps > 0
          ? state.lamps.reduce((sum, l) => sum + l.charge, 0) / totalLamps
          : 0;
      const foundClues = state.clues.filter((c) => c.collected).length;
      const timeSec = Math.max(0, Math.ceil(state.timeLeft));

      this.el.valLevel.textContent = `${state.level.id} / ${totalLevels}: ${state.level.name}`;
      this.el.valLights.textContent = `${activeLamps} / ${totalLamps}`;
      this.el.barLights.style.width = `${Math.round(avgCharge)}%`;
      this.el.barLights.style.background =
        activeLamps === 0
          ? "#ef4444"
          : avgCharge < 35
          ? "linear-gradient(90deg, #ef4444, #f59e0b)"
          : "linear-gradient(90deg, #f59e0b, #ffd875)";

      this.el.hudLights.classList.toggle("warn", activeLamps <= 1);
      this.el.valClues.textContent = `${foundClues} / ${state.clues.length}`;
      this.el.valHearts.textContent = String(state.player.hearts);
      this.el.hudHearts.classList.toggle("warn", state.player.hearts <= 1);
      this.el.valTimer.textContent = `${timeSec}s`;
      this.el.hudTimer.classList.toggle("warn", timeSec <= 15);
      this.el.valScore.textContent = String(score);

      if (state.doorUnlocked) {
        this.el.hintBanner.textContent =
          "All clues found! Walk into the green EXIT door to clear this room!";
      } else {
        this.el.hintBanner.textContent = state.level.hint;
      }
    }

    setMuteLabel(muted) {
      this.el.btnMute.textContent = muted ? "Sound: Off" : "Sound: On";
    }

    hideOverlay() {
      this.el.overlay.classList.add("hidden");
    }

    showOverlay({
      tag,
      title,
      desc,
      showTips = false,
      showLevels = false,
      levels = [],
      onSelectLevel = null,
      primaryLabel = "Continue",
      onPrimary = null,
      secondaryLabel = null,
      onSecondary = null
    }) {
      this.el.overlayTag.textContent = tag;
      this.el.overlayTitle.textContent = title;
      this.el.overlayDesc.textContent = desc;
      this.el.overlayTips.classList.toggle("hidden", !showTips);
      this.el.levelGrid.classList.toggle("hidden", !showLevels);

      if (showLevels) {
        this.el.levelGrid.innerHTML = "";
        levels.forEach((lvl, idx) => {
          const btn = this.doc.createElement("button");
          btn.type = "button";
          btn.className = "level-btn";
          btn.innerHTML = `<strong>Room ${lvl.id}: ${lvl.name}</strong><small>${lvl.timeLimit}s &bull; ${lvl.clues.length} clues &bull; ${lvl.lamps.length} lamps</small>`;
          btn.addEventListener("click", () => {
            if (onSelectLevel) onSelectLevel(idx);
          });
          this.el.levelGrid.appendChild(btn);
        });
      }

      this.el.btnPrimary.textContent = primaryLabel;
      this.el.btnPrimary.onclick = onPrimary;

      if (secondaryLabel && onSecondary) {
        this.el.btnSecondary.textContent = secondaryLabel;
        this.el.btnSecondary.classList.remove("hidden");
        this.el.btnSecondary.onclick = onSecondary;
      } else {
        this.el.btnSecondary.classList.add("hidden");
        this.el.btnSecondary.onclick = null;
      }

      this.el.overlay.classList.remove("hidden");
    }
  }

  SH.HudController = HudController;
})(typeof globalThis !== "undefined" ? globalThis : window);
