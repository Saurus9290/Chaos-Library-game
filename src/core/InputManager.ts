interface InputState {
    keys: { [key: string]: boolean };
    mouse: {
        x: number;
        y: number;
        buttons: { [button: number]: boolean };
    };
    touch: {
        active: boolean;
        x: number;
        y: number;
        identifier: number | null;
    };
}

export class InputManager {
    private state: InputState;
    private previousState: InputState;

    constructor() {
        this.state = {
            keys: {},
            mouse: {
                x: 0,
                y: 0,
                buttons: {}
            },
            touch: {
                active: false,
                x: 0,
                y: 0,
                identifier: null
            }
        };
        
        this.previousState = JSON.parse(JSON.stringify(this.state));
    }

    public handleKeyDown(event: KeyboardEvent): void {
        this.state.keys[event.key.toLowerCase()] = true;
    }

    public handleKeyUp(event: KeyboardEvent): void {
        this.state.keys[event.key.toLowerCase()] = false;
    }

    public handleMouseDown(event: MouseEvent): void {
        this.state.mouse.buttons[event.button] = true;
        this.updateMousePosition(event);
    }

    public handleMouseUp(event: MouseEvent): void {
        this.state.mouse.buttons[event.button] = false;
        this.updateMousePosition(event);
    }

    public handleMouseMove(event: MouseEvent): void {
        this.updateMousePosition(event);
    }

    public handleTouchStart(event: TouchEvent): void {
        event.preventDefault();
        const touch = event.touches[0];
        if (touch) {
            this.state.touch.active = true;
            this.state.touch.identifier = touch.identifier;
            this.updateTouchPosition(touch);
        }
    }

    public handleTouchMove(event: TouchEvent): void {
        event.preventDefault();
        if (this.state.touch.active) {
            const touch = Array.from(event.changedTouches).find(
                t => t.identifier === this.state.touch.identifier
            );
            if (touch) {
                this.updateTouchPosition(touch);
            }
        }
    }

    public handleTouchEnd(event: TouchEvent): void {
        if (this.state.touch.active) {
            const touch = Array.from(event.changedTouches).find(
                t => t.identifier === this.state.touch.identifier
            );
            if (touch) {
                this.state.touch.active = false;
                this.state.touch.identifier = null;
            }
        }
    }

    public isKeyDown(key: string): boolean {
        return this.state.keys[key] === true;
    }

    public isKeyJustPressed(key: string): boolean {
        return this.state.keys[key] === true && this.previousState.keys[key] !== true;
    }

    public isMouseButtonDown(button: number): boolean {
        return this.state.mouse.buttons[button] === true;
    }

    public isMouseButtonJustPressed(button: number): boolean {
        return this.state.mouse.buttons[button] === true && 
               this.previousState.mouse.buttons[button] !== true;
    }

    public getMousePosition(): { x: number, y: number } {
        return {
            x: this.state.mouse.x,
            y: this.state.mouse.y
        };
    }

    public isTouchActive(): boolean {
        return this.state.touch.active;
    }

    public getTouchPosition(): { x: number, y: number } | null {
        return this.state.touch.active ? {
            x: this.state.touch.x,
            y: this.state.touch.y
        } : null;
    }

    public update(): void {
        // Save the current state for the next frame
        this.previousState = JSON.parse(JSON.stringify(this.state));
    }

    private updateMousePosition(event: MouseEvent): void {
        const rect = (event.target as HTMLElement).getBoundingClientRect();
        this.state.mouse.x = event.clientX - rect.left;
        this.state.mouse.y = event.clientY - rect.top;
    }

    private updateTouchPosition(touch: Touch): void {
        const rect = (touch.target as HTMLElement).getBoundingClientRect();
        this.state.touch.x = touch.clientX - rect.left;
        this.state.touch.y = touch.clientY - rect.top;
    }
}
