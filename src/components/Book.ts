import { Component } from '../core/Component';
import { Transform } from './Transform';

export class Book extends Component {
    public static readonly WIDTH = 16;
    public static readonly HEIGHT = 24;
    
    public isOnShelf: boolean;
    public isBeingCarried: boolean;
    public bookType: string; // Could be used for different book colors/types
    public value: number; // XP value when shelved
    
    constructor(bookType: string = 'red', value: number = 10) {
        super();
        this.isOnShelf = false;
        this.isBeingCarried = false;
        this.bookType = bookType;
        this.value = value;
    }
    
    public pickUp(): void {
        this.isBeingCarried = true;
        this.isOnShelf = false;
    }
    
    public drop(): void {
        this.isBeingCarried = false;
    }
    
    public shelve(): void {
        this.isOnShelf = true;
        this.isBeingCarried = false;
    }
}
