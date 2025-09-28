import { Game } from './core/Game';

// Wait for the DOM to be fully loaded
document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
    if (!canvas) {
        console.error('Could not find game canvas');
        return;
    }

    // Create game instance
    const game = new Game(canvas);
    
    // Make game instance globally available for debugging
    (window as any).game = game;

    // FPS counter
    const fpsElement = document.getElementById('fps') as HTMLElement;
    let lastTime = performance.now();
    let frames = 0;
    
    function updateFPS() {
        frames++;
        const now = performance.now();
        const delta = now - lastTime;
        
        if (delta >= 1000) {
            const fps = Math.round((frames * 1000) / delta);
            fpsElement.textContent = fps.toString();
            frames = 0;
            lastTime = now;
        }
        
        requestAnimationFrame(updateFPS);
    }
    
    // Start FPS counter
    updateFPS();

    // Handle window resize
    function handleResize() {
        // Keep the canvas at a fixed size for now
        // In a real game, you might want to implement proper scaling
        const container = document.getElementById('game-container');
        if (container) {
            const style = window.getComputedStyle(container);
            const width = parseInt(style.width || '800');
            const height = parseInt(style.height || '600');
            
            canvas.width = width;
            canvas.height = height;
            
            // Notify the game about the resize
            game.handleResize();
        }
    }
    
    // Initial resize
    handleResize();
    
    // Add resize event listener
    window.addEventListener('resize', handleResize);
    
    // Start the game
    console.log('Starting Chaos Library...');
});
