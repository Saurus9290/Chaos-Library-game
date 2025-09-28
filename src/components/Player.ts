import { Component } from '../core/Component';
import { InputManager } from '../core/InputManager';
import { Transform } from './Transform';
import { BookCarrier } from './BookCarrier';
import { Entity } from '../core/Entity';
import { EntityManager } from '../core/EntityManager';
import { Book } from './Book';
import { Bookshelf } from './Bookshelf';
import { Game } from '../core/Game';

export class Player extends Component {
    private speed: number = 200; // pixels per second
    private input: InputManager;
    private transform?: Transform;
    private bookCarrier?: BookCarrier;
    private entityManager?: EntityManager;

    constructor(input: InputManager) {
        super();
        this.input = input;
    }

    public start(): void {
        // The entity property is set by the ECS when the component is added to an entity
        const entity = (this as any).entity as Entity;
        this.transform = entity.getComponent(Transform);
        this.bookCarrier = entity.getComponent(BookCarrier);
        this.entityManager = (this as any).entityManager as EntityManager;
    }

    public update(deltaTime: number): void {
        if (!this.transform || !this.entityManager) return;

        // Handle movement
        const moveX = (this.input.isKeyDown('d') || this.input.isKeyDown('ArrowRight') ? 1 : 0) + 
                     (this.input.isKeyDown('a') || this.input.isKeyDown('ArrowLeft') ? -1 : 0);
        
        const moveY = (this.input.isKeyDown('s') || this.input.isKeyDown('ArrowDown') ? 1 : 0) + 
                     (this.input.isKeyDown('w') || this.input.isKeyDown('ArrowUp') ? -1 : 0);

        // Normalize diagonal movement
        const length = Math.sqrt(moveX * moveX + moveY * moveY);
        const normalizedX = length > 0 ? moveX / length : 0;
        const normalizedY = length > 0 ? moveY / length : 0;

        // Update position
        this.transform.x += normalizedX * this.speed * deltaTime;
        this.transform.y += normalizedY * this.speed * deltaTime;

        // Keep player in bounds
        const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
        if (canvas) {
            this.transform.x = Math.max(0, Math.min(canvas.width - this.transform.width, this.transform.x));
            this.transform.y = Math.max(0, Math.min(canvas.height - this.transform.height, this.transform.y));
        }

        // Handle book interactions
        if (this.input.isKeyJustPressed('e') || this.input.isKeyJustPressed(' ')) {
            this.handleInteraction();
        }
    }
    
    private handleInteraction(): void {
        if (!this.entityManager || !this.bookCarrier || !this.transform) return;
        
        // Get the game instance to update score
        const game = (window as any).game as Game;
        if (!game) return;
        
        // Get all nearby entities
        const books = this.entityManager.getEntitiesWithComponent(Book);
        const bookshelves = this.entityManager.getEntitiesWithComponent(Bookshelf);
        
        // Try to interact with books first
        for (const { entity: bookEntity, component: book } of books) {
            const bookTransform = bookEntity.getComponent(Transform);
            if (!bookTransform) continue;
            
            // Check if book is in range
            const dx = this.transform.centerX - bookTransform.centerX;
            const dy = this.transform.centerY - bookTransform.centerY;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance <= this.bookCarrier.getPickupRadius()) {
                // Try to pick up the book if we're not carrying too many
                if (this.bookCarrier.canPickUpBook() && !book.isOnShelf) {
                    this.bookCarrier.pickUpBook(book);
                    
                    // Play pickup sound (if we had one)
                    // this.playSound('pickup');
                    
                    return; // Only pick up one book at a time
                }
            }
        }
        
        // If carrying books, try to put them on a shelf
        if (this.bookCarrier.getBookCount() > 0) {
            for (const { entity: shelfEntity, component: bookshelf } of bookshelves) {
                const shelfTransform = shelfEntity.getComponent(Transform);
                if (!shelfTransform) continue;
                
                // Check if shelf is in range
                const dx = this.transform.centerX - shelfTransform.centerX;
                const dy = this.transform.centerY - shelfTransform.centerY;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance <= this.bookCarrier.getDropRadius()) {
                    // Try to shelve all carried books
                    const carriedBooks = this.bookCarrier.getCarriedBooks();
                    let booksShelved = 0;
                    
                    for (const book of [...carriedBooks]) { // Create a copy of the array to avoid modification during iteration
                        if (bookshelf.canAddBook()) {
                            bookshelf.addBook(book);
                            this.bookCarrier.dropBook(book);
                            booksShelved++;
                            
                            // Award points for shelving a book
                            game.addScore(10);
                            
                            // Slightly reduce chaos when shelving books
                            game.getGameUI().updateChaos(-2);
                            
                            // Play shelving sound (if we had one)
                            // this.playSound('shelve');
                        }
                    }
                    
                    if (booksShelved > 0) {
                        // Visual feedback for successful shelving
                        this.showFloatingText(`+${booksShelved * 10}`, '#00FF00');
                        return;
                    }
                }
            }
        }
    }
    
    private showFloatingText(text: string, color: string): void {
        // This would show floating text at the player's position
        // In a real implementation, you might want to create a floating text entity
        console.log(`Floating text: ${text}`);
        
        // Example of how you might implement this:
        /*
        const floatingText = new Entity(this.entityManager.nextEntityId++);
        const transform = new Transform(this.transform!.x, this.transform!.y - 30, 100, 20);
        const textComponent = new TextComponent(text, color, 16);
        const lifetime = new LifetimeComponent(1); // 1 second lifetime
        
        floatingText.addComponent(transform);
        floatingText.addComponent(textComponent);
        floatingText.addComponent(lifetime);
        floatingText.addComponent(new MovementComponent(0, -30)); // Move up
        
        this.entityManager.addEntity(floatingText);
        */
    }
}
