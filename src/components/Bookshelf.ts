import { Component } from '../core/Component';
import { Book } from './Book';
import { Transform } from './Transform';

export class Bookshelf extends Component {
    public static readonly WIDTH = 64;
    public static readonly HEIGHT = 128;
    public static readonly CAPACITY = 10;
    
    private books: Book[] = [];
    private maxBooks: number;
    
    constructor(maxBooks: number = Bookshelf.CAPACITY) {
        super();
        this.maxBooks = maxBooks;
    }
    
    public canAddBook(): boolean {
        return this.books.length < this.maxBooks;
    }
    
    public addBook(book: Book): boolean {
        if (!this.canAddBook()) return false;
        
        book.shelve();
        this.books.push(book);
        return true;
    }
    
    public removeBook(book: Book): boolean {
        const index = this.books.indexOf(book);
        if (index !== -1) {
            this.books.splice(index, 1);
            book.drop();
            return true;
        }
        return false;
    }
    
    public getBookCount(): number {
        return this.books.length;
    }
    
    public getMaxBooks(): number {
        return this.maxBooks;
    }
    
    public isFull(): boolean {
        return this.books.length >= this.maxBooks;
    }
    
    public getEmptySlots(): number {
        return this.maxBooks - this.books.length;
    }
}
