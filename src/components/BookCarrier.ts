import { Component } from '../core/Component';
import { Book } from './Book';
import { Transform } from './Transform';
import { Entity } from '../core/Entity';

export class BookCarrier extends Component {
    private maxBooks: number;
    private carriedBooks: Book[] = [];
    private pickupRadius: number = 50; // Pixels
    private dropRadius: number = 60; // Pixels for dropping books on shelves
    
    constructor(maxBooks: number = 5) {
        super();
        this.maxBooks = maxBooks;
    }
    
    public update(deltaTime: number): void {
        // Update positions of carried books
        const transform = (this as any).entity?.getComponent(Transform);
        if (!transform) return;
        
        // Update positions of carried books to follow the carrier
        this.carriedBooks.forEach((book, index) => {
            const bookTransform = (book as any).entity?.getComponent(Transform);
            if (bookTransform) {
                // Position books in a line behind the carrier
                const offsetX = -20 - (index * 15);
                const offsetY = 10 - (index % 3) * 10;
                
                bookTransform.x = transform.x + offsetX;
                bookTransform.y = transform.y + offsetY;
            }
        });
    }
    
    public canPickUpBook(): boolean {
        return this.carriedBooks.length < this.maxBooks;
    }
    
    public pickUpBook(book: Book): boolean {
        if (!this.canPickUpBook() || book.isOnShelf) return false;
        
        book.pickUp();
        this.carriedBooks.push(book);
        return true;
    }
    
    public dropBook(book: Book): void {
        const index = this.carriedBooks.indexOf(book);
        if (index !== -1) {
            book.drop();
            this.carriedBooks.splice(index, 1);
            
            // Position the book near the player when dropped
            const transform = (book as any).entity?.getComponent(Transform);
            const playerTransform = (this as any).entity?.getComponent(Transform);
            
            if (transform && playerTransform) {
                transform.x = playerTransform.x + 30;
                transform.y = playerTransform.y;
            }
        }
    }
    
    public dropAllBooks(): void {
        this.carriedBooks.forEach(book => this.dropBook(book));
    }
    
    public getCarriedBooks(): Book[] {
        return [...this.carriedBooks];
    }
    
    public getBookCount(): number {
        return this.carriedBooks.length;
    }
    
    public getPickupRadius(): number {
        return this.pickupRadius;
    }
    
    public getDropRadius(): number {
        return this.dropRadius;
    }
    
    public isInRange(entity: Entity, target: Entity, range: number): boolean {
        const transform1 = entity.getComponent(Transform);
        const transform2 = target.getComponent(Transform);
        
        if (!transform1 || !transform2) return false;
        
        const dx = transform1.centerX - transform2.centerX;
        const dy = transform1.centerY - transform2.centerY;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        return distance <= range;
    }
}
