import { Game } from './core/Game';
import { Entity } from './core/Entity';
import { Transform } from './components/Transform';
import { Sprite } from './components/Sprite';
import { Player } from './components/Player';
import { Camera } from './components/Camera';
import { Book } from './components/Book';
import { Bookshelf } from './components/Bookshelf';
import { BookCarrier } from './components/BookCarrier';
import { BookSpawner } from './components/BookSpawner';

// Wait for the DOM to be fully loaded before starting the game
document.addEventListener('DOMContentLoaded', () => {
    // Get the canvas element and its 2D rendering context
    const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
    
    // Initialize the game with the canvas
    const game = new Game(canvas);
    // expose for components that reference window.game (e.g., Player)
    (window as any).game = game;
    
    // Create player entity and register its components with the EntityManager
    const player = new Entity(game.getEntityManager().nextEntityId++);
    const transform = new Transform(400, 300, 32, 32);
    const sprite = new Sprite('#ff0000', 1, 1);
    const playerController = new Player(game.getInputManager());
    const bookCarrier = new BookCarrier(5); // Can carry up to 5 books

    game.getEntityManager().addEntity(
        player,
        transform,
        sprite,
        playerController,
        bookCarrier
    );
    
    // Helper function to create bookshelves
    const createBookshelf = (game: any, x: number, y: number): void => {
        const bookshelf = new Entity(game.getEntityManager().nextEntityId++);
        const bsTransform = new Transform(x, y, Bookshelf.WIDTH, Bookshelf.HEIGHT);
        const bsSprite = new Sprite('#8B4513', 1, 0); // Brown color for bookshelves
        const bookshelfComp = new Bookshelf();

        game.getEntityManager().addEntity(
            bookshelf,
            bsTransform,
            bsSprite,
            bookshelfComp
        );
    };
    
    // Create bookshelves
    createBookshelf(game, 100, 100);
    createBookshelf(game, 600, 100);
    createBookshelf(game, 100, 400);
    createBookshelf(game, 600, 400);
    
    // Create book spawner
    const spawner = new BookSpawner(5, 20, { x: 0, y: 0, width: canvas.width, height: canvas.height });
    const spawnerEntity = new Entity(game.getEntityManager().nextEntityId++);
    game.getEntityManager().addEntity(spawnerEntity, spawner);
    
    // Set up camera
    const camera = new Camera(canvas.width, canvas.height, 1, 5);
    camera.setTarget(transform);

    // Add camera as a component to a new entity and register it
    const cameraEntity = new Entity(game.getEntityManager().nextEntityId++);
    game.getEntityManager().addEntity(cameraEntity, camera);
    
    
    // Start the game loop
    game.start();
    
    // Debug FPS counter
    const fpsCounter = document.getElementById('fps-counter') as HTMLElement;
    let lastTime = performance.now();
    let frames = 0;
    
    function updateFPS() {
        frames++;
        const now = performance.now();
        if (now - lastTime >= 1000) {
            fpsCounter.textContent = frames.toString();
            frames = 0;
            lastTime = now;
        }
        requestAnimationFrame(updateFPS);
    }
    
    updateFPS();
    
    // Handle window resize
    window.addEventListener('resize', () => {
        game.handleResize();
    });
});
