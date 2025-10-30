// Keyboard controls
const keys = {
    left: false,
    right: false
};


document.addEventListener('keydown', (e) => {
    if (e.code === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        keys.left = true;
    }
    if (e.code === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        keys.right = true;
    }
    // Spacebar fires bullet (with cooldown)
    if (e.code === 'Space') {
        const now = Date.now();
        if (now - lastFireTime > fireCooldown) {
            lastFireTime = now;
            // Center bullet on player
            const bulletX = player.x + player.width / 2 - 3;
            const bulletY = player.y - 16;
            bullets.push(new Bullet(bulletX, bulletY));
        }
    }
});

document.addEventListener('keyup', (e) => {
    if (e.code === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        keys.left = false;
    }
    if (e.code === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        keys.right = false;
    }
});

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');


// Player ship properties
const player = {
    width: 60,
    height: 20,
    x: canvas.width / 2 - 30,
    y: canvas.height - 40,
    color: 'purple',
};


// Bullet class
class Bullet {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = 6;
        this.height = 16;
        this.color = '#fff';
        this.speed = 10;
    }
    draw(ctx) {
        ctx.save();
        ctx.shadowColor = '#fff';
        ctx.shadowBlur = 8;
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, this.width, this.height);
        ctx.restore();
    }
    update() {
        this.y -= this.speed;
    }
}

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

initEnemies();



let gameOver = false;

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
        // Check collision with player
        if (
            enemy.x < player.x + player.width &&
            enemy.x + enemy.width > player.x &&
            enemy.y < player.y + player.height &&
            enemy.y + enemy.height > player.y
        ) {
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

// Fire rate control
let lastFireTime = 0;
const fireCooldown = 250; // ms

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
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // Draw border for visual confirmation
    ctx.strokeStyle = '#0ff';
    ctx.lineWidth = 4;
    ctx.strokeRect(0, 0, canvas.width, canvas.height);

    if (!gameOver) {
        updatePlayer();
        updateBullets();
        updateEnemies();
    }
    drawPlayer();
    drawBullets();
    drawEnemies();

    if (gameOver) {
        ctx.save();
        ctx.font = '48px Arial';
        ctx.fillStyle = 'white';
        ctx.textAlign = 'center';
        ctx.fillText('Game Over', canvas.width / 2, canvas.height / 2);
        ctx.restore();
    } else {
        requestAnimationFrame(gameLoop);
    }
}

gameLoop();
