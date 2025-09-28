import { Entity } from './Entity';
import { EntityManager } from './EntityManager';
import { Transform } from '../components/Transform';
import { Sprite } from '../components/Sprite';
import { Book } from '../components/Book';
import { Bookshelf } from '../components/Bookshelf';

export class Renderer {
    private context: CanvasRenderingContext2D;
    private entityManager: EntityManager;
    private canvas: HTMLCanvasElement;

    constructor(context: CanvasRenderingContext2D, entityManager: EntityManager) {
        this.context = context;
        this.entityManager = entityManager;
        this.canvas = context.canvas;
    }

    public render(): void {
        // Clear the canvas
        this.context.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Gather entities that have a Sprite, then attach their Transform
        const spriteEntries = this.entityManager.getEntitiesWithComponent(Sprite);
        const renderables = spriteEntries
            .map(({ entity, component }) => {
                const transform = entity.getComponent(Transform);
                return transform ? { entity, sprite: component as Sprite, transform } : null;
            })
            .filter((x): x is { entity: Entity; sprite: Sprite; transform: Transform } => !!x);

        // Sort by layer (z-index)
        renderables.sort((a, b) => a.sprite.layer - b.sprite.layer);

        // Render each entity
        for (const { entity, sprite, transform } of renderables) {
            
            if (transform && sprite.visible) {
                // Save the current context state
                this.context.save();
                
                // Apply transformations
                this.context.translate(transform.x, transform.y);
                this.context.rotate(transform.rotation);
                
                // Special rendering for books
                const book = entity.getComponent(Book);
                if (book) {
                    this.renderBook(transform, sprite, book);
                } 
                // Special rendering for bookshelves
                else if (entity.hasComponent(Bookshelf)) {
                    this.renderBookshelf(transform, sprite, entity.getComponent(Bookshelf)!);
                }
                // Default rendering for other entities
                else {
                    sprite.render(
                        this.context,
                        0, // x and y are now handled by the transform
                        0,
                        transform.width,
                        transform.height
                    );
                }
                
                // Restore the context state
                this.context.restore();
                
                // Debug: Draw collision boxes
                if ((window as any).debugMode) {
                    this.context.strokeStyle = 'red';
                    this.context.strokeRect(transform.x, transform.y, transform.width, transform.height);
                }
            }
        }
    }
    
    private renderBook(transform: Transform, sprite: Sprite, book: Book): void {
        // Draw book cover
        this.context.fillStyle = '#8B4513';
        this.context.fillRect(0, 0, transform.width, transform.height);
        
        // Draw book spine
        this.context.fillStyle = '#5D2906';
        this.context.fillRect(0, 0, transform.width * 0.2, transform.height);
        
        // Draw book title
        this.context.fillStyle = '#FFFFFF';
        this.context.font = '8px Arial';
        this.context.textAlign = 'center';
        this.context.fillText('BOOK', transform.width / 2, transform.height / 2);
    }
    
    private renderBookshelf(transform: Transform, sprite: Sprite, bookshelf: Bookshelf): void {
        // Draw bookshelf frame
        this.context.fillStyle = '#5D2906';
        this.context.fillRect(0, 0, transform.width, transform.height);
        
        // Draw shelves
        const shelfCount = 4;
        const shelfHeight = transform.height / shelfCount;
        
        for (let i = 0; i < shelfCount; i++) {
            this.context.fillStyle = '#8B4513';
            this.context.fillRect(0, i * shelfHeight, transform.width, 5);
            
            // Draw books on this shelf
            const booksOnShelf = Math.min(bookshelf.getBookCount(), 5);
            const bookWidth = transform.width / (booksOnShelf + 1);
            
            for (let j = 0; j < booksOnShelf; j++) {
                this.context.fillStyle = `hsl(${j * 30}, 70%, 50%)`;
                this.context.fillRect(
                    j * bookWidth + 5,
                    i * shelfHeight + 5,
                    bookWidth - 10,
                    shelfHeight - 10
                );
            }
        }
    }

    public resize(width: number, height: number): void {
        this.canvas.width = width;
        this.canvas.height = height;
    }

    public getCanvas(): HTMLCanvasElement {
        return this.canvas;
    }

    public getContext(): CanvasRenderingContext2D {
        return this.context;
    }
}
