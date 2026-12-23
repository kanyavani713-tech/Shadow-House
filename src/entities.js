(function (root) {
  const SH = (root.ShadowHouse = root.ShadowHouse || {});

  function createLevelState(levelDef) {
    const C = SH.CONSTANTS;
    return {
      level: levelDef,
      elapsed: 0,
      timeLeft: levelDef.timeLimit,
      darknessMeter: 0, // 0..100; hits 100 when all lamps stay off too long
      doorUnlocked: false,
      player: {
        x: levelDef.playerSpawn.x,
        y: levelDef.playerSpawn.y,
        r: C.PLAYER_RADIUS,
        vx: 0,
        vy: 0,
        angle: 0,
        hearts: C.PLAYER_MAX_HEARTS,
        invulnTimer: 0,
        pulseCooldown: 0,
        pulseAnim: 0,
        walkBob: 0,
        moveTarget: null
      },
      lamps: levelDef.lamps.map((l) => ({
        id: l.id,
        x: l.x,
        y: l.y,
        r: C.LAMP_RADIUS,
        charge: l.charge,
        drainRate: l.drainRate,
        active: l.charge > 0,
        flickerPhase: Math.random() * Math.PI * 2
      })),
      breakers: (levelDef.breakers || []).map((b) => ({
        x: b.x,
        y: b.y,
        r: C.BREAKER_RADIUS,
        links: b.links.slice(),
        cooldown: 0
      })),
      clues: levelDef.clues.map((c, idx) => ({
        id: idx,
        x: c.x,
        y: c.y,
        r: C.CLUE_RADIUS,
        label: c.label,
        collected: false,
        bobPhase: idx * 1.1
      })),
      shiftingWalls: (levelDef.shiftingWalls || []).map((sw) => ({
        ...sw,
        x: sw.x1,
        y: sw.y1,
        warning: false,
        moving: false
      })),
      wisps: (levelDef.wisps || []).map((w) => ({
        x: w.waypoints[0].x,
        y: w.waypoints[0].y,
        r: 14,
        speed: w.speed,
        waypoints: w.waypoints.map((p) => ({ ...p })),
        wpIndex: 1 % w.waypoints.length,
        stunTimer: 0,
        pulsePhase: Math.random() * Math.PI * 2
      })),
      stalker: levelDef.stalker
        ? {
            x: levelDef.stalker.x,
            y: levelDef.stalker.y,
            r: 17,
            speed: levelDef.stalker.speed,
            brightSpeed: levelDef.stalker.brightSpeed,
            stunTimer: 0,
            pulsePhase: 0
          }
        : null,
      particles: [],
      floatingTexts: []
    };
  }

  function addFloatingText(state, x, y, text, color = "#fde68a") {
    state.floatingTexts.push({
      x,
      y,
      text,
      color,
      life: 1.15,
      maxLife: 1.15
    });
  }

  function spawnBurst(state, x, y, color, count = 10) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 35 + Math.random() * 75;
      state.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        r: 2 + Math.random() * 2.5,
        color,
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8
      });
    }
  }

  function getActiveWalls(state) {
    return state.level.walls.concat(state.shiftingWalls);
  }

  function updatePlayer(state, input, dt, sound, onScore) {
    const C = SH.CONSTANTS;
    const Col = SH.Collision;
    const p = state.player;

    if (p.invulnTimer > 0) p.invulnTimer = Math.max(0, p.invulnTimer - dt);
    if (p.pulseCooldown > 0) p.pulseCooldown = Math.max(0, p.pulseCooldown - dt);
    if (p.pulseAnim > 0) p.pulseAnim = Math.max(0, p.pulseAnim - dt);

    let dx = 0;
    let dy = 0;
    if (input.left) dx -= 1;
    if (input.right) dx += 1;
    if (input.up) dy -= 1;
    if (input.down) dy += 1;

    if (dx !== 0 || dy !== 0) {
      p.moveTarget = null;
      const len = Math.hypot(dx, dy);
      dx /= len;
      dy /= len;
    } else if (p.moveTarget) {
      const tx = p.moveTarget.x - p.x;
      const ty = p.moveTarget.y - p.y;
      const dist = Math.hypot(tx, ty);
      if (dist > 8) {
        dx = tx / dist;
        dy = ty / dist;
      } else {
        p.moveTarget = null;
      }
    }

    let speed = C.PLAYER_SPEED;
    const inDraft = (state.level.drafts || []).some((d) => Col.pointInRect(p.x, p.y, d));
    if (inDraft) {
      speed *= 0.82;
    }

    p.vx = dx * speed;
    p.vy = dy * speed;
    p.x += p.vx * dt;
    p.y += p.vy * dt;

    if (dx !== 0 || dy !== 0) {
      p.angle = Math.atan2(dy, dx);
      p.walkBob += dt * 12;
    }

    Col.resolveCircleWalls(
      p,
      getActiveWalls(state),
      C.CANVAS_WIDTH,
      C.CANVAS_HEIGHT,
      C.WALL_THICKNESS
    );

    // Collect clues
    state.clues.forEach((clue) => {
      if (!clue.collected && Col.distance(p.x, p.y, clue.x, clue.y) <= p.r + clue.r + 6) {
        clue.collected = true;
        sound.playClue();
        spawnBurst(state, clue.x, clue.y, C.COLORS.clueGlow, 14);
        addFloatingText(state, clue.x, clue.y - 12, "+1 Clue: " + clue.label, "#7dd3fc");
        onScore(150);
      }
    });

    // Check door unlock
    if (!state.doorUnlocked && state.clues.every((c) => c.collected)) {
      state.doorUnlocked = true;
      sound.playDoorOpen();
      const d = state.level.door;
      spawnBurst(state, d.x + d.w / 2, d.y + d.h / 2, C.COLORS.doorOpen, 18);
      addFloatingText(state, d.x + d.w / 2, d.y - 10, "Door Open!", "#4ade80");
    }
  }

  function updateLampsAndBreakers(state, dt, sound, onScore) {
    const C = SH.CONSTANTS;
    const Col = SH.Collision;
    const p = state.player;
    const drafts = state.level.drafts || [];

    state.lamps.forEach((lamp) => {
      lamp.flickerPhase += dt * 7;
      const inDraft = drafts.some((d) => Col.pointInRect(lamp.x, lamp.y, d));
      const rate = lamp.drainRate * (inDraft ? 1.55 : 1);

      if (lamp.charge > 0) {
        lamp.charge = Math.max(0, lamp.charge - rate * dt);
        if (lamp.charge === 0 && lamp.active) {
          lamp.active = false;
          sound.playLampOff();
          addFloatingText(state, lamp.x, lamp.y - 14, "Lamp Out!", "#fca5a5");
        }
      }

      // Walk near any lamp below 82% to relight/top it up smoothly
      const dist = Col.distance(p.x, p.y, lamp.x, lamp.y);
      if (dist <= C.LAMP_RELIGHT_DIST && lamp.charge < 85) {
        const wasOff = !lamp.active;
        lamp.charge = 100;
        lamp.active = true;
        sound.playLampOn();
        spawnBurst(state, lamp.x, lamp.y, C.COLORS.lampGlow, 10);
        addFloatingText(
          state,
          lamp.x,
          lamp.y - 14,
          wasOff ? "Light On! +50" : "Refilled! +20",
          "#fde68a"
        );
        onScore(wasOff ? 50 : 20);
      }
    });

    // Breaker boxes recharge linked lamps
    state.breakers.forEach((brk) => {
      if (brk.cooldown > 0) {
        brk.cooldown = Math.max(0, brk.cooldown - dt);
        return;
      }
      if (Col.distance(p.x, p.y, brk.x, brk.y) <= p.r + brk.r + 6) {
        brk.cooldown = 9.0;
        sound.playBreaker();
        spawnBurst(state, brk.x, brk.y, "#fdba74", 14);
        addFloatingText(state, brk.x, brk.y - 16, "Breaker Boost!", "#fdba74");
        state.lamps.forEach((lamp) => {
          if (brk.links.includes(lamp.id)) {
            lamp.charge = 100;
            lamp.active = true;
            spawnBurst(state, lamp.x, lamp.y, C.COLORS.lampGlow, 8);
          }
        });
        onScore(75);
      }
    });

    // Update house darkness meter when 0 lights are active
    const activeCount = state.lamps.filter((l) => l.active).length;
    if (activeCount === 0) {
      state.darknessMeter = Math.min(100, state.darknessMeter + state.level.darknessRate * dt);
    } else {
      state.darknessMeter = Math.max(0, state.darknessMeter - 42 * dt);
    }
  }

  function updateShiftingWalls(state) {
    const C = SH.CONSTANTS;
    const Col = SH.Collision;
    const warnTime = C.SHIFT_WARN_TIME;

    state.shiftingWalls.forEach((sw) => {
      const half = sw.period / 2;
      const moveDur = Math.min(1.2, half * 0.42);
      const holdDur = half - moveDur;
      const localT = (state.elapsed + sw.phase) % sw.period;

      let progress = 0;
      sw.warning = false;
      sw.moving = false;

      if (localT < holdDur) {
        progress = 0;
        if (localT >= holdDur - warnTime) sw.warning = true;
      } else if (localT < half) {
        const u = (localT - holdDur) / moveDur;
        progress = u * u * (3 - 2 * u);
        sw.moving = true;
      } else if (localT < half + holdDur) {
        progress = 1;
        if (localT >= half + holdDur - warnTime) sw.warning = true;
      } else {
        const u = (localT - (half + holdDur)) / moveDur;
        progress = 1 - u * u * (3 - 2 * u);
        sw.moving = true;
      }

      sw.x = sw.x1 + (sw.x2 - sw.x1) * progress;
      sw.y = sw.y1 + (sw.y2 - sw.y1) * progress;
    });

    if (state.shiftingWalls.length > 0) {
      Col.resolveCircleWalls(
        state.player,
        getActiveWalls(state),
        C.CANVAS_WIDTH,
        C.CANVAS_HEIGHT,
        C.WALL_THICKNESS
      );
    }
  }

  function triggerFlashPulse(state, sound, onScore) {
    const C = SH.CONSTANTS;
    const Col = SH.Collision;
    const p = state.player;
    if (p.pulseCooldown > 0) return false;

    p.pulseCooldown = C.FLASH_PULSE_COOLDOWN;
    p.pulseAnim = 0.45;
    sound.playPulse();
    spawnBurst(state, p.x, p.y, "#fde68a", 16);

    let hitCount = 0;
    state.wisps.forEach((w) => {
      if (Col.distance(p.x, p.y, w.x, w.y) <= C.FLASH_PULSE_RADIUS) {
        w.stunTimer = C.FLASH_PULSE_STUN;
        hitCount += 1;
        spawnBurst(state, w.x, w.y, "#c4b5fd", 10);
      }
    });

    if (state.stalker && Col.distance(p.x, p.y, state.stalker.x, state.stalker.y) <= C.FLASH_PULSE_RADIUS) {
      state.stalker.stunTimer = C.FLASH_PULSE_STUN;
      hitCount += 1;
      spawnBurst(state, state.stalker.x, state.stalker.y, "#fca5a5", 12);
    }

    // Pulse also gives a brief warm boost to lamps in range
    state.lamps.forEach((lamp) => {
      if (Col.distance(p.x, p.y, lamp.x, lamp.y) <= C.FLASH_PULSE_RADIUS && lamp.active) {
        lamp.charge = Math.min(100, lamp.charge + 18);
      }
    });

    if (hitCount > 0) {
      addFloatingText(state, p.x, p.y - 18, "Ghost Stunned! +30", "#c4b5fd");
      onScore(30 * hitCount);
    } else {
      addFloatingText(state, p.x, p.y - 18, "Flash Pulse!", "#fde68a");
    }

    return true;
  }

  function damagePlayer(state, sourceX, sourceY, sound) {
    const C = SH.CONSTANTS;
    const p = state.player;
    if (p.invulnTimer > 0) return;

    p.hearts = Math.max(0, p.hearts - 1);
    p.invulnTimer = C.PLAYER_INVULN_TIME;
    sound.playHurt();
    spawnBurst(state, p.x, p.y, "#f87171", 14);
    addFloatingText(state, p.x, p.y - 16, "-1 Heart!", "#f87171");

    const dx = p.x - sourceX;
    const dy = p.y - sourceY;
    const len = Math.hypot(dx, dy) || 1;
    p.x += (dx / len) * 24;
    p.y += (dy / len) * 24;
  }

  function updateEnemies(state, dt, sound) {
    const C = SH.CONSTANTS;
    const Col = SH.Collision;
    const p = state.player;

    state.wisps.forEach((w) => {
      w.pulsePhase += dt * 5;
      if (w.stunTimer > 0) {
        w.stunTimer = Math.max(0, w.stunTimer - dt);
        return;
      }

      const target = w.waypoints[w.wpIndex];
      const dx = target.x - w.x;
      const dy = target.y - w.y;
      const dist = Math.hypot(dx, dy);

      if (dist < 4) {
        w.wpIndex = (w.wpIndex + 1) % w.waypoints.length;
      } else {
        w.x += (dx / dist) * w.speed * dt;
        w.y += (dy / dist) * w.speed * dt;
      }

      // Dim nearby lamps slightly when passing close
      state.lamps.forEach((lamp) => {
        if (lamp.active && Col.distance(w.x, w.y, lamp.x, lamp.y) < 42) {
          lamp.charge = Math.max(0, lamp.charge - 18 * dt);
        }
      });

      if (Col.distance(p.x, p.y, w.x, w.y) <= p.r + w.r - 2) {
        damagePlayer(state, w.x, w.y, sound);
      }
    });

    if (state.stalker) {
      const s = state.stalker;
      s.pulsePhase += dt * 4;
      if (s.stunTimer > 0) {
        s.stunTimer = Math.max(0, s.stunTimer - dt);
      } else {
        const activeCount = state.lamps.filter((l) => l.active).length;
        const bright = activeCount >= Math.ceil(state.lamps.length * 0.5);
        const spd = bright ? s.brightSpeed : s.speed;
        const dx = p.x - s.x;
        const dy = p.y - s.y;
        const dist = Math.hypot(dx, dy) || 1;
        s.x += (dx / dist) * spd * dt;
        s.y += (dy / dist) * spd * dt;

        Col.resolveCircleWalls(
          s,
          getActiveWalls(state),
          C.CANVAS_WIDTH,
          C.CANVAS_HEIGHT,
          C.WALL_THICKNESS
        );
      }

      if (s.stunTimer <= 0 && Col.distance(p.x, p.y, s.x, s.y) <= p.r + s.r - 2) {
        damagePlayer(state, s.x, s.y, sound);
      }
    }
  }

  function updateEffects(state, dt) {
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const pt = state.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vx *= 0.94;
      pt.vy *= 0.94;
      pt.life -= dt;
      if (pt.life <= 0) state.particles.splice(i, 1);
    }

    for (let i = state.floatingTexts.length - 1; i >= 0; i--) {
      const ft = state.floatingTexts[i];
      ft.y -= 26 * dt;
      ft.life -= dt;
      if (ft.life <= 0) state.floatingTexts.splice(i, 1);
    }
  }

  SH.Entities = {
    createLevelState,
    addFloatingText,
    spawnBurst,
    getActiveWalls,
    updatePlayer,
    updateLampsAndBreakers,
    updateShiftingWalls,
    triggerFlashPulse,
    updateEnemies,
    updateEffects
  };
})(typeof globalThis !== "undefined" ? globalThis : window);
