# Space Invaders Game

A classic Space Invaders game built with vanilla JavaScript, HTML5 Canvas, and Web Audio API.

## How to Run

### Option 1: Using npm (Recommended)

```powershell
npm install
npm start
```

The game will automatically open in your browser at **http://localhost:8000**

For development (with cache disabled):
```powershell
npm run dev
```

### Option 2: Using npx (No installation needed)

```powershell
npx http-server src -p 8000 -o
```

### Option 3: Using VS Code Live Server Extension

1. Install the "Live Server" extension in VS Code
2. Right-click on `src/index.html`
3. Select "Open with Live Server"

## Controls

- **Move**: Arrow keys (← →) or A/D keys
- **Shoot**: Spacebar
- **Pause**: P key
- **Restart**: R key (after game over or win)
- **Quit**: Q key (when paused)
- **Start**: Click "Start Game" or press Enter

## Project Structure

The codebase is organized into modular components:

- `game.js` - Main game coordinator and game loop
- `entities.js` - Player, Bullet, Enemy, and Particle classes
- `gameState.js` - Game state management and UI rendering
- `audio.js` - Sound effects and background music
- `input.js` - Keyboard input handling
- `levels.js` - Level configuration data

See `src/ARCHITECTURE.md` for detailed documentation about the code structure.

## Development

The game is built with:
- Pure vanilla JavaScript (ES6+)
- HTML5 Canvas API for rendering
- Web Audio API for sound generation
- ES6 modules for code organization

No external frameworks or libraries required!

## License

MIT License - Feel free to use and modify as you wish.
