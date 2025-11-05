// Player class
export class Player {
    constructor(canvasWidth, canvasHeight) {
        this.width = 48;
        this.height = 32;
        this.x = canvasWidth / 2 - this.width / 2;
        this.y = canvasHeight - 40;
        this.color = '#0f0';
        this.canvasWidth = canvasWidth;
    }

    update(keys) {
        const speed = 6;
        if (keys.left) {
            this.x -= speed;
        }
        if (keys.right) {
            this.x += speed;
        }
        // Boundary detection
        if (this.x < 0) this.x = 0;
        if (this.x + this.width > this.canvasWidth) {
            this.x = this.canvasWidth - this.width;
        }
    }

    draw(ctx) {
        const centerX = this.x + this.width / 2;
        const topY = this.y - 20;
        const bottomY = this.y + this.height;
        
        ctx.save();
        
        // Main ship body - sleek triangle cockpit
        ctx.fillStyle = '#0f0';
        ctx.beginPath();
        ctx.moveTo(centerX, topY);
        ctx.lineTo(this.x + 10, this.y + 10);
        ctx.lineTo(this.x + this.width - 10, this.y + 10);
        ctx.closePath();
        ctx.fill();
        
        // Main fuselage
        ctx.fillStyle = '#0d0';
        ctx.fillRect(this.x + 12, this.y + 10, this.width - 24, 15);
        
        // Wings
        ctx.fillStyle = '#0f0';
        ctx.beginPath();
        ctx.moveTo(this.x, this.y + 18);
        ctx.lineTo(this.x + 15, this.y + 12);
        ctx.lineTo(this.x + 15, this.y + 28);
        ctx.closePath();
        ctx.fill();
        
        ctx.beginPath();
        ctx.moveTo(this.x + this.width, this.y + 18);
        ctx.lineTo(this.x + this.width - 15, this.y + 12);
        ctx.lineTo(this.x + this.width - 15, this.y + 28);
        ctx.closePath();
        ctx.fill();
        
        // Engine exhausts
        ctx.fillStyle = '#0a0';
        ctx.fillRect(this.x + 16, this.y + 25, 6, 7);
        ctx.fillRect(this.x + this.width - 22, this.y + 25, 6, 7);
        
        // Engine glow
        ctx.fillStyle = '#0ff';
        ctx.shadowColor = '#0ff';
        ctx.shadowBlur = 10;
        ctx.fillRect(this.x + 18, this.y + 29, 2, 3);
        ctx.fillRect(this.x + this.width - 20, this.y + 29, 2, 3);
        
        // Cockpit window
        ctx.fillStyle = '#0ff';
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(centerX, this.y + 5, 4, 0, Math.PI * 2);
        ctx.fill();
        
        // Outer glow
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
        ctx.shadowColor = 'white';
        ctx.shadowBlur = 15;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(centerX, topY);
        ctx.lineTo(this.x + 10, this.y + 10);
        ctx.lineTo(this.x, this.y + 18);
        ctx.lineTo(this.x + 15, this.y + 28);
        ctx.lineTo(this.x + 16, bottomY);
        ctx.lineTo(this.x + this.width - 16, bottomY);
        ctx.lineTo(this.x + this.width - 15, this.y + 28);
        ctx.lineTo(this.x + this.width, this.y + 18);
        ctx.lineTo(this.x + this.width - 10, this.y + 10);
        ctx.lineTo(centerX, topY);
        ctx.closePath();
        ctx.stroke();
        
        ctx.restore();
    }

    reset(canvasWidth, canvasHeight) {
        this.x = canvasWidth / 2 - this.width / 2;
        this.y = canvasHeight - 40;
    }

    checkCollisionWithEnemy(enemy) {
        // Check collision with rectangle base
        const rectCollision = 
            enemy.x < this.x + this.width &&
            enemy.x + enemy.width > this.x &&
            enemy.y < this.y + this.height &&
            enemy.y + enemy.height > this.y;
        
        // Check collision with triangle tip (simplified triangle check)
        const triangleCollision = 
            enemy.x < this.x + this.width &&
            enemy.x + enemy.width > this.x &&
            enemy.y < this.y &&
            enemy.y + enemy.height > this.y - 20;
        
        return rectCollision || triangleCollision;
    }
}

// Bullet class
export class Bullet {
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

    isOffScreen() {
        return this.y + this.height < 0;
    }

    checkCollision(enemy) {
        return (
            this.x < enemy.x + enemy.width &&
            this.x + this.width > enemy.x &&
            this.y < enemy.y + enemy.height &&
            this.y + this.height > enemy.y
        );
    }
}

// Enemy class
export class Enemy {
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

// Particle class for explosion effects
export class Particle {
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
