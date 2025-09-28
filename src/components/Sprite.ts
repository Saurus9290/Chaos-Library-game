import { Component } from '../core/Component';

type Color = string | CanvasGradient | CanvasPattern;

export class Sprite extends Component {
    public color: Color;
    public alpha: number;
    public visible: boolean;
    public layer: number; // Used for z-ordering

    constructor(color: Color = '#ffffff', alpha: number = 1, layer: number = 0) {
        super();
        this.color = color;
        this.alpha = alpha;
        this.visible = true;
        this.layer = layer;
    }

    public render(context: CanvasRenderingContext2D, x: number, y: number, width: number, height: number): void {
        if (!this.visible) return;
        
        context.save();
        context.globalAlpha = this.alpha;
        
        // Default rectangle rendering
        context.fillStyle = this.color;
        context.fillRect(x, y, width, height);
        
        context.restore();
    }
}
