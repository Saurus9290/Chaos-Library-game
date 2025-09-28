import { Component } from '../core/Component';

export class GameUI extends Component {
    private score: number = 0;
    private chaosLevel: number = 0; // 0-100
    private maxChaos: number = 100;
    private canvas: HTMLCanvasElement;
    
    constructor(canvas: HTMLCanvasElement) {
        super();
        this.canvas = canvas;
    }
    
    public addScore(points: number): void {
        this.score += points;
    }
    
    public getScore(): number {
        return this.score;
    }
    
    public updateChaos(amount: number): void {
        this.chaosLevel = Math.max(0, Math.min(this.maxChaos, this.chaosLevel + amount));
    }
    
    public getChaosLevel(): number {
        return this.chaosLevel;
    }
    
    public render(context: CanvasRenderingContext2D): void {
        // Save the current context state
        context.save();
        
        // Draw score
        context.fillStyle = '#FFFFFF';
        context.font = '20px Arial';
        context.textAlign = 'left';
        context.fillText(`Score: ${this.score}`, 20, 40);
        
        // Draw chaos meter
        const barWidth = 200;
        const barHeight = 20;
        const barX = 20;
        const barY = 70;
        
        // Background
        context.fillStyle = '#333333';
        context.fillRect(barX, barY, barWidth, barHeight);
        
        // Chaos level
        const chaosWidth = (this.chaosLevel / this.maxChaos) * barWidth;
        const chaosColor = this.getChaosColor(this.chaosLevel / this.maxChaos);
        
        context.fillStyle = chaosColor;
        context.fillRect(barX, barY, chaosWidth, barHeight);
        
        // Border
        context.strokeStyle = '#FFFFFF';
        context.lineWidth = 2;
        context.strokeRect(barX, barY, barWidth, barHeight);
        
        // Text
        context.fillStyle = '#FFFFFF';
        context.font = '16px Arial';
        context.textAlign = 'center';
        context.fillText(
            `Chaos: ${Math.round(this.chaosLevel)}%`,
            barX + barWidth / 2,
            barY + barHeight / 2 + 5
        );
        
        // Restore the context state
        context.restore();
    }
    
    private getChaosColor(ratio: number): string {
        // Returns a color from green (0) to red (1)
        const hue = (1 - ratio) * 120; // 0 (red) to 120 (green)
        return `hsl(${hue}, 70%, 50%)`;
    }
}
