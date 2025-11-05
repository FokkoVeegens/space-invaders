// Import modules
import { Player, Bullet, Particle } from './entities.js';
import { 
    playShootSound, 
    playExplosionSound, 
    playGameOverSound, 
    playLevelCompleteSound,
    startBackgroundMusic,
    stopBackgroundMusic 
} from './audio.js';
import { GameState } from './gameState.js';
import { keys, setupInputHandlers } from './input.js';
import { MAX_LEVEL } from './levels.js';

// Get canvas and context
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Create game state and player
const gameState = new GameState(canvas);
const player = new Player(canvas.width, canvas.height);

// UI elements
const startScreen = document.getElementById('startScreen');
const pauseScreen = document.getElementById('pauseScreen');
const startBtn = document.getElementById('startBtn');

// Game control functions
function abortGame() {
    gameState.reset();
    player.reset(canvas.width, canvas.height);
    stopBackgroundMusic();
    pauseScreen.style.display = 'none';
    startScreen.style.display = 'flex';
}

function startGame() {
    startScreen.style.display = 'none';
    gameState.gameStarted = true;
    gameState.paused = false;
    gameState.score = 0;
    gameState.gameOver = false;
    gameState.win = false;
    gameState.levelComplete = false;
    gameState.levelCompleteAnimationTime = 0;
    gameState.currentLevel = 1;
    gameState.bullets.length = 0;
    gameState.enemies.length = 0;
    gameState.particles.length = 0;
    player.reset(canvas.width, canvas.height);
    gameState.initEnemies();
    startBackgroundMusic(gameState);
    requestAnimationFrame(gameLoop);
}

function restartGame() {
    gameState.reset();
    player.reset(canvas.width, canvas.height);
    gameState.enemyDirection = 1;
    stopBackgroundMusic();
    gameState.initEnemies();
    gameState.gameStarted = true;
    startBackgroundMusic(gameState);
}

// Setup event handlers
startBtn.addEventListener('click', startGame);

// Setup input handlers with callbacks
setupInputHandlers({
    isGameStarted: () => gameState.gameStarted,
    isPaused: () => gameState.paused,
    startGame: startGame,
    onSpacePress: () => {
        if (gameState.levelComplete) {
            // Continue to next level
            gameState.levelComplete = false;
            gameState.levelCompleteAnimationTime = 0;
            gameState.currentLevel++;
            gameState.bullets.length = 0;
            gameState.particles.length = 0;
            gameState.enemyDirection = 1;
            gameState.initEnemies();
            player.reset(canvas.width, canvas.height);
            startBackgroundMusic(gameState);
        } else if (!gameState.gameOver && !gameState.win) {
            if (gameState.canFire()) {
                const bulletX = player.x + player.width / 2 - 3;
                const bulletY = player.y - 16;
                gameState.bullets.push(new Bullet(bulletX, bulletY));
                playShootSound();
            }
        }
    },
    onRestartPress: () => {
        if (gameState.gameOver || gameState.win) {
            restartGame();
            startBackgroundMusic(gameState);
        }
    },
    onPausePress: () => {
        gameState.paused = !gameState.paused;
        if (gameState.paused) {
            pauseScreen.style.display = 'flex';
        } else {
            pauseScreen.style.display = 'none';
            requestAnimationFrame(gameLoop);
        }
    },
    onQuitPress: () => {
        if (gameState.paused) {
            abortGame();
        }
    }
});








// Main game loop
function gameLoop() {
    if (gameState.paused) {
        return;
    }
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw UI
    gameState.drawUI(ctx);

    if (!gameState.gameOver && !gameState.win && !gameState.levelComplete) {
        player.update(keys);
        gameState.updateBullets((explosionX, explosionY) => {
            // Create explosion particles
            for (let p = 0; p < 15; p++) {
                gameState.particles.push(new Particle(explosionX, explosionY));
            }
            playExplosionSound();
        });
        gameState.updateEnemies(player, () => {
            playGameOverSound();
            stopBackgroundMusic();
        });
        gameState.updateParticles();
        
        if (gameState.enemies.length === 0) {
            if (gameState.currentLevel < MAX_LEVEL) {
                gameState.levelComplete = true;
                gameState.levelCompleteAnimationTime = 0;
                playLevelCompleteSound();
                stopBackgroundMusic();
            } else {
                gameState.win = true;
                playLevelCompleteSound();
                stopBackgroundMusic();
            }
        }
    } else {
        gameState.updateParticles();
        if (gameState.levelComplete) {
            gameState.levelCompleteAnimationTime++;
        }
    }
    
    player.draw(ctx);
    for (const bullet of gameState.bullets) {
        bullet.draw(ctx);
    }
    for (const enemy of gameState.enemies) {
        enemy.draw(ctx);
    }
    for (const particle of gameState.particles) {
        particle.draw(ctx);
    }

    if (gameState.levelComplete) {
        gameState.drawLevelComplete(ctx);
    } else if (gameState.gameOver) {
        gameState.drawGameOver(ctx);
    } else if (gameState.win) {
        gameState.drawWin(ctx);
    }
    
    requestAnimationFrame(gameLoop);
}
