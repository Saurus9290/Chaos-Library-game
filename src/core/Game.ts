import { InputManager } from './InputManager';
import { EntityManager } from './EntityManager';
import { Renderer } from './Renderer';
import { GameUI } from '../components/GameUI';
import { Book } from '../components/Book';

export class Game {
    private canvas: HTMLCanvasElement;
    private ctx: CanvasRenderingContext2D;
    private lastTime: number = 0;
    private isRunning: boolean = false;
    private gameUI: GameUI;
    private gameOver: boolean = false;
    private chaosIncreaseRate: number = 0.1; // Chaos increase per second
    private inputManager: InputManager;
    private entityManager: EntityManager;
    private renderer: Renderer;

    constructor(canvas: HTMLCanvasElement) {
        this.canvas = canvas;
        const context = canvas.getContext('2d');
        if (!context) {
            throw new Error('Could not get 2D rendering context');
        }
        this.ctx = context;
        
        // Initialize core systems
        this.inputManager = new InputManager();
        this.entityManager = new EntityManager();
        this.renderer = new Renderer(this.ctx, this.entityManager);
        this.gameUI = new GameUI(canvas);
        
        // Set up event listeners
        this.setupEventListeners();
    }
    
    private setupEventListeners(): void {
        // Input handling
        window.addEventListener('keydown', (e) => this.inputManager.handleKeyDown(e));
        window.addEventListener('keyup', (e) => this.inputManager.handleKeyUp(e));
        
        // Mouse/Touch handling
        this.canvas.addEventListener('mousedown', (e) => this.inputManager.handleMouseDown(e));
        this.canvas.addEventListener('mousemove', (e) => this.inputManager.handleMouseMove(e));
        this.canvas.addEventListener('mouseup', (e) => this.inputManager.handleMouseUp(e));
        
        // Touch support
        this.canvas.addEventListener('touchstart', (e) => this.inputManager.handleTouchStart(e), { passive: false });
        this.canvas.addEventListener('touchmove', (e) => this.inputManager.handleTouchMove(e), { passive: false });
        this.canvas.addEventListener('touchend', (e) => this.inputManager.handleTouchEnd(e));
    }
    
    public start(): void {
        if (this.isRunning) return;
        
        this.isRunning = true;
        this.lastTime = performance.now();
        
        // Initialize game state
        this.init();
        
        // Start the game loop
        requestAnimationFrame(this.gameLoop.bind(this));
    }
    
    private init(): void {
        // Initialize game state, entities, etc.
        console.log('Game initialized');
    }
    
    private gameLoop(timestamp: number): void {
        // Calculate delta time (time since last frame in seconds)
        const deltaTime = (timestamp - this.lastTime) / 1000;
        this.lastTime = timestamp;
        
        // Update game state
        this.update(deltaTime);
        
        // Render the game
        this.render();
        
        // Check for restart
        if (this.gameOver && this.inputManager.isKeyJustPressed('r')) {
            this.restart();
        }
        
        // Continue the game loop
        if (this.isRunning) {
            requestAnimationFrame(this.gameLoop.bind(this));
        }
    }
    
    private update(deltaTime: number): void {
        if (this.gameOver) return;
        
        // Update input
        this.inputManager.update();
        
        // Update game state
        this.entityManager.update(deltaTime);
        
        // Update chaos level
        this.updateChaos(deltaTime);
        
        // Check for game over condition
        if (this.gameUI.getChaosLevel() >= 100) {
            this.gameOver = true;
            console.log('Game Over!');
        }
    }
    
    private updateChaos(deltaTime: number): void {
        // Increase chaos over time
        this.gameUI.updateChaos(this.chaosIncreaseRate * deltaTime);
        
        // Additional chaos from unshelved books
        const books = this.entityManager.getEntitiesWithComponent(Book);
        const unshelvedBooks = books.filter(({ component }) => !component.isOnShelf).length;
        
        // More unshelved books = faster chaos increase
        this.gameUI.updateChaos(unshelvedBooks * 0.01 * deltaTime);
    }
    
    public addScore(points: number): void {
        if (this.gameOver) return;
        this.gameUI.addScore(points);
    }
    
    public getGameUI(): GameUI {
        return this.gameUI;
    }
    
    public isGameOver(): boolean {
        return this.gameOver;
    }
    
    private render(): void {
        // Clear the canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Render the game
        this.renderer.render();
        
        // Render UI
        this.gameUI.render(this.ctx);
        
        // Render game over screen if needed
        if (this.gameOver) {
            this.renderGameOver();
        }
    }
    
    private renderGameOver(): void {
        // Dark overlay
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Game over text
        this.ctx.fillStyle = '#FFFFFF';
        this.ctx.font = '48px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('GAME OVER', this.canvas.width / 2, this.canvas.height / 2 - 30);
        
        // Final score
        this.ctx.font = '24px Arial';
        this.ctx.fillText(
            `Final Score: ${this.gameUI.getScore()}`,
            this.canvas.width / 2,
            this.canvas.height / 2 + 30
        );
        
        // Restart prompt
        this.ctx.font = '20px Arial';
        this.ctx.fillText(
            'Press R to restart',
            this.canvas.width / 2,
            this.canvas.height / 2 + 80
        );
    }
    
    public handleResize(): void {
        // Handle window resize
        if (this.renderer) {
            this.renderer.resize(this.canvas.clientWidth, this.canvas.clientHeight);
        }
    }
    
    public stop(): void {
        this.isRunning = false;
    }
    
    public restart(): void {
        // Reset game state
        this.entityManager.clear();
        this.gameUI = new GameUI(this.canvas);
        this.gameOver = false;
        
        // Reinitialize the game
        this.init();
    }
    
    // Public getters
    public getEntityManager(): EntityManager {
        return this.entityManager;
    }
    
    public getInputManager(): InputManager {
        return this.inputManager;
    }
    
    public getRenderer(): Renderer | null {
        return this.renderer || null;
    }
}
