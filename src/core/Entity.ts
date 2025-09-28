import { Component } from './Component';

export class Entity {
    public id: number;
    private components: Map<string, Component> = new Map();
    public tag: string = '';
    public active: boolean = true;

    constructor(id: number) {
        this.id = id;
    }

    public addComponent(component: Component): void {
        this.components.set(component.constructor.name, component);
        // Back-reference so components can access their entity
        (component as any).entity = this;
    }

    public removeComponent(componentType: string): void {
        this.components.delete(componentType);
    }

    public getComponent<T extends Component>(componentClass: new (...args: any[]) => T): T | undefined {
        return this.components.get(componentClass.name) as T | undefined;
    }

    public hasComponent(componentClass: new (...args: any[]) => Component): boolean {
        return this.components.has(componentClass.name);
    }

    public update(deltaTime: number): void {
        if (!this.active) return;
        
        for (const component of this.components.values()) {
            if (typeof component.update === 'function') {
                component.update(deltaTime);
            }
        }
    }

    public destroy(): void {
        this.components.clear();
    }

    public static createWithComponents(
        id: number,
        ...components: Component[]
    ): Entity {
        const entity = new Entity(id);
        for (const component of components) {
            entity.addComponent(component);
        }
        return entity;
    }
}
