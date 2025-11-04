# Building a Space Invaders Game - Step-by-Step Plan

Here's a structured approach to build your Space Invaders game, starting simple and adding complexity:

## Phase 1: Project Setup & Basic Canvas
1. Create HTML file with a `<canvas>` element
2. Set up basic CSS for styling
3. Create JavaScript file with game loop
4. Draw the canvas and confirm it renders

## Phase 2: Player Movement
1. Draw the player ship at the bottom of the screen
2. Implement keyboard event listeners (arrow keys or A/D)
3. Update player position based on input
4. Add boundary detection (prevent moving off-screen)

## Phase 3: Shooting Mechanics
1. Create bullet class/object
2. Spawn bullets when spacebar is pressed
3. Move bullets upward each frame
4. Remove bullets when they leave the screen
5. Limit fire rate (cooldown between shots)

## Phase 4: Enemies
1. Create enemy class/object
2. Draw a grid of enemies at the top
3. Implement horizontal movement (moving back and forth)
4. Add downward movement when reaching screen edges

## Phase 5: Collision Detection
1. Detect bullet-enemy collisions
2. Remove enemies when hit
3. Detect enemy-player collisions (game over)
4. Optional: Enemy bullets

## Phase 6: Game States & Polish
1. Add score tracking
2. Implement game over state
3. Add restart functionality
4. Win condition (all enemies destroyed)

## Phase 7: Start screen
1. Create a start menu
2. Add start game button
3. Implement game start logic
4. Show instructions
5. Pause functionality

## Phase 8: Ship and bullet styling
1. Design a custom ship sprite for the player
2. Design custom enemy sprites
3. Create a unique bullet design
4. Implement explosion animations for enemy hits

## Phase 9: Add first 3 levels
1. Level 1:
   - Enemy ships have at least 1 ship space around them
   - There are max 15 enemy ships
2. Level 2:
   - Some enemy ships have other ships directly next to them
   - There are max 25 enemy ships
   - Enemy ships form a triangle pointing downwards
3. Level 3:
    - Enemy ships are in a dense formation
    - There are max 30 enemy ships

## Phase 10: Sound effects
1. Shooting sound effects
2. Explosion sound effects
3. Background music loop
4. Game over sound

## Recommended Tech Stack
- **HTML5 Canvas** for rendering
- **Vanilla JavaScript** for game logic
- **No frameworks** needed initially - keep it simple!