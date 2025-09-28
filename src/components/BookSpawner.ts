import { Component } from '../core/Component';
import { Entity } from '../core/Entity';
import { EntityManager } from '../core/EntityManager';
import { Transform } from './Transform';
import { Sprite } from './Sprite';
import { Book } from './Book';

export class BookSpawner extends Component {
    private spawnInterval: number;
    private lastSpawnTime: number;
    private maxBooks: number;
    private currentBooks: number;
    private spawnArea: { x: number; y: number; width: number; height: number };
    
    constructor(
        spawnInterval: number = 5, // seconds
        maxBooks: number = 20,
        spawnArea: { x: number; y: number; width: number; height: number }
    ) {
        super();
        this.spawnInterval = spawnInterval;
        this.lastSpawnTime = 0;
        this.maxBooks = maxBooks;
        this.currentBooks = 0;
        this.spawnArea = spawnArea;
    }
    
    public update(deltaTime: number): void {
        const currentTime = performance.now() / 1000; // Convert to seconds
        
        if (currentTime - this.lastSpawnTime >= this.spawnInterval && this.currentBooks < this.maxBooks) {
            this.spawnBook();
            this.lastSpawnTime = currentTime;
        }
    }
    
    private spawnBook(): void {
        const entityManager = (this as any).entityManager as EntityManager;
        if (!entityManager) return;
        
        // Random position within spawn area
        const x = this.spawnArea.x + Math.random() * this.spawnArea.width;
        const y = this.spawnArea.y + Math.random() * this.spawnArea.height;
        
        const book = new Entity(entityManager.nextEntityId++);
        const transform = new Transform(x, y, Book.WIDTH, Book.HEIGHT);
        const sprite = new Sprite('#8B4513'); // Brown color for books
        const bookComponent = new Book();

        // Register all components so the EntityManager indexes them
        entityManager.addEntity(book, transform, sprite, bookComponent);
        this.currentBooks++;
    }
    
    public bookPickedUp(): void {
        this.currentBooks = Math.max(0, this.currentBooks - 1);
    }
    
    public bookShelved(): void {
        this.currentBooks = Math.max(0, this.currentBooks - 1);
    }
}
