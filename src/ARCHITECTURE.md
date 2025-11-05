# Space Invaders - Code Architecture

## Overview
The game code has been refactored into modular, maintainable components using ES6 modules.

## File Structure

```
src/
├── index.html          # Main HTML file with module script loading
├── style.css           # Game styles
├── game.js             # Main game coordinator and game loop
├── entities.js         # Game entity classes (Player, Bullet, Enemy, Particle)
├── gameState.js        # Game state management and UI rendering
├── audio.js            # Sound effects and background music
├── input.js            # Keyboard input handling
└── levels.js           # Level configurations
```

## Module Descriptions

### game.js (Main Coordinator)
**Purpose:** High-level game coordination and main game loop
- Initializes canvas and context
- Creates game state and player instances
- Coordinates UI elements (start screen, pause screen)
- Manages game flow (start, restart, abort)
- Main game loop that orchestrates all updates and rendering

### entities.js
**Purpose:** All game entity classes with their behavior and rendering
- `Player`: Player ship with movement, collision detection, and rendering
- `Bullet`: Player projectiles with movement and collision detection
- `Enemy`: Enemy ships with rendering
- `Particle`: Explosion particle effects

### gameState.js
**Purpose:** Centralized game state management
- `GameState` class managing:
  - Game flags (started, paused, gameOver, win, levelComplete)
  - Score and level tracking
  - Entity arrays (bullets, enemies, particles)
  - Enemy movement logic
  - Bullet collision detection
  - Particle updates
  - UI rendering (HUD, game over, win, level complete screens)

### audio.js
**Purpose:** All audio functionality
- Sound effects:
  - `playShootSound()`: Laser sound when firing
  - `playExplosionSound()`: Explosion when enemy is destroyed
  - `playGameOverSound()`: Descending tone on game over
  - `playLevelCompleteSound()`: Victory jingle
- Background music:
  - `startBackgroundMusic()`: Dramatic sci-fi theme
  - `stopBackgroundMusic()`: Stop music playback

### input.js
**Purpose:** Keyboard input handling
- `keys` object: Tracks key states (left, right)
- `setupInputHandlers()`: Configures keyboard event listeners with callbacks for:
  - Movement (arrow keys, A/D)
  - Shooting (spacebar)
  - Pause/resume (P)
  - Restart (R)
  - Quit (Q)

### levels.js
**Purpose:** Level configuration data
- `LEVELS` object: Defines enemy positions for each level
  - Level 1: Sparse formation (15 ships)
  - Level 2: Triangle formation (25 ships)
  - Level 3: Dense formation (30 ships)
- `MAX_LEVEL` constant: Total number of levels

## Data Flow

1. **Initialization:**
   - `game.js` imports all modules
   - Creates canvas, player, and gameState instances
   - Sets up input handlers with callback functions

2. **Game Loop:**
   - Player input is tracked via `input.js`
   - Player updates position based on input
   - GameState updates bullets, enemies, particles
   - Collision detection in gameState triggers audio callbacks
   - All entities render themselves via their draw methods
   - GameState renders UI overlays

3. **Event Flow:**
   - User input → input.js callbacks → game.js handlers
   - Collisions → gameState detection → audio.js sound effects
   - Level complete → gameState flag → game.js level transition

## Benefits of This Architecture

1. **Separation of Concerns:** Each module has a single, clear responsibility
2. **Reusability:** Entity classes can be easily reused or extended
3. **Testability:** Individual modules can be tested in isolation
4. **Maintainability:** Changes to one system don't affect others
5. **Readability:** Clear module boundaries make code easier to understand
6. **Scalability:** Easy to add new features (e.g., new enemy types, power-ups)

## Adding New Features

### New Enemy Type
1. Create new class in `entities.js` extending or similar to `Enemy`
2. Add to level configuration in `levels.js`
3. No changes needed in game loop

### New Sound Effect
1. Add function to `audio.js`
2. Call from appropriate location in game logic

### New Level
1. Add level configuration to `LEVELS` in `levels.js`
2. Update `MAX_LEVEL` constant

### New Control
1. Add key tracking to `input.js`
2. Add callback to `setupInputHandlers`
3. Implement handler in `game.js`
