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

function gameLoop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // Draw border for visual confirmation
    ctx.strokeStyle = '#0ff';
    ctx.lineWidth = 4;
    ctx.strokeRect(0, 0, canvas.width, canvas.height);

    updatePlayer();
    drawPlayer();

    // ...future game logic...
    requestAnimationFrame(gameLoop);
}

gameLoop();
