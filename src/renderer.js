(function (root) {
  const SH = (root.ShadowHouse = root.ShadowHouse || {});

  class Renderer {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.lightCanvas =
        typeof document !== "undefined" ? document.createElement("canvas") : null;
      if (this.lightCanvas) {
        this.lightCanvas.width = SH.CONSTANTS.CANVAS_WIDTH;
        this.lightCanvas.height = SH.CONSTANTS.CANVAS_HEIGHT;
        this.lightCtx = this.lightCanvas.getContext("2d");
      }
    }

    drawFloorAndDrafts(ctx, state) {
      const C = SH.CONSTANTS;
      ctx.fillStyle = C.COLORS.floorBase;
      ctx.fillRect(0, 0, C.CANVAS_WIDTH, C.CANVAS_HEIGHT);

      // Wood plank pattern
      ctx.fillStyle = C.COLORS.floorPlank;
      const plankH = 28;
      for (let y = C.WALL_THICKNESS; y < C.CANVAS_HEIGHT - C.WALL_THICKNESS; y += plankH) {
        if (Math.floor(y / plankH) % 2 === 0) {
          ctx.fillRect(C.WALL_THICKNESS, y, C.CANVAS_WIDTH - C.WALL_THICKNESS * 2, plankH - 2);
        }
      }

      ctx.strokeStyle = C.COLORS.floorLine;
      ctx.lineWidth = 1;
      for (let y = C.WALL_THICKNESS; y < C.CANVAS_HEIGHT - C.WALL_THICKNESS; y += plankH) {
        ctx.beginPath();
        ctx.moveTo(C.WALL_THICKNESS, y);
        ctx.lineTo(C.CANVAS_WIDTH - C.WALL_THICKNESS, y);
        ctx.stroke();
      }

      // Cold draft zones
      (state.level.drafts || []).forEach((d) => {
        ctx.save();
        ctx.fillStyle = C.COLORS.draftColor;
        ctx.fillRect(d.x, d.y, d.w, d.h);
        ctx.strokeStyle = "rgba(147, 197, 253, 0.45)";
        ctx.setLineDash([6, 6]);
        ctx.lineWidth = 1.5;
        ctx.strokeRect(d.x, d.y, d.w, d.h);
        ctx.fillStyle = "rgba(191, 219, 254, 0.7)";
        ctx.font = "bold 12px Segoe UI, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("COLD DRAFT", d.x + d.w / 2, d.y + 18);
        ctx.restore();
      });
    }

    drawWalls(ctx, state) {
      const C = SH.CONSTANTS;
      const T = C.WALL_THICKNESS;

      // Outer border walls
      ctx.fillStyle = C.COLORS.wallFill;
      ctx.fillRect(0, 0, C.CANVAS_WIDTH, T);
      ctx.fillRect(0, C.CANVAS_HEIGHT - T, C.CANVAS_WIDTH, T);
      ctx.fillRect(0, 0, T, C.CANVAS_HEIGHT);
      ctx.fillRect(C.CANVAS_WIDTH - T, 0, T, C.CANVAS_HEIGHT);

      // Static inner walls
      state.level.walls.forEach((w) => {
        ctx.fillStyle = C.COLORS.wallFill;
        ctx.fillRect(w.x, w.y, w.w, w.h);
        ctx.fillStyle = C.COLORS.wallTop;
        ctx.fillRect(w.x + 2, w.y + 2, Math.max(0, w.w - 4), Math.min(6, w.h - 2));
        ctx.strokeStyle = C.COLORS.wallBorder;
        ctx.lineWidth = 2;
        ctx.strokeRect(w.x, w.y, w.w, w.h);
      });

      // Shifting walls with track rails & warning telegraph
      state.shiftingWalls.forEach((sw) => {
        ctx.save();
        ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
        ctx.setLineDash([4, 5]);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(sw.x1 + sw.w / 2, sw.y1 + sw.h / 2);
        ctx.lineTo(sw.x2 + sw.w / 2, sw.y2 + sw.h / 2);
        ctx.stroke();
        ctx.restore();

        const blink = sw.warning && Math.floor(state.elapsed * 12) % 2 === 0;
        ctx.fillStyle = blink ? C.COLORS.shiftWallWarn : C.COLORS.shiftWallFill;
        ctx.fillRect(sw.x, sw.y, sw.w, sw.h);
        ctx.strokeStyle = sw.warning ? "#fde047" : "#6d5590";
        ctx.lineWidth = sw.warning ? 2.5 : 2;
        ctx.strokeRect(sw.x, sw.y, sw.w, sw.h);
      });
    }

    drawDoor(ctx, state) {
      const C = SH.CONSTANTS;
      const d = state.level.door;
      ctx.save();
      ctx.fillStyle = state.doorUnlocked ? C.COLORS.doorOpen : C.COLORS.doorLocked;
      ctx.fillRect(d.x, d.y, d.w, d.h);
      ctx.strokeStyle = state.doorUnlocked ? "#dcfce7" : "#9ca3af";
      ctx.lineWidth = 2.5;
      ctx.strokeRect(d.x, d.y, d.w, d.h);

      ctx.fillStyle = state.doorUnlocked ? "#052e16" : "#1f2937";
      ctx.font = "bold 11px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(state.doorUnlocked ? "EXIT" : "LOCK", d.x + d.w / 2, d.y + d.h / 2 + 4);
      ctx.restore();
    }

    drawLampsBreakersClues(ctx, state) {
      const C = SH.CONSTANTS;

      // Lamps
      state.lamps.forEach((lamp) => {
        ctx.save();
        if (lamp.active) {
          const glowR = 32 + Math.sin(lamp.flickerPhase) * 3;
          const grad = ctx.createRadialGradient(lamp.x, lamp.y, 4, lamp.x, lamp.y, glowR);
          grad.addColorStop(0, "rgba(253, 230, 138, 0.55)");
          grad.addColorStop(1, "rgba(251, 191, 36, 0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(lamp.x, lamp.y, glowR, 0, Math.PI * 2);
          ctx.fill();
        }

        // Charge arc ring
        ctx.strokeStyle = "#1e293b";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(lamp.x, lamp.y, lamp.r + 5, 0, Math.PI * 2);
        ctx.stroke();

        if (lamp.charge > 0) {
          ctx.strokeStyle = lamp.charge < 30 ? "#f87171" : C.COLORS.lampOn;
          ctx.beginPath();
          ctx.arc(
            lamp.x,
            lamp.y,
            lamp.r + 5,
            -Math.PI / 2,
            -Math.PI / 2 + (Math.PI * 2 * lamp.charge) / 100
          );
          ctx.stroke();
        }

        ctx.fillStyle = lamp.active ? C.COLORS.lampOn : C.COLORS.lampOff;
        ctx.beginPath();
        ctx.arc(lamp.x, lamp.y, lamp.r - 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#0f172a";
        ctx.lineWidth = 2;
        ctx.stroke();

        if (!lamp.active || lamp.charge < 35) {
          ctx.fillStyle = "#fef08a";
          ctx.font = "bold 10px Segoe UI, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(lamp.active ? "LOW" : "OFF", lamp.x, lamp.y - lamp.r - 9);
        }
        ctx.restore();
      });

      // Breaker boxes
      state.breakers.forEach((brk) => {
        ctx.save();
        const ready = brk.cooldown <= 0;
        ctx.fillStyle = ready ? C.COLORS.breakerFill : "#475569";
        ctx.fillRect(brk.x - 13, brk.y - 13, 26, 26);
        ctx.strokeStyle = ready ? "#ffedd5" : "#94a3b8";
        ctx.lineWidth = 2;
        ctx.strokeRect(brk.x - 13, brk.y - 13, 26, 26);

        ctx.fillStyle = "#0f172a";
        ctx.font = "bold 12px Segoe UI, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(ready ? "⚡" : Math.ceil(brk.cooldown) + "s", brk.x, brk.y + 4);
        ctx.restore();
      });

      // Clues
      state.clues.forEach((clue) => {
        if (clue.collected) return;
        const bob = Math.sin(state.elapsed * 4 + clue.bobPhase) * 3;
        ctx.save();
        ctx.fillStyle = "rgba(56, 189, 248, 0.25)";
        ctx.beginPath();
        ctx.arc(clue.x, clue.y + bob, clue.r + 7, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = C.COLORS.clueFill;
        ctx.fillRect(clue.x - 9, clue.y - 11 + bob, 18, 22);
        ctx.strokeStyle = C.COLORS.clueGlow;
        ctx.lineWidth = 2;
        ctx.strokeRect(clue.x - 9, clue.y - 11 + bob, 18, 22);

        ctx.fillStyle = "#082f49";
        ctx.fillRect(clue.x - 5, clue.y - 5 + bob, 10, 2);
        ctx.fillRect(clue.x - 5, clue.y + bob, 10, 2);
        ctx.fillRect(clue.x - 5, clue.y + 5 + bob, 7, 2);

        if (SH.Collision.distance(state.player.x, state.player.y, clue.x, clue.y) < 135) {
          ctx.fillStyle = "#bae6fd";
          ctx.font = "bold 11px Segoe UI, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(clue.label, clue.x, clue.y - 17 + bob);
        }
        ctx.restore();
      });
    }

    drawPlayer(ctx, state) {
      const C = SH.CONSTANTS;
      const p = state.player;
      if (p.invulnTimer > 0 && Math.floor(p.invulnTimer * 12) % 2 === 0) {
        return;
      }

      ctx.save();

      // Flash pulse shockwave
      if (p.pulseAnim > 0) {
        const progress = 1 - p.pulseAnim / 0.45;
        const rad = C.FLASH_PULSE_RADIUS * progress;
        ctx.strokeStyle = `rgba(253, 224, 71, ${(1 - progress) * 0.85})`;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Click/tap move target indicator
      if (p.moveTarget) {
        ctx.strokeStyle = "rgba(125, 211, 252, 0.55)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(p.moveTarget.x, p.moveTarget.y, 7, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Soft flashlight cone in facing direction
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      const coneGrad = ctx.createRadialGradient(8, 0, 4, 48, 0, 110);
      coneGrad.addColorStop(0, "rgba(254, 240, 138, 0.34)");
      coneGrad.addColorStop(1, "rgba(254, 240, 138, 0)");
      ctx.fillStyle = coneGrad;
      ctx.beginPath();
      ctx.moveTo(6, 0);
      ctx.arc(6, 0, 115, -0.45, 0.45);
      ctx.closePath();
      ctx.fill();

      const bob = Math.sin(p.walkBob) * 1.4;
      // Coat shoulders
      ctx.fillStyle = C.COLORS.playerCoat;
      ctx.beginPath();
      ctx.arc(0, bob, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 2;
      ctx.stroke();

      // Head / cap
      ctx.fillStyle = C.COLORS.playerBody;
      ctx.beginPath();
      ctx.arc(2, bob, p.r * 0.62, 0, Math.PI * 2);
      ctx.fill();

      // Flashlight in hand
      ctx.fillStyle = "#facc15";
      ctx.fillRect(p.r - 3, 4 + bob, 9, 5);
      ctx.restore();

      // Pulse cooldown arc under player if cooling down
      if (p.pulseCooldown > 0) {
        const ratio = 1 - p.pulseCooldown / C.FLASH_PULSE_COOLDOWN;
        ctx.strokeStyle = "rgba(253, 224, 71, 0.6)";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r + 6, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio);
        ctx.stroke();
      }

      ctx.restore();
    }

    drawEnemies(ctx, state) {
      const C = SH.CONSTANTS;

      // Shadow Wisps
      state.wisps.forEach((w) => {
        const stunned = w.stunTimer > 0;
        const bob = Math.sin(w.pulsePhase) * 2.5;
        ctx.save();
        ctx.fillStyle = stunned ? "rgba(196, 181, 253, 0.25)" : "rgba(139, 92, 246, 0.35)";
        ctx.beginPath();
        ctx.arc(w.x, w.y + bob, w.r + 7, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = stunned ? "#94a3b8" : C.COLORS.wispBody;
        ctx.beginPath();
        ctx.arc(w.x, w.y + bob, w.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#ddd6fe";
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Eyes
        ctx.fillStyle = stunned ? "#334155" : "#fef08a";
        ctx.beginPath();
        ctx.arc(w.x - 4, w.y - 2 + bob, 2.3, 0, Math.PI * 2);
        ctx.arc(w.x + 4, w.y - 2 + bob, 2.3, 0, Math.PI * 2);
        ctx.fill();

        if (stunned) {
          ctx.fillStyle = "#e2e8f0";
          ctx.font = "bold 10px Segoe UI, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText("STUN", w.x, w.y - w.r - 6);
        }
        ctx.restore();
      });

      // Shadow Stalker
      if (state.stalker) {
        const s = state.stalker;
        const stunned = s.stunTimer > 0;
        const bob = Math.sin(s.pulsePhase) * 2;
        ctx.save();
        ctx.fillStyle = stunned ? "rgba(148, 163, 184, 0.3)" : "rgba(239, 68, 68, 0.3)";
        ctx.beginPath();
        ctx.arc(s.x, s.y + bob, s.r + 9, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = stunned ? "#64748b" : "#1f1224";
        ctx.beginPath();
        ctx.arc(s.x, s.y + bob, s.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = stunned ? "#cbd5e1" : C.COLORS.stalkerBody;
        ctx.lineWidth = 2.5;
        ctx.stroke();

        ctx.fillStyle = stunned ? "#cbd5e1" : "#f87171";
        ctx.beginPath();
        ctx.arc(s.x - 5, s.y - 3 + bob, 3, 0, Math.PI * 2);
        ctx.arc(s.x + 5, s.y - 3 + bob, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    cutLightHole(lctx, x, y, radius, strength = 1) {
      const grad = lctx.createRadialGradient(x, y, radius * 0.15, x, y, radius);
      grad.addColorStop(0, `rgba(0, 0, 0, ${strength})`);
      grad.addColorStop(0.65, `rgba(0, 0, 0, ${strength * 0.6})`);
      grad.addColorStop(1, "rgba(0, 0, 0, 0)");
      lctx.fillStyle = grad;
      lctx.beginPath();
      lctx.arc(x, y, radius, 0, Math.PI * 2);
      lctx.fill();
    }

    drawLightingMask(ctx, state) {
      if (!this.lightCtx) return;
      const C = SH.CONSTANTS;
      const lctx = this.lightCtx;
      const p = state.player;

      lctx.save();
      lctx.globalCompositeOperation = "source-over";
      lctx.clearRect(0, 0, C.CANVAS_WIDTH, C.CANVAS_HEIGHT);

      const extraDark = (state.darknessMeter / 100) * 0.22;
      const alpha = Math.min(0.95, state.level.ambientDarkness + extraDark);
      lctx.fillStyle = `rgba(4, 5, 11, ${alpha})`;
      lctx.fillRect(0, 0, C.CANVAS_WIDTH, C.CANVAS_HEIGHT);

      lctx.globalCompositeOperation = "destination-out";

      // Player lantern glow
      this.cutLightHole(lctx, p.x, p.y, C.PLAYER_FLASHLIGHT_RADIUS, 0.96);

      // Active house lamps
      state.lamps.forEach((lamp) => {
        if (!lamp.active) return;
        const flicker = lamp.charge < 25 ? Math.sin(lamp.flickerPhase * 2) * 10 : 0;
        const r = Math.max(75, C.LAMP_LIGHT_RADIUS * (0.55 + 0.45 * (lamp.charge / 100)) + flicker);
        this.cutLightHole(lctx, lamp.x, lamp.y, r, 0.98);
      });

      // Clues have a subtle glint so exploration stays fair
      state.clues.forEach((clue) => {
        if (!clue.collected) {
          this.cutLightHole(lctx, clue.x, clue.y, 44, 0.55);
        }
      });

      // Open door glow
      if (state.doorUnlocked) {
        const d = state.level.door;
        this.cutLightHole(lctx, d.x + d.w / 2, d.y + d.h / 2, 95, 0.9);
      }

      lctx.restore();
      ctx.drawImage(this.lightCanvas, 0, 0);
    }

    drawEffectsAndAlerts(ctx, state) {
      const C = SH.CONSTANTS;

      state.particles.forEach((pt) => {
        ctx.save();
        ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      state.floatingTexts.forEach((ft) => {
        ctx.save();
        ctx.globalAlpha = Math.min(1, ft.life / (ft.maxLife * 0.5));
        ctx.fillStyle = ft.color;
        ctx.font = "bold 14px Segoe UI, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(ft.text, ft.x, ft.y);
        ctx.restore();
      });

      if (state.darknessMeter > 4) {
        ctx.save();
        const w = 310;
        const x = (C.CANVAS_WIDTH - w) / 2;
        ctx.fillStyle = "rgba(127, 29, 29, 0.85)";
        ctx.fillRect(x, 26, w, 34);
        ctx.strokeStyle = "#fca5a5";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x, 26, w, 34);
        ctx.fillStyle = "#fef2f2";
        ctx.font = "bold 13px Segoe UI, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("No lights on! Turn on a lamp fast!", C.CANVAS_WIDTH / 2, 43);

        ctx.fillStyle = "#450a0a";
        ctx.fillRect(x + 14, 50, w - 28, 5);
        ctx.fillStyle = "#f87171";
        ctx.fillRect(x + 14, 50, ((w - 28) * state.darknessMeter) / 100, 5);
        ctx.restore();
      }
    }

    render(state) {
      const ctx = this.ctx;
      this.drawFloorAndDrafts(ctx, state);
      this.drawWalls(ctx, state);
      this.drawDoor(ctx, state);
      this.drawLampsBreakersClues(ctx, state);
      this.drawEnemies(ctx, state);
      this.drawPlayer(ctx, state);
      this.drawLightingMask(ctx, state);
      this.drawEffectsAndAlerts(ctx, state);
    }
  }

  SH.Renderer = Renderer;
})(typeof globalThis !== "undefined" ? globalThis : window);
