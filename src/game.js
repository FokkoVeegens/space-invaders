// Get canvas and context
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Audio context for sound effects
const audioContext = new (window.AudioContext || window.webkitAudioContext)();

// Sound effects functions
function playShootSound() {
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.type = 'square';
    oscillator.frequency.setValueAtTime(400, audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(200, audioContext.currentTime + 0.1);
    
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.1);
}

function playExplosionSound() {
    // Create white noise for realistic explosion
    const bufferSize = audioContext.sampleRate * 0.4;
    const buffer = audioContext.createBuffer(1, bufferSize, audioContext.sampleRate);
    const data = buffer.getChannelData(0);
    
    // Fill with white noise
    for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
    }
    
    const noise = audioContext.createBufferSource();
    noise.buffer = buffer;
    
    const filter = audioContext.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1000, audioContext.currentTime);
    filter.frequency.exponentialRampToValueAtTime(100, audioContext.currentTime + 0.3);
    filter.Q.setValueAtTime(1, audioContext.currentTime);
    
    const gainNode = audioContext.createGain();
    
    noise.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    // Sharp attack, quick decay like a real explosion
    gainNode.gain.setValueAtTime(0, audioContext.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.6, audioContext.currentTime + 0.01);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.35);
    
    noise.start(audioContext.currentTime);
    noise.stop(audioContext.currentTime + 0.4);
}

function playGameOverSound() {
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(440, audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(110, audioContext.currentTime + 0.6);
    
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.6);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.6);
}

function playLevelCompleteSound() {
    // Happy victory jingle in C major
    const victoryNotes = [
        { freq: 523, duration: 0.15 },  // C
        { freq: 659, duration: 0.15 },  // E
        { freq: 784, duration: 0.15 },  // G
        { freq: 1047, duration: 0.4 }   // C (high, longer)
    ];
    
    let startTime = audioContext.currentTime;
    
    victoryNotes.forEach((note, index) => {
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(note.freq, startTime);
        
        gainNode.gain.setValueAtTime(0, startTime);
        gainNode.gain.linearRampToValueAtTime(0.3, startTime + 0.01);
        gainNode.gain.setValueAtTime(0.3, startTime + note.duration - 0.05);
        gainNode.gain.linearRampToValueAtTime(0, startTime + note.duration);
        
        oscillator.start(startTime);
        oscillator.stop(startTime + note.duration);
        
        startTime += note.duration;
    });
}

// Background music control
let backgroundMusicOscillator = null;
let backgroundMusicGain = null;
let backgroundMusicInterval = null;
let currentNote = 0;
// Dark, menacing melody in G minor - inspired by dramatic sci-fi themes
const musicNotes = [
    { freq: 196, duration: 500 },  // G
    { freq: 196, duration: 500 },  // G
    { freq: 196, duration: 500 },  // G
    { freq: 156, duration: 350 },  // Eb
    { freq: 233, duration: 150 },  // Bb
    { freq: 196, duration: 500 },  // G
    { freq: 156, duration: 350 },  // Eb
    { freq: 233, duration: 150 },  // Bb
    { freq: 196, duration: 1000 }, // G (long)
    { freq: 294, duration: 500 },  // D
    { freq: 294, duration: 500 },  // D
    { freq: 294, duration: 500 },  // D
    { freq: 311, duration: 350 },  // Eb
    { freq: 233, duration: 150 },  // Bb
    { freq: 185, duration: 500 },  // F#
    { freq: 156, duration: 350 },  // Eb
    { freq: 233, duration: 150 },  // Bb
    { freq: 196, duration: 1000 }  // G (long)
];

