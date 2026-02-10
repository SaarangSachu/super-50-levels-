const LEVEL_DATA = {
    // --- LEVEL 1: THE SAME (As requested) ---
    1: {
        playerStart: { x: 100, y: 450 },
        goal: { x: 700, y: 300 },
        platforms: [
            { x: 400, y: 568, w: 800, h: 32 }, // Floor
            { x: 600, y: 400, w: 200, h: 32 },
            { x: 50, y: 250, w: 200, h: 32 }
        ]
    },

    // --- LEVEL 2: INTRODUCING THE SHOOTER ---
    2: {
        playerStart: { x: 50, y: 500 },
        goal: { x: 750, y: 500 },
        platforms: [
            { x: 100, y: 568, w: 300, h: 32 }, // Start Floor
            { x: 700, y: 568, w: 300, h: 32 }, // End Floor
            { x: 400, y: 400, w: 100, h: 32 }  // Middle Island
        ],
        // NEW: Shooters!
        shooters: [
            // x,y = position. dir = 'left' or 'right'. rate = how fast it shoots (ms)
            { x: 700, y: 530, dir: 'left', rate: 1500 }
        ]
    },

    // --- LEVEL 3: MOVING PLATFORMS ---
    3: {
        playerStart: { x: 50, y: 300 },
        goal: { x: 750, y: 300 },
        platforms: [
            { x: 50, y: 350, w: 100, h: 32 }, // Start Ledge
            { x: 750, y: 350, w: 100, h: 32 } // End Ledge
        ],
        spikes: [
            { x: 400, y: 580 } // Spike pit at bottom
        ],
        // NEW: Moving Platforms!
        movingPlatforms: [
            // rangeX: 200 means it moves 200px right, then back
            { x: 200, y: 350, w: 100, rangeX: 400, speed: 4000 }
        ]
    },

    // --- LEVEL 4: THE PUZZLE (Fixed Door) ---
    4: {
        playerStart: { x: 50, y: 500 },
        goal: { x: 750, y: 500 },
        platforms: [
            { x: 400, y: 568, w: 800, h: 32 }, // Floor
            { x: 400, y: 350, w: 200, h: 32 }, // Upper shelf for the plate

        ],
        // UPDATED DOOR
        doors: [
            // y: 368 makes the bottom sit on the floor (568)
            // h: 400 makes it a giant wall
            { id: 'gate1', x: 600, y: 368, h: 800 }
        ],
        plates: [
            { link: 'gate1', x: 400, y: 330 }
        ]
    },

    // --- LEVEL 5: THE LONG RUN (Horizontal Scrolling) ---
    5: {
        width: 2400, // <--- THIS TELLS THE CAMERA TO SCROLL
        playerStart: { x: 100, y: 500 },
        goal: { x: 2350, y: 400 }, // Goal is at the very end

        platforms: [
            // --- SECTION 1: START (0 - 800px) ---
            { x: 400, y: 568, w: 800, h: 32 }, // Floor 1
            { x: 600, y: 400, w: 200, h: 32 }, // High Platform

            // --- SECTION 2: THE KILL ZONE (800px - 1600px) ---
            { x: 1200, y: 568, w: 800, h: 32 }, // Floor 2
            { x: 1000, y: 350, w: 100, h: 32 }, // Sniper Tower 1
            { x: 1400, y: 350, w: 100, h: 32 }, // Sniper Tower 2

            // --- SECTION 3: THE VOID (1600px - 2400px) ---
            { x: 2300, y: 568, w: 200, h: 32 }, // Final Safe Ground
            { x: 1800, y: 200, w: 100, h: 32 }  // High floating island
        ],

        // Shooters guarding the middle section
        shooters: [
            { x: 1000, y: 320, dir: 'right', rate: 2000 },
            { x: 1400, y: 320, dir: 'left', rate: 1500 }
        ],

        // Moving platforms to cross the gap at the end
        movingPlatforms: [
            // Crosses the gap between Section 2 and 3
            { x: 1700, y: 450, w: 120, rangeX: 300, speed: 4000 }
        ],

        // Spikes in the Kill Zone
        spikes: [
            { x: 1200, y: 530 },
            { x: 1250, y: 530 }
        ]
    }
};
