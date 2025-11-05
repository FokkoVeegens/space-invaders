import { Enemy } from './entities.js';
import { LEVELS } from './levels.js';

// Game state management
export class GameState {
    constructor(canvas) {
        this.canvas = canvas;
        
        // Game state flags
        this.gameStarted = false;
        this.paused = false;
        this.gameOver = false;
        this.win = false;
        this.levelComplete = false;
        this.levelCompleteAnimationTime = 0;
        
        // Level and score
        this.currentLevel = 1;
        this.score = 0;
        
        // Game entities arrays
        this.bullets = [];
        this.enemies = [];
        this.particles = [];
        
        // Enemy movement
        this.enemyDirection = 1;
        this.enemySpeed = 2;
        
        // Fire rate control
        this.lastFireTime = 0;
        this.fireCooldown = 250; // ms
    }

    reset() {
        this.gameStarted = false;
        this.paused = false;
        this.gameOver = false;
        this.win = false;
        this.levelComplete = false;
        this.levelCompleteAnimationTime = 0;
        this.currentLevel = 1;
        this.score = 0;
        this.bullets.length = 0;
        this.enemies.length = 0;
        this.particles.length = 0;
        this.enemyDirection = 1;
    }

    initEnemies() {
        this.enemies.length = 0;
        const levelConfig = LEVELS[this.currentLevel];
        if (levelConfig && levelConfig.enemies) {
            for (const pos of levelConfig.enemies) {
                this.enemies.push(new Enemy(pos.x, pos.y));
            }
        }
    }

    updateEnemies(player, onGameOver) {
        // Find leftmost and rightmost enemy
        let leftmost = Infinity;
        let rightmost = -Infinity;
        for (const enemy of this.enemies) {
            if (enemy.x < leftmost) leftmost = enemy.x;
            if (enemy.x + enemy.width > rightmost) rightmost = enemy.x + enemy.width;
        }
        
        let edgeHit = false;
        
        // Check for edge collision
        if (rightmost + this.enemySpeed * this.enemyDirection > this.canvas.width - 20) {
            this.enemyDirection = -1;
            edgeHit = true;
        }
        if (leftmost + this.enemySpeed * this.enemyDirection < 20) {
            this.enemyDirection = 1;
            edgeHit = true;
        }
        
        // Move all enemies
        for (const enemy of this.enemies) {
            enemy.x += this.enemySpeed * this.enemyDirection;
            
            // Check collision with player
            if (player.checkCollisionWithEnemy(enemy)) {
                this.gameOver = true;
                onGameOver();
            }
        }
        
        // If edge was hit, move all enemies down
        if (edgeHit) {
            for (const enemy of this.enemies) {
                enemy.y += 24;
            }
        }
    }

    updateBullets(onEnemyDestroyed) {
        // Update and remove off-screen bullets
        for (let i = this.bullets.length - 1; i >= 0; i--) {
            this.bullets[i].update();
            
            if (this.bullets[i].isOffScreen()) {
                this.bullets.splice(i, 1);
                continue;
            }
            
            // Check collision with enemies
            for (let j = this.enemies.length - 1; j >= 0; j--) {
                const b = this.bullets[i];
                const e = this.enemies[j];
                
                if (b.checkCollision(e)) {
                    // Remove enemy and bullet
                    this.enemies.splice(j, 1);
                    this.bullets.splice(i, 1);
                    this.score += 100;
                    
                    // Call callback for explosion effects and sound
                    onEnemyDestroyed(e.x + e.width / 2, e.y + e.height / 2);
                    break;
                }
            }
        }
    }

    updateParticles() {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            this.particles[i].update();
            if (this.particles[i].isDead()) {
                this.particles.splice(i, 1);
            }
        }
    }

    canFire() {
        const now = Date.now();
        if (now - this.lastFireTime > this.fireCooldown) {
            this.lastFireTime = now;
            return true;
        }
        return false;
    }

    drawUI(ctx) {
        // Draw border
        ctx.strokeStyle = '#0ff';
        ctx.lineWidth = 4;
        ctx.strokeRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw score and level
        ctx.save();
        ctx.font = '28px Orbitron, Arial';
        ctx.fillStyle = 'white';
        ctx.textAlign = 'left';
        ctx.fillText('Score: ' + this.score, 32, 40);
        ctx.textAlign = 'right';
        ctx.fillText('Level: ' + this.currentLevel, this.canvas.width - 32, 40);
        ctx.restore();
    }

    drawLevelComplete(ctx) {
        ctx.save();
        
        // Pulsing animation
        const pulse = Math.sin(this.levelCompleteAnimationTime * 0.1) * 0.3 + 0.7;
        
        // Semi-transparent overlay
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Level complete text with glow
        ctx.font = '56px Orbitron, Arial';
        ctx.textAlign = 'center';
        ctx.shadowColor = '#0ff';
        ctx.shadowBlur = 20 * pulse;
        ctx.fillStyle = '#0ff';
        ctx.fillText('LEVEL ' + this.currentLevel + ' COMPLETE!', this.canvas.width / 2, this.canvas.height / 2 - 40);
        
        // Stars animation around the text
        for (let i = 0; i < 8; i++) {
            const angle = (i / 8) * Math.PI * 2 + this.levelCompleteAnimationTime * 0.05;
            const distance = 150 + Math.sin(this.levelCompleteAnimationTime * 0.08 + i) * 20;
            const x = this.canvas.width / 2 + Math.cos(angle) * distance;
            const y = this.canvas.height / 2 - 40 + Math.sin(angle) * distance;
            const starSize = 3 + Math.sin(this.levelCompleteAnimationTime * 0.1 + i) * 2;
            
            ctx.shadowBlur = 15;
            ctx.shadowColor = '#ff0';
            ctx.fillStyle = '#ff0';
            ctx.beginPath();
            ctx.arc(x, y, starSize, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // Continue instruction with blinking effect
        const blink = Math.sin(this.levelCompleteAnimationTime * 0.15) > 0 ? 1 : 0.3;
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#fff';
        ctx.font = '28px Orbitron, Arial';
        ctx.fillStyle = `rgba(255, 255, 255, ${blink})`;
        ctx.fillText('Press SPACEBAR to Continue', this.canvas.width / 2, this.canvas.height / 2 + 60);
        
        ctx.restore();
    }

    drawGameOver(ctx) {
        ctx.save();
        ctx.font = '48px Orbitron, Arial';
        ctx.fillStyle = 'white';
        ctx.textAlign = 'center';
        ctx.fillText('Game Over', this.canvas.width / 2, this.canvas.height / 2);
        ctx.font = '28px Orbitron, Arial';
        ctx.fillText('Press R to Restart', this.canvas.width / 2, this.canvas.height / 2 + 48);
        ctx.restore();
    }

    drawWin(ctx) {
        ctx.save();
        ctx.font = '48px Orbitron, Arial';
        ctx.fillStyle = '#0f0';
        ctx.textAlign = 'center';
        ctx.fillText('You Win!', this.canvas.width / 2, this.canvas.height / 2);
        ctx.font = '28px Orbitron, Arial';
        ctx.fillStyle = 'white';
        ctx.fillText('Press R to Restart', this.canvas.width / 2, this.canvas.height / 2 + 48);
        ctx.restore();
    }
}