function startBackgroundMusic() {
    if (backgroundMusicOscillator) {
        stopBackgroundMusic();
    }
    
    backgroundMusicGain = audioContext.createGain();
    backgroundMusicGain.connect(audioContext.destination);
    backgroundMusicGain.gain.setValueAtTime(0.08, audioContext.currentTime);
    
    function playNextNote() {
        if (paused || gameOver || win || levelComplete) {
            return;
        }
        
        const note = musicNotes[currentNote];
        const oscillator = audioContext.createOscillator();
        const noteGain = audioContext.createGain();
        
        oscillator.connect(noteGain);
        noteGain.connect(backgroundMusicGain);
        
        // Use triangle wave for a darker, more dramatic sound
        oscillator.type = 'triangle';
        oscillator.frequency.setValueAtTime(note.freq, audioContext.currentTime);
        
        // Smooth envelope for dramatic effect
        const now = audioContext.currentTime;
        const noteDuration = note.duration / 1000;
        noteGain.gain.setValueAtTime(0, now);
        noteGain.gain.linearRampToValueAtTime(1, now + 0.05);
        noteGain.gain.setValueAtTime(1, now + noteDuration - 0.1);
        noteGain.gain.linearRampToValueAtTime(0, now + noteDuration);
        
        oscillator.start(now);
        oscillator.stop(now + noteDuration);
        
        currentNote = (currentNote + 1) % musicNotes.length;
        
        backgroundMusicInterval = setTimeout(playNextNote, note.duration);
    }
    
    playNextNote();
}

function stopBackgroundMusic() {
    if (backgroundMusicInterval) {
        clearTimeout(backgroundMusicInterval);
        backgroundMusicInterval = null;
    }
    if (backgroundMusicGain) {
        backgroundMusicGain.gain.setValueAtTime(0, audioContext.currentTime);
        backgroundMusicGain = null;
    }
    backgroundMusicOscillator = null;
    currentNote = 0;
}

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
        
        // Energy core
        ctx.fillStyle = '#fff';
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 15;
        ctx.beginPath();
        ctx.arc(this.x + this.width / 2, this.y + this.height / 2, 3, 0, Math.PI * 2);
        ctx.fill();
        
        // Outer glow trail
        const gradient = ctx.createLinearGradient(this.x, this.y, this.x, this.y + this.height);
        gradient.addColorStop(0, 'rgba(255, 255, 0, 0.8)');
        gradient.addColorStop(0.5, 'rgba(255, 255, 0, 0.5)');
        gradient.addColorStop(1, 'rgba(255, 255, 0, 0)');
        ctx.fillStyle = gradient;
        ctx.fillRect(this.x, this.y, this.width, this.height);
        
        // Plasma edges
        ctx.strokeStyle = '#0ff';
        ctx.lineWidth = 1;
        ctx.shadowBlur = 8;
        ctx.shadowColor = '#0ff';
        ctx.beginPath();
        ctx.moveTo(this.x + this.width / 2, this.y);
        ctx.lineTo(this.x, this.y + 6);
        ctx.lineTo(this.x, this.y + this.height - 4);
        ctx.lineTo(this.x + this.width / 2, this.y + this.height);
        ctx.lineTo(this.x + this.width, this.y + this.height - 4);
        ctx.lineTo(this.x + this.width, this.y + 6);
        ctx.lineTo(this.x + this.width / 2, this.y);
        ctx.closePath();
        ctx.stroke();
        
        ctx.restore();
    }
}

