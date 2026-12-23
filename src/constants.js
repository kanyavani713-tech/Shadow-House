(function (root) {
  const SH = (root.ShadowHouse = root.ShadowHouse || {});

  SH.CONSTANTS = {
    CANVAS_WIDTH: 900,
    CANVAS_HEIGHT: 540,
    WALL_THICKNESS: 18,
    PLAYER_RADIUS: 14,
    PLAYER_SPEED: 225,
    PLAYER_MAX_HEARTS: 3,
    PLAYER_INVULN_TIME: 1.5,
    PLAYER_FLASHLIGHT_RADIUS: 130,
    LAMP_RADIUS: 15,
    LAMP_RELIGHT_DIST: 36,
    LAMP_LIGHT_RADIUS: 155,
    CLUE_RADIUS: 13,
    BREAKER_RADIUS: 16,
    FLASH_PULSE_COOLDOWN: 4.0,
    FLASH_PULSE_RADIUS: 175,
    FLASH_PULSE_STUN: 2.5,
    SHIFT_WARN_TIME: 0.9,
    COLORS: {
      floorBase: "#181a24",
      floorPlank: "#1e212e",
      floorLine: "#11131b",
      wallFill: "#2a2f42",
      wallTop: "#3b425c",
      wallBorder: "#10121a",
      shiftWallFill: "#433457",
      shiftWallWarn: "#eab308",
      lampOn: "#fbbf24",
      lampGlow: "#fde68a",
      lampOff: "#475569",
      clueFill: "#38bdf8",
      clueGlow: "#bae6fd",
      breakerFill: "#f97316",
      doorLocked: "#4b5563",
      doorOpen: "#4ade80",
      playerBody: "#e2e8f0",
      playerCoat: "#3b82f6",
      wispBody: "#8b5cf6",
      stalkerBody: "#ef4444",
      draftColor: "rgba(147, 197, 253, 0.22)"
    }
  };
})(typeof globalThis !== "undefined" ? globalThis : window);
