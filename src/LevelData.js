// 1. Define the first 3 levels (Hand-crafted)
const LEVEL_DATA = {
    1: {
        playerStart: { x: 100, y: 450 },
        goal: { x: 700, y: 300 },
        platforms: [
            { x: 400, y: 568, w: 800, h: 32 },
            { x: 600, y: 400, w: 200, h: 32 },
            { x: 50, y: 250, w: 200, h: 32 }
        ]
    },
    2: {
        playerStart: { x: 50, y: 500 },
        goal: { x: 750, y: 100 },
        platforms: [
            { x: 400, y: 568, w: 800, h: 32 },
            { x: 300, y: 450, w: 150, h: 32 },
            { x: 500, y: 350, w: 150, h: 32 },
            { x: 700, y: 250, w: 150, h: 32 }
        ],
        spikes: [{ x: 400, y: 530 }]
    },
    3: {
        playerStart: { x: 50, y: 450 },
        goal: { x: 750, y: 450 },
        platforms: [
            { x: 100, y: 568, w: 300, h: 32 },
            { x: 700, y: 568, w: 300, h: 32 },
            { x: 400, y: 400, w: 100, h: 32 }
        ],
        enemies: [
            { x: 400, y: 360, range: 80, speed: 2000 }
        ]
    }
};

// 2. Auto-Generate Levels 4 to 50
for (let i = 4; i <= 50; i++) {
    LEVEL_DATA[i] = {
        playerStart: { x: 50, y: 500 },
        goal: { x: 750, y: 500 }, // Goal is on the far right
        platforms: [
            { x: 400, y: 568, w: 800, h: 32 }, // Floor
            // Random platform in the middle
            { x: 300 + Math.random() * 200, y: 400, w: 150, h: 32 }
        ],
        // Every 5th level gets a spike!
        spikes: (i % 5 === 0) ? [{ x: 400, y: 530 }] : []
    };
}