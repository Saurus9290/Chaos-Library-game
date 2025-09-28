import { Component } from '../core/Component';
import { Transform } from './Transform';

export class Camera extends Component {
    public x: number;
    public y: number;
    public width: number;
    public height: number;
    public zoom: number;
    public target?: Transform;
    public smoothness: number;

    constructor(width: number, height: number, zoom: number = 1, smoothness: number = 5) {
        super();
        this.x = 0;
        this.y = 0;
        this.width = width;
        this.height = height;
        this.zoom = zoom;
        this.smoothness = smoothness;
    }

    public setTarget(target: Transform): void {
        this.target = target;
    }

    public update(deltaTime: number): void {
        if (!this.target) return;

        // Calculate the target position (centered on the target)
        const targetX = this.target.x + this.target.width / 2 - this.width / 2 / this.zoom;
        const targetY = this.target.y + this.target.height / 2 - this.height / 2 / this.zoom;

        // Smoothly interpolate the camera position
        const smoothFactor = 1 - Math.exp(-this.smoothness * deltaTime);
        this.x += (targetX - this.x) * smoothFactor;
        this.y += (targetY - this.y) * smoothFactor;
    }

    public worldToScreen(x: number, y: number): { x: number, y: number } {
        return {
            x: (x - this.x) * this.zoom,
            y: (y - this.y) * this.zoom
        };
    }

    public screenToWorld(x: number, y: number): { x: number, y: number } {
        return {
            x: x / this.zoom + this.x,
            y: y / this.zoom + this.y
        };
    }
}
