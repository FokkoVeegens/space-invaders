// Get canvas and context
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Player class
class Player {
    constructor() {
        this.width = 48;
        this.height = 32;
        this.x = canvas.width / 2 - this.width / 2;
        this.y = canvas.height - 40;
        this.color = '#0f0';
    }
}

// Bullet class
class Bullet {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = 6;
        this.height = 16;
        this.speed = 8;
        this.color = '#ff0';
    }
    update() {
        this.y -= this.speed;
    }
    draw(ctx) {
        ctx.save();
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 12;
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, this.width, this.height);
        ctx.restore();
    }
}

// Create player instance
const player = new Player();

// Game state for start screen and pause
let gameStarted = false;
let paused = false;

const keys = {
    left: false,
    right: false
};

const startScreen = document.getElementById('startScreen');
const pauseScreen = document.getElementById('pauseScreen');
const startBtn = document.getElementById('startBtn');

function abortGame() {
    // Reset game state
    gameStarted = false;
    paused = false;
    gameOver = false;
    win = false;
    score = 0;
    bullets.length = 0;
    enemies.length = 0;
    // Reset player position
    player.x = canvas.width / 2 - player.width / 2;
    player.y = canvas.height - 40;
    // Hide pause screen and show start screen
    pauseScreen.style.display = 'none';
    startScreen.style.display = 'flex';
}

function startGame() {
    // Reset game state and entities
    startScreen.style.display = 'none';
    gameStarted = true;
    paused = false;
    score = 0;
    gameOver = false;
    win = false;
    bullets.length = 0;
    enemies.length = 0;
    // Reset player position
    player.x = canvas.width / 2 - player.width / 2;
    player.y = canvas.height - 40;
    // Create enemy grid
    for (let row = 0; row < ENEMY_ROWS; row++) {
        for (let col = 0; col < ENEMY_COLS; col++) {
            const x = 64 + col * (40 + ENEMY_SPACING_X);
            const y = 64 + row * (24 + ENEMY_SPACING_Y);
            enemies.push(new Enemy(x, y));
        }
    }
    requestAnimationFrame(gameLoop);
}

startBtn.addEventListener('click', startGame);

document.addEventListener('keydown', (e) => {
    // Allow Enter key to start game from menu
    if (!gameStarted && e.key === 'Enter') {
        startGame();
        return;
    }
    if (!gameStarted) return;
    if (paused && e.key.toLowerCase() !== 'p' && e.key.toLowerCase() !== 'q') return;
    if (e.code === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        keys.left = true;
    }
    if (e.code === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        keys.right = true;
    }
    // Spacebar fires bullet (with cooldown)
    if (e.code === 'Space') {
        if (!gameOver && !win) {
            const now = Date.now();
            if (now - lastFireTime > fireCooldown) {
                lastFireTime = now;
                // Center bullet on player
                const bulletX = player.x + player.width / 2 - 3;
                const bulletY = player.y - 16;
                bullets.push(new Bullet(bulletX, bulletY));
            }
        }
    }
    // R to restart after game over or win
    if (e.key === 'r' || e.key === 'R') {
        if (gameOver || win) {
            restartGame();
        }
    }
    // P to pause/resume
    if (e.key === 'p' || e.key === 'P') {
        paused = !paused;
        if (paused) {
            pauseScreen.style.display = 'flex';
        } else {
            pauseScreen.style.display = 'none';
            requestAnimationFrame(gameLoop);
        }
    }
    // Q to abort game (only when paused)
    if (e.key === 'q' || e.key === 'Q') {
        if (paused) {
            abortGame();
        }
    }
});

document.addEventListener('keyup', (e) => {
    if (!gameStarted || paused) return;
    if (e.code === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        keys.left = false;
    }
    if (e.code === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        keys.right = false;
    }
});

// Enemy class
class Enemy {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = 40;
        this.height = 24;
        this.color = '#f00';
    }
    draw(ctx) {
        ctx.save();
        ctx.shadowColor = '#fff';
        ctx.shadowBlur = 8;
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, this.width, this.height);
        ctx.restore();
    }
}



// Enemy grid settings
const ENEMY_ROWS = 4;
const ENEMY_COLS = 10;
const ENEMY_SPACING_X = 16;
const ENEMY_SPACING_Y = 18;

// Array to store bullets
const bullets = [];

// Array to store enemies
const enemies = [];


// Enemy movement variables
let enemyDirection = 1; // 1 = right, -1 = left
let enemySpeed = 2;

function initEnemies() {
    enemies.length = 0;
    for (let row = 0; row < ENEMY_ROWS; row++) {
        for (let col = 0; col < ENEMY_COLS; col++) {
            const x = 60 + col * (40 + ENEMY_SPACING_X);
            const y = 40 + row * (24 + ENEMY_SPACING_Y);
            enemies.push(new Enemy(x, y));
        }
    }
}

// Fire rate control
let lastFireTime = 0;
const fireCooldown = 250; // ms

// Score tracking
let score = 0;

// Game state
let gameOver = false;
let win = false;

