// Level configurations
export const LEVELS = {
    1: {
        name: "Level 1",
        enemies: [
            // Sparse formation - 15 ships with at least 1 ship space around them
            { x: 100, y: 80 },
            { x: 180, y: 80 },
            { x: 260, y: 80 },
            { x: 340, y: 80 },
            { x: 420, y: 80 },
            
            { x: 140, y: 140 },
            { x: 220, y: 140 },
            { x: 300, y: 140 },
            { x: 380, y: 140 },
            
            { x: 100, y: 200 },
            { x: 180, y: 200 },
            { x: 260, y: 200 },
            { x: 340, y: 200 },
            { x: 420, y: 200 },
            
            { x: 260, y: 260 }
        ]
    },
    2: {
        name: "Level 2",
        enemies: [
            // Triangle pointing downwards - 25 ships
            // Top row - 9 ships
            { x: 80, y: 60 },
            { x: 144, y: 60 },
            { x: 208, y: 60 },
            { x: 272, y: 60 },
            { x: 336, y: 60 },
            { x: 400, y: 60 },
            { x: 464, y: 60 },
            { x: 528, y: 60 },
            { x: 592, y: 60 },
            
            // Second row - 7 ships
            { x: 144, y: 124 },
            { x: 208, y: 124 },
            { x: 272, y: 124 },
            { x: 336, y: 124 },
            { x: 400, y: 124 },
            { x: 464, y: 124 },
            { x: 528, y: 124 },
            
            // Third row - 5 ships
            { x: 208, y: 188 },
            { x: 272, y: 188 },
            { x: 336, y: 188 },
            { x: 400, y: 188 },
            { x: 464, y: 188 },
            
            // Fourth row - 3 ships
            { x: 272, y: 252 },
            { x: 336, y: 252 },
            { x: 400, y: 252 },
            
            // Bottom point - 1 ship
            { x: 336, y: 316 }
        ]
    },
    3: {
        name: "Level 3",
        enemies: [
            // Dense formation - 30 ships
            // Row 1 - 6 ships
            { x: 140, y: 60 },
            { x: 204, y: 60 },
            { x: 268, y: 60 },
            { x: 332, y: 60 },
            { x: 396, y: 60 },
            { x: 460, y: 60 },
            
            // Row 2 - 6 ships
            { x: 140, y: 116 },
            { x: 204, y: 116 },
            { x: 268, y: 116 },
            { x: 332, y: 116 },
            { x: 396, y: 116 },
            { x: 460, y: 116 },
            
            // Row 3 - 6 ships
            { x: 140, y: 172 },
            { x: 204, y: 172 },
            { x: 268, y: 172 },
            { x: 332, y: 172 },
            { x: 396, y: 172 },
            { x: 460, y: 172 },
            
            // Row 4 - 6 ships
            { x: 140, y: 228 },
            { x: 204, y: 228 },
            { x: 268, y: 228 },
            { x: 332, y: 228 },
            { x: 396, y: 228 },
            { x: 460, y: 228 },
            
            // Row 5 - 6 ships
            { x: 140, y: 284 },
            { x: 204, y: 284 },
            { x: 268, y: 284 },
            { x: 332, y: 284 },
            { x: 396, y: 284 },
            { x: 460, y: 284 }
        ]
    }
};

export const MAX_LEVEL = 3;
