(function (root) {
  const SH = (root.ShadowHouse = root.ShadowHouse || {});

  const LEVELS = [
    {
      id: 1,
      name: "Front Hall",
      subtitle: "Learn the controls in a quiet room. Keep lamps lit and find 2 clues.",
      hint: "Move with WASD or Arrow keys. Walk to dim lamps to turn them on, grab 2 clues, and exit!",
      timeLimit: 95,
      darknessRate: 20,
      ambientDarkness: 0.72,
      playerSpawn: { x: 95, y: 270 },
      door: { x: 834, y: 244, w: 40, h: 52 },
      walls: [
        { x: 290, y: 18, w: 22, h: 175 },
        { x: 290, y: 345, w: 22, h: 177 },
        { x: 580, y: 120, w: 22, h: 300 }
      ],
      shiftingWalls: [],
      lamps: [
        { id: "1-A", x: 165, y: 130, charge: 100, drainRate: 4.2 },
        { id: "1-B", x: 445, y: 270, charge: 85, drainRate: 4.2 },
        { id: "1-C", x: 730, y: 400, charge: 65, drainRate: 4.2 }
      ],
      breakers: [],
      clues: [
        { x: 195, y: 420, label: "Old Note" },
        { x: 715, y: 115, label: "Brass Key" }
      ],
      wisps: [],
      drafts: [],
      stalker: null
    },
    {
      id: 2,
      name: "Shifting Parlor",
      subtitle: "Walls slide and time ticks down. Keep the parlor lights glowing!",
      hint: "Watch for yellow wall flashes before they move. Beat the 65s countdown!",
      timeLimit: 65,
      darknessRate: 24,
      ambientDarkness: 0.78,
      playerSpawn: { x: 85, y: 270 },
      door: { x: 834, y: 244, w: 40, h: 52 },
      walls: [
        { x: 310, y: 18, w: 22, h: 80 },
        { x: 310, y: 440, w: 22, h: 82 },
        { x: 575, y: 18, w: 22, h: 75 },
        { x: 575, y: 445, w: 22, h: 77 }
      ],
      shiftingWalls: [
        { x1: 310, y1: 105, x2: 310, y2: 280, w: 22, h: 150, period: 5.6, phase: 0 },
        { x1: 575, y1: 280, x2: 575, y2: 105, w: 22, h: 150, period: 5.6, phase: 2.8 }
      ],
      lamps: [
        { id: "2-A", x: 155, y: 115, charge: 100, drainRate: 5.2 },
        { id: "2-B", x: 165, y: 425, charge: 70, drainRate: 5.2 },
        { id: "2-C", x: 445, y: 270, charge: 85, drainRate: 5.2 },
        { id: "2-D", x: 735, y: 130, charge: 55, drainRate: 5.4 }
      ],
      breakers: [],
      clues: [
        { x: 445, y: 95, label: "Parlor Diary" },
        { x: 445, y: 445, label: "Silver Ring" },
        { x: 745, y: 425, label: "Door Latch" }
      ],
      wisps: [],
      drafts: [],
      stalker: null
    },
    {
      id: 3,
      name: "Flickering Dining Hall",
      subtitle: "Shadow wisps dim your lamps! Use Space or E to stun them.",
      hint: "Keep moving around the long table. Press Space or E when a purple wisp gets close!",
      timeLimit: 70,
      darknessRate: 25,
      ambientDarkness: 0.81,
      playerSpawn: { x: 80, y: 440 },
      door: { x: 834, y: 70, w: 40, h: 52 },
      walls: [
        { x: 250, y: 215, w: 400, h: 48 },
        { x: 220, y: 18, w: 22, h: 120 },
        { x: 658, y: 390, w: 22, h: 132 }
      ],
      shiftingWalls: [
        { x1: 350, y1: 110, x2: 520, y2: 110, w: 110, h: 22, period: 6.0, phase: 0 },
        { x1: 520, y1: 365, x2: 350, y2: 365, w: 110, h: 22, period: 6.0, phase: 3.0 }
      ],
      lamps: [
        { id: "3-A", x: 120, y: 115, charge: 90, drainRate: 5.0 },
        { id: "3-B", x: 450, y: 72, charge: 75, drainRate: 5.0 },
        { id: "3-C", x: 450, y: 465, charge: 95, drainRate: 5.0 },
        { id: "3-D", x: 775, y: 420, charge: 65, drainRate: 5.2 }
      ],
      breakers: [],
      clues: [
        { x: 125, y: 265, label: "Candle Cup" },
        { x: 450, y: 310, label: "Guest List" },
        { x: 770, y: 235, label: "Dining Key" }
      ],
      wisps: [
        {
          speed: 82,
          waypoints: [
            { x: 165, y: 135 },
            { x: 740, y: 135 },
            { x: 740, y: 395 },
            { x: 165, y: 395 }
          ]
        }
      ],
      drafts: [],
      stalker: null
    },
    {
      id: 4,
      name: "Basement Fuse Maze",
      subtitle: "Flip orange breaker boxes to boost two lamps at once!",
      hint: "Orange breaker boxes recharge linked lamps fast. Watch the two wisps!",
      timeLimit: 75,
      darknessRate: 26,
      ambientDarkness: 0.84,
      playerSpawn: { x: 80, y: 85 },
      door: { x: 834, y: 442, w: 40, h: 52 },
      walls: [
        { x: 245, y: 18, w: 22, h: 150 },
        { x: 245, y: 372, w: 22, h: 150 },
        { x: 470, y: 145, w: 22, h: 250 },
        { x: 675, y: 18, w: 22, h: 150 },
        { x: 675, y: 372, w: 22, h: 150 }
      ],
      shiftingWalls: [
        { x1: 245, y1: 175, x2: 245, y2: 270, w: 22, h: 95, period: 5.2, phase: 0 },
        { x1: 675, y1: 270, x2: 675, y2: 175, w: 22, h: 95, period: 5.2, phase: 2.6 }
      ],
      lamps: [
        { id: "4-A", x: 135, y: 430, charge: 80, drainRate: 5.4 },
        { id: "4-B", x: 365, y: 95, charge: 100, drainRate: 5.4 },
        { id: "4-C", x: 575, y: 430, charge: 70, drainRate: 5.4 },
        { id: "4-D", x: 785, y: 110, charge: 65, drainRate: 5.4 }
      ],
      breakers: [
        { x: 135, y: 265, links: ["4-A", "4-B"], cooldown: 0 },
        { x: 575, y: 110, links: ["4-C", "4-D"], cooldown: 0 }
      ],
      clues: [
        { x: 120, y: 485, label: "Copper Fuse" },
        { x: 365, y: 445, label: "Old Map" },
        { x: 575, y: 265, label: "Tool Box" },
        { x: 790, y: 260, label: "Cellar Key" }
      ],
      wisps: [
        {
          speed: 88,
          waypoints: [
            { x: 355, y: 165 },
            { x: 355, y: 400 },
            { x: 580, y: 400 },
            { x: 580, y: 165 }
          ]
        },
        {
          speed: 80,
          waypoints: [
            { x: 760, y: 145 },
            { x: 760, y: 400 }
          ]
        }
      ],
      drafts: [],
      stalker: null
    },
    {
      id: 5,
      name: "Whispering Library",
      subtitle: "Cold drafts drain middle lamps faster. Watch shifting bookshelves!",
      hint: "Icy blue drafts dim nearby lamps quickly. Keep outer and center lamps bright!",
      timeLimit: 80,
      darknessRate: 28,
      ambientDarkness: 0.86,
      playerSpawn: { x: 80, y: 270 },
      door: { x: 834, y: 244, w: 40, h: 52 },
      walls: [
        { x: 185, y: 110, w: 155, h: 24 },
        { x: 560, y: 110, w: 155, h: 24 },
        { x: 185, y: 405, w: 155, h: 24 },
        { x: 560, y: 405, w: 155, h: 24 },
        { x: 432, y: 215, w: 36, h: 110 }
      ],
      shiftingWalls: [
        { x1: 350, y1: 110, x2: 445, y2: 110, w: 105, h: 24, period: 5.0, phase: 0 },
        { x1: 445, y1: 405, x2: 350, y2: 405, w: 105, h: 24, period: 5.0, phase: 2.5 }
      ],
      lamps: [
        { id: "5-A", x: 100, y: 75, charge: 100, drainRate: 5.2 },
        { id: "5-B", x: 100, y: 465, charge: 80, drainRate: 5.2 },
        { id: "5-C", x: 450, y: 175, charge: 75, drainRate: 7.5 },
        { id: "5-D", x: 785, y: 75, charge: 70, drainRate: 5.4 },
        { id: "5-E", x: 785, y: 465, charge: 65, drainRate: 5.4 }
      ],
      breakers: [
        { x: 450, y: 365, links: ["5-C", "5-D", "5-E"], cooldown: 0 }
      ],
      clues: [
        { x: 260, y: 65, label: "Red Book" },
        { x: 640, y: 65, label: "Ink Jar" },
        { x: 260, y: 475, label: "Page Six" },
        { x: 640, y: 475, label: "Study Key" }
      ],
      wisps: [
        {
          speed: 92,
          waypoints: [
            { x: 250, y: 200 },
            { x: 650, y: 200 },
            { x: 650, y: 345 },
            { x: 250, y: 345 }
          ]
        },
        {
          speed: 88,
          waypoints: [
            { x: 755, y: 165 },
            { x: 755, y: 380 }
          ]
        }
      ],
      drafts: [
        { x: 325, y: 160, w: 250, h: 215 }
      ],
      stalker: null
    },
    {
      id: 6,
      name: "Attic Heart",
      subtitle: "Final room! Keep the lights bright to slow the Shadow Stalker.",
      hint: "The red Shadow Stalker slows down in bright light. Grab 5 clues and escape!",
      timeLimit: 90,
      darknessRate: 30,
      ambientDarkness: 0.88,
      playerSpawn: { x: 80, y: 270 },
      door: { x: 834, y: 244, w: 40, h: 52 },
      walls: [
        { x: 240, y: 18, w: 22, h: 140 },
        { x: 240, y: 380, w: 22, h: 142 },
        { x: 638, y: 18, w: 22, h: 140 },
        { x: 638, y: 380, w: 22, h: 142 },
        { x: 380, y: 258, w: 140, h: 24 }
      ],
      shiftingWalls: [
        { x1: 240, y1: 172, x2: 240, y2: 272, w: 22, h: 95, period: 4.8, phase: 0 },
        { x1: 638, y1: 272, x2: 638, y2: 172, w: 22, h: 95, period: 4.8, phase: 2.4 }
      ],
      lamps: [
        { id: "6-A", x: 130, y: 95, charge: 100, drainRate: 5.5 },
        { id: "6-B", x: 130, y: 445, charge: 80, drainRate: 5.5 },
        { id: "6-C", x: 450, y: 90, charge: 90, drainRate: 5.8 },
        { id: "6-D", x: 450, y: 450, charge: 70, drainRate: 5.8 },
        { id: "6-E", x: 755, y: 95, charge: 65, drainRate: 5.5 },
        { id: "6-F", x: 755, y: 445, charge: 65, drainRate: 5.5 }
      ],
      breakers: [
        { x: 325, y: 270, links: ["6-A", "6-B", "6-C"], cooldown: 0 },
        { x: 575, y: 270, links: ["6-D", "6-E", "6-F"], cooldown: 0 }
      ],
      clues: [
        { x: 120, y: 175, label: "Attic Photo" },
        { x: 450, y: 195, label: "Music Box" },
        { x: 450, y: 345, label: "Gold Locket" },
        { x: 760, y: 165, label: "Lantern Oil" },
        { x: 760, y: 375, label: "Master Key" }
      ],
      wisps: [
        {
          speed: 90,
          waypoints: [
            { x: 330, y: 125 },
            { x: 570, y: 125 },
            { x: 570, y: 415 },
            { x: 330, y: 415 }
          ]
        }
      ],
      drafts: [
        { x: 375, y: 165, w: 150, h: 210 }
      ],
      stalker: { x: 760, y: 270, speed: 66, brightSpeed: 36 }
    }
  ];

  SH.LEVELS = LEVELS;
})(typeof globalThis !== "undefined" ? globalThis : window);
