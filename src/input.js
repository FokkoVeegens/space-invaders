// Input state
export const keys = {
    left: false,
    right: false
};

// Setup input handlers
export function setupInputHandlers(gameCallbacks) {
    document.addEventListener('keydown', (e) => {
        // Allow Enter key to start game from menu
        if (!gameCallbacks.isGameStarted() && e.key === 'Enter') {
            gameCallbacks.startGame();
            return;
        }
        
        if (!gameCallbacks.isGameStarted()) return;
        
        if (gameCallbacks.isPaused() && e.key.toLowerCase() !== 'p' && e.key.toLowerCase() !== 'q') return;
        
        if (e.code === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
            keys.left = true;
        }
        if (e.code === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
            keys.right = true;
        }
        
        // Spacebar fires bullet or continues to next level
        if (e.code === 'Space') {
            gameCallbacks.onSpacePress();
        }
        
        // R to restart after game over or win
        if (e.key === 'r' || e.key === 'R') {
            gameCallbacks.onRestartPress();
        }
        
        // P to pause/resume
        if (e.key === 'p' || e.key === 'P') {
            gameCallbacks.onPausePress();
        }
        
        // Q to abort game (only when paused)
        if (e.key === 'q' || e.key === 'Q') {
            gameCallbacks.onQuitPress();
        }
    });

    document.addEventListener('keyup', (e) => {
        if (!gameCallbacks.isGameStarted() || gameCallbacks.isPaused()) return;
        
        if (e.code === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
            keys.left = false;
        }
        if (e.code === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
            keys.right = false;
        }
    });
}
