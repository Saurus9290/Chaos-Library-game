export abstract class Component {
    public entityId: number = -1;
    public active: boolean = true;

    constructor() {}

    public update?(deltaTime: number): void;
    public start?(): void;
    public onDestroy?(): void;

    public destroy(): void {
        if (this.onDestroy) {
            this.onDestroy();
        }
        this.active = false;
    }
}