// Particle class for explosion effects
class Particle {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.vx = (Math.random() - 0.5) * 6;
        this.vy = (Math.random() - 0.5) * 6;
        this.life = 1.0;
        this.decay = Math.random() * 0.02 + 0.015;
        this.size = Math.random() * 4 + 2;
        this.color = Math.random() > 0.5 ? '#ff0' : '#f80';
    }
    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.vy += 0.1; // gravity
        this.life -= this.decay;
    }
    draw(ctx) {
        ctx.save();
        ctx.globalAlpha = this.life;
        ctx.fillStyle = this.color;
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
    isDead() {
        return this.life <= 0;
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
    levelComplete = false;
    levelCompleteAnimationTime = 0;
    score = 0;
    bullets.length = 0;
    enemies.length = 0;
    particles.length = 0;
    // Reset player position
    player.x = canvas.width / 2 - player.width / 2;
    player.y = canvas.height - 40;
    // Stop background music
    stopBackgroundMusic();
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
    levelComplete = false;
    levelCompleteAnimationTime = 0;
    currentLevel = 1;
    bullets.length = 0;
    enemies.length = 0;
    particles.length = 0;
    // Reset player position
    player.x = canvas.width / 2 - player.width / 2;
    player.y = canvas.height - 40;
    // Create enemies based on level
    initEnemies();
    // Start background music
    startBackgroundMusic();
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
    // Spacebar fires bullet (with cooldown) or continues to next level
    if (e.code === 'Space') {
        if (levelComplete) {
            // Continue to next level
            levelComplete = false;
            levelCompleteAnimationTime = 0;
            currentLevel++;
            bullets.length = 0;
            particles.length = 0;
            enemyDirection = 1;
            initEnemies();
            // Reset player position
            player.x = canvas.width / 2 - player.width / 2;
            player.y = canvas.height - 40;
            // Restart background music for next level
            startBackgroundMusic();
        } else if (!gameOver && !win) {
            const now = Date.now();
            if (now - lastFireTime > fireCooldown) {
                lastFireTime = now;
                // Center bullet on player
                const bulletX = player.x + player.width / 2 - 3;
                const bulletY = player.y - 16;
                bullets.push(new Bullet(bulletX, bulletY));
                // Play shooting sound
                playShootSound();
            }
        }
    }
    // R to restart after game over or win
    if (e.key === 'r' || e.key === 'R') {
        if (gameOver || win) {
            restartGame();
            // Restart background music
            startBackgroundMusic();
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
        const centerX = this.x + this.width / 2;
        const centerY = this.y + this.height / 2;
        
        ctx.save();
        
        // Main body - octagon shape
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.moveTo(centerX, this.y);
        ctx.lineTo(this.x + this.width - 8, this.y + 4);
        ctx.lineTo(this.x + this.width, centerY);
        ctx.lineTo(this.x + this.width - 8, this.y + this.height - 4);
        ctx.lineTo(centerX, this.y + this.height);
        ctx.lineTo(this.x + 8, this.y + this.height - 4);
        ctx.lineTo(this.x, centerY);
        ctx.lineTo(this.x + 8, this.y + 4);
        ctx.closePath();
        ctx.fill();
        
        // Darker inner details
        ctx.fillStyle = '#a00';
        ctx.fillRect(this.x + 10, this.y + 8, this.width - 20, this.height - 16);
        
        // Eyes/sensors
        ctx.fillStyle = '#ff0';
        ctx.shadowColor = '#ff0';
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.arc(this.x + 13, centerY, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(this.x + this.width - 13, centerY, 3, 0, Math.PI * 2);
        ctx.fill();
        
        // Antenna/protrusions
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 2;
        ctx.shadowBlur = 0;
        ctx.beginPath();
        ctx.moveTo(this.x + 8, this.y + 4);
        ctx.lineTo(this.x + 4, this.y - 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(this.x + this.width - 8, this.y + 4);
        ctx.lineTo(this.x + this.width - 4, this.y - 2);
        ctx.stroke();
        
        // Glow effect
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.shadowColor = '#fff';
        ctx.shadowBlur = 8;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(centerX, this.y);
        ctx.lineTo(this.x + this.width - 8, this.y + 4);
        ctx.lineTo(this.x + this.width, centerY);
        ctx.lineTo(this.x + this.width - 8, this.y + this.height - 4);
        ctx.lineTo(centerX, this.y + this.height);
        ctx.lineTo(this.x + 8, this.y + this.height - 4);
        ctx.lineTo(this.x, centerY);
        ctx.lineTo(this.x + 8, this.y + 4);
        ctx.closePath();
        ctx.stroke();
        
        ctx.restore();
    }
}



// Enemy grid settings (will be overridden by level configs)
const ENEMY_ROWS = 4;
const ENEMY_COLS = 10;
const ENEMY_SPACING_X = 16;
const ENEMY_SPACING_Y = 18;

// Level configurations
const LEVELS = {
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

// Array to store bullets
const bullets = [];

// Array to store enemies
const enemies = [];

// Array to store particles
const particles = [];


// Enemy movement variables
let enemyDirection = 1; // 1 = right, -1 = left
let enemySpeed = 2;

function initEnemies() {
    enemies.length = 0;
    const levelConfig = LEVELS[currentLevel];
    if (levelConfig && levelConfig.enemies) {
        for (const pos of levelConfig.enemies) {
            enemies.push(new Enemy(pos.x, pos.y));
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
let levelComplete = false;
let levelCompleteAnimationTime = 0;
let currentLevel = 1;
const MAX_LEVEL = 3;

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
            // Play game over sound and stop music
            playGameOverSound();
            stopBackgroundMusic();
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
    const centerX = player.x + player.width / 2;
    const topY = player.y - 20;
    const bottomY = player.y + player.height;
    
    ctx.save();
    
    // Main ship body - sleek triangle cockpit
    ctx.fillStyle = '#0f0';
    ctx.beginPath();
    ctx.moveTo(centerX, topY);
    ctx.lineTo(player.x + 10, player.y + 10);
    ctx.lineTo(player.x + player.width - 10, player.y + 10);
    ctx.closePath();
    ctx.fill();
    
    // Main fuselage
    ctx.fillStyle = '#0d0';
    ctx.fillRect(player.x + 12, player.y + 10, player.width - 24, 15);
    
    // Wings
    ctx.fillStyle = '#0f0';
    ctx.beginPath();
    ctx.moveTo(player.x, player.y + 18);
    ctx.lineTo(player.x + 15, player.y + 12);
    ctx.lineTo(player.x + 15, player.y + 28);
    ctx.closePath();
    ctx.fill();
    
    ctx.beginPath();
    ctx.moveTo(player.x + player.width, player.y + 18);
    ctx.lineTo(player.x + player.width - 15, player.y + 12);
    ctx.lineTo(player.x + player.width - 15, player.y + 28);
    ctx.closePath();
    ctx.fill();
    
    // Engine exhausts
    ctx.fillStyle = '#0a0';
    ctx.fillRect(player.x + 16, player.y + 25, 6, 7);
    ctx.fillRect(player.x + player.width - 22, player.y + 25, 6, 7);
    
    // Engine glow
    ctx.fillStyle = '#0ff';
    ctx.shadowColor = '#0ff';
    ctx.shadowBlur = 10;
    ctx.fillRect(player.x + 18, player.y + 29, 2, 3);
    ctx.fillRect(player.x + player.width - 20, player.y + 29, 2, 3);
    
    // Cockpit window
    ctx.fillStyle = '#0ff';
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.arc(centerX, player.y + 5, 4, 0, Math.PI * 2);
    ctx.fill();
    
    // Outer glow
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.shadowColor = 'white';
    ctx.shadowBlur = 15;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(centerX, topY);
    ctx.lineTo(player.x + 10, player.y + 10);
    ctx.lineTo(player.x, player.y + 18);
    ctx.lineTo(player.x + 15, player.y + 28);
    ctx.lineTo(player.x + 16, bottomY);
    ctx.lineTo(player.x + player.width - 16, bottomY);
    ctx.lineTo(player.x + player.width - 15, player.y + 28);
    ctx.lineTo(player.x + player.width, player.y + 18);
    ctx.lineTo(player.x + player.width - 10, player.y + 10);
    ctx.lineTo(centerX, topY);
    ctx.closePath();
    ctx.stroke();
    
    ctx.restore();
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
                // Create explosion particles
                const explosionX = e.x + e.width / 2;
                const explosionY = e.y + e.height / 2;
                for (let p = 0; p < 15; p++) {
                    particles.push(new Particle(explosionX, explosionY));
                }
                
                // Remove enemy and bullet
                enemies.splice(j, 1);
                bullets.splice(i, 1);
                score += 100;
                // Play explosion sound
                playExplosionSound();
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

function updateParticles() {
    for (let i = particles.length - 1; i >= 0; i--) {
        particles[i].update();
        if (particles[i].isDead()) {
            particles.splice(i, 1);
        }
    }
}

function drawParticles() {
    for (const particle of particles) {
        particle.draw(ctx);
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

    // Draw score and level
    ctx.save();
    ctx.font = '28px Orbitron, Arial';
    ctx.fillStyle = 'white';
    ctx.textAlign = 'left';
    ctx.fillText('Score: ' + score, 32, 40);
    ctx.textAlign = 'right';
    ctx.fillText('Level: ' + currentLevel, canvas.width - 32, 40);
    ctx.restore();

    if (!gameOver && !win && !levelComplete) {
        updatePlayer();
        updateBullets();
        updateEnemies();
        updateParticles();
        if (enemies.length === 0) {
            if (currentLevel < MAX_LEVEL) {
                // Show level complete screen
                levelComplete = true;
                levelCompleteAnimationTime = 0;
                // Play victory jingle and stop background music
                playLevelCompleteSound();
                stopBackgroundMusic();
            } else {
                // All levels completed
                win = true;
                // Play victory jingle and stop background music
                playLevelCompleteSound();
                stopBackgroundMusic();
            }
        }
    } else {
        // Still update particles even during game over/win/level complete
        updateParticles();
        if (levelComplete) {
            levelCompleteAnimationTime++;
        }
    }
    drawPlayer();
    drawBullets();
    drawEnemies();
    drawParticles();

    if (levelComplete) {
        ctx.save();
        
        // Pulsing animation
        const pulse = Math.sin(levelCompleteAnimationTime * 0.1) * 0.3 + 0.7;
        
        // Semi-transparent overlay
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Level complete text with glow
        ctx.font = '56px Orbitron, Arial';
        ctx.textAlign = 'center';
        ctx.shadowColor = '#0ff';
        ctx.shadowBlur = 20 * pulse;
        ctx.fillStyle = '#0ff';
        ctx.fillText('LEVEL ' + currentLevel + ' COMPLETE!', canvas.width / 2, canvas.height / 2 - 40);
        
        // Stars animation around the text
        for (let i = 0; i < 8; i++) {
            const angle = (i / 8) * Math.PI * 2 + levelCompleteAnimationTime * 0.05;
            const distance = 150 + Math.sin(levelCompleteAnimationTime * 0.08 + i) * 20;
            const x = canvas.width / 2 + Math.cos(angle) * distance;
            const y = canvas.height / 2 - 40 + Math.sin(angle) * distance;
            const starSize = 3 + Math.sin(levelCompleteAnimationTime * 0.1 + i) * 2;
            
            ctx.shadowBlur = 15;
            ctx.shadowColor = '#ff0';
            ctx.fillStyle = '#ff0';
            ctx.beginPath();
            ctx.arc(x, y, starSize, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // Continue instruction with blinking effect
        const blink = Math.sin(levelCompleteAnimationTime * 0.15) > 0 ? 1 : 0.3;
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#fff';
        ctx.font = '28px Orbitron, Arial';
        ctx.fillStyle = `rgba(255, 255, 255, ${blink})`;
        ctx.fillText('Press SPACEBAR to Continue', canvas.width / 2, canvas.height / 2 + 60);
        
        ctx.restore();
    } else if (gameOver) {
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
    particles.length = 0;
    score = 0;
    gameOver = false;
    win = false;
    levelComplete = false;
    levelCompleteAnimationTime = 0;
    currentLevel = 1;
    enemyDirection = 1;
    // Stop any existing background music
    stopBackgroundMusic();
    initEnemies();
}