function updateEnemies() {
    // Find leftmost and rightmost enemy
    let leftmost = Infinity;
    let rightmost = -Infinity;
    for (const enemy of enemies) {
        if (enemy.x < leftmost) leftmost = enemy.x;
        if (enemy.x + enemy.width > rightmost) rightmost = enemy.x + enemy.width;
    }
    let edgeHit = false;
    // Check for edge collision
    if (rightmost + enemySpeed * enemyDirection > canvas.width - 20) {
        enemyDirection = -1;
        edgeHit = true;
    }
    if (leftmost + enemySpeed * enemyDirection < 20) {
        enemyDirection = 1;
        edgeHit = true;
    }
    // Move all enemies
    for (const enemy of enemies) {
        enemy.x += enemySpeed * enemyDirection;
        // Check collision with player (including triangle tip)
        // First check collision with rectangle base
        const rectCollision = 
            enemy.x < player.x + player.width &&
            enemy.x + enemy.width > player.x &&
            enemy.y < player.y + player.height &&
            enemy.y + enemy.height > player.y;
        
        // Check collision with triangle tip (simplified triangle check)
        // Triangle spans from (player.x, player.y) to (player.x + player.width, player.y) 
        // with apex at (player.x + player.width/2, player.y - 20)
        const triangleCollision = 
            enemy.x < player.x + player.width &&
            enemy.x + enemy.width > player.x &&
            enemy.y < player.y &&
            enemy.y + enemy.height > player.y - 20;
        
        if (rectCollision || triangleCollision) {
            gameOver = true;
        }
    }
    // If edge was hit, move all enemies down
    if (edgeHit) {
        for (const enemy of enemies) {
            enemy.y += 24;
        }
    }
}

function drawPlayer() {
    // Glowing white border around the full ship shape
    ctx.save();
    ctx.shadowColor = 'white';
    ctx.shadowBlur = 16;
    ctx.strokeStyle = 'white';
    ctx.lineWidth = 4;
    ctx.beginPath();
    // Rectangle base
    ctx.moveTo(player.x, player.y);
    ctx.lineTo(player.x, player.y + player.height);
    ctx.lineTo(player.x + player.width, player.y + player.height);
    ctx.lineTo(player.x + player.width, player.y);
    // Triangle tip
    ctx.lineTo(player.x + player.width / 2, player.y - 20);
    ctx.lineTo(player.x, player.y);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();

    // Player body (rectangle)
    ctx.fillStyle = player.color;
    ctx.fillRect(player.x, player.y, player.width, player.height);

    // Player body (triangle tip)
    ctx.beginPath();
    ctx.moveTo(player.x, player.y);
    ctx.lineTo(player.x + player.width / 2, player.y - 20);
    ctx.lineTo(player.x + player.width, player.y);
    ctx.closePath();
    ctx.fillStyle = player.color;
    ctx.fill();
}



function updatePlayer() {
    const speed = 6;
    if (keys.left) {
        player.x -= speed;
    }
    if (keys.right) {
        player.x += speed;
    }
    // Boundary detection
    if (player.x < 0) player.x = 0;
    if (player.x + player.width > canvas.width) player.x = canvas.width - player.width;
}





function updateBullets() {
    // Update and remove off-screen bullets
    for (let i = bullets.length - 1; i >= 0; i--) {
        bullets[i].update();
        if (bullets[i].y + bullets[i].height < 0) {
            bullets.splice(i, 1);
            continue;
        }
        // Check collision with enemies
        for (let j = enemies.length - 1; j >= 0; j--) {
            const b = bullets[i];
            const e = enemies[j];
            if (
                b.x < e.x + e.width &&
                b.x + b.width > e.x &&
                b.y < e.y + e.height &&
                b.y + b.height > e.y
            ) {
                // Remove enemy and bullet
                enemies.splice(j, 1);
                bullets.splice(i, 1);
                score += 100;
                break;
            }
        }
    }
}


function drawBullets() {
    for (const bullet of bullets) {
        bullet.draw(ctx);
    }
}

function drawEnemies() {
    for (const enemy of enemies) {
        enemy.draw(ctx);
    }
}








function gameLoop() {
    // Don't update if paused
    if (paused) {
        return;
    }
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // Draw border for visual confirmation
    ctx.strokeStyle = '#0ff';
    ctx.lineWidth = 4;
    ctx.strokeRect(0, 0, canvas.width, canvas.height);

    // Draw score
    ctx.save();
    ctx.font = '28px Orbitron, Arial';
    ctx.fillStyle = 'white';
    ctx.textAlign = 'left';
    ctx.fillText('Score: ' + score, 32, 40);
    ctx.restore();

    if (!gameOver && !win) {
        updatePlayer();
        updateBullets();
        updateEnemies();
        if (enemies.length === 0) {
            win = true;
        }
    }
    drawPlayer();
    drawBullets();
    drawEnemies();

    if (gameOver) {
        ctx.save();
        ctx.font = '48px Orbitron, Arial';
        ctx.fillStyle = 'white';
        ctx.textAlign = 'center';
        ctx.fillText('Game Over', canvas.width / 2, canvas.height / 2);
        ctx.font = '28px Orbitron, Arial';
        ctx.fillText('Press R to Restart', canvas.width / 2, canvas.height / 2 + 48);
        ctx.restore();
    } else if (win) {
        ctx.save();
        ctx.font = '48px Orbitron, Arial';
        ctx.fillStyle = '#0f0';
        ctx.textAlign = 'center';
        ctx.fillText('You Win!', canvas.width / 2, canvas.height / 2);
        ctx.font = '28px Orbitron, Arial';
        ctx.fillStyle = 'white';
        ctx.fillText('Press R to Restart', canvas.width / 2, canvas.height / 2 + 48);
        ctx.restore();
    }
    requestAnimationFrame(gameLoop);
}

function restartGame() {
    // Reset game state
    player.x = canvas.width / 2 - player.width / 2;
    player.y = canvas.height - 40;
    bullets.length = 0;
    score = 0;
    gameOver = false;
    win = false;
    enemyDirection = 1;
    initEnemies();
}
