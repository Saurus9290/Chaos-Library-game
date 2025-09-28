import { Component } from '../core/Component';

export class Transform extends Component {
    public x: number;
    public y: number;
    public rotation: number;
    public scaleX: number;
    public scaleY: number;
    public width: number;
    public height: number;

    constructor(x: number = 0, y: number = 0, width: number = 32, height: number = 32) {
        super();
        this.x = x;
        this.y = y;
        this.rotation = 0;
        this.scaleX = 1;
        this.scaleY = 1;
        this.width = width;
        this.height = height;
    }

    public get centerX(): number {
        return this.x + this.width / 2;
    }

    public get centerY(): number {
        return this.y + this.height / 2;
    }

    public setPosition(x: number, y: number): void {
        this.x = x;
        this.y = y;
    }

    public move(x: number, y: number): void {
        this.x += x;
        this.y += y;
    }
}
