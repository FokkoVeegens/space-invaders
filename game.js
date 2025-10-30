const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

function gameLoop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // Draw border for visual confirmation
    ctx.strokeStyle = '#0ff';
    ctx.lineWidth = 4;
    ctx.strokeRect(0, 0, canvas.width, canvas.height);
    // ...future game logic...
    requestAnimationFrame(gameLoop);
}

gameLoop();
