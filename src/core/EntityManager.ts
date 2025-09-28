import { Entity } from './Entity';
import { Component } from './Component';

type ComponentClass<T extends Component> = new (...args: any[]) => T;

export class EntityManager {
    private entities: Entity[] = [];
    private components = new Map<string, Component[]>();
    public nextEntityId = 0;

    public createEntity(...components: Component[]): Entity {
        return this.addEntity(new Entity(this.nextEntityId++), ...components);
    }
    
    public addEntity(entity: Entity, ...components: Component[]): Entity {
        this.entities.push(entity);
        
        for (const component of components) {
            this.addComponent(entity, component);
        }
        
        // Call start on all components attached to this entity
        const entityComponents = this.getEntityComponents(entity.id);
        for (const c of entityComponents) {
            if (typeof c.start === 'function') {
                c.start();
            }
        }
        
        return entity;
    }
    
    public addComponent(entity: Entity, component: Component): void {
        component.entityId = entity.id;
        const componentType = component.constructor.name;
        
        if (!this.components.has(componentType)) {
            this.components.set(componentType, []);
        }
        
        this.components.get(componentType)!.push(component);
        entity.addComponent(component);
        // Back-reference so components can access the manager
        (component as any).entityManager = this;

        // Initialize the component if it defines start
        if (typeof component.start === 'function') {
            component.start();
        }
    }
    

    public removeEntity(entity: Entity): void {
        const index = this.entities.findIndex(e => e.id === entity.id);
        if (index !== -1) {
            this.entities.splice(index, 1);
            
            // Remove all components associated with this entity
            for (const [componentType, components] of this.components.entries()) {
                const componentIndex = components.findIndex(c => c.entityId === entity.id);
                if (componentIndex !== -1) {
                    components.splice(componentIndex, 1);
                }
            }
        }
    }


    public removeComponent<T extends Component>(entity: Entity, componentClass: ComponentClass<T>): void {
        const componentType = componentClass.name;
        const components = this.components.get(componentType) || [];
        const componentIndex = components.findIndex(c => c.entityId === entity.id);
        
        if (componentIndex !== -1) {
            components.splice(componentIndex, 1);
            entity.removeComponent(componentType);
        }
    }

    public getComponents<T extends Component>(componentClass: ComponentClass<T>): T[] {
        const componentType = componentClass.name;
        return (this.components.get(componentType) || []) as T[];
    }

    public getEntityComponents(entityId: number): Component[] {
        const entityComponents: Component[] = [];
        
        for (const components of this.components.values()) {
            const component = components.find(c => c.entityId === entityId);
            if (component) {
                entityComponents.push(component);
            }
        }
        
        return entityComponents;
    }

    public getEntitiesWithComponent<T extends Component>(
        componentClass: ComponentClass<T>
    ): { entity: Entity; component: T }[] {
        const componentType = componentClass.name;
        const components = this.components.get(componentType) || [];
        
        return components.map(component => ({
            entity: this.entities.find(e => e.id === component.entityId)!,
            component: component as T
        })).filter(item => item.entity !== undefined);
    }

    public update(deltaTime: number): void {
        // Update all entities
        for (const entity of this.entities) {
            entity.update(deltaTime);
        }
        
        // Update all components that have an update method
        for (const components of this.components.values()) {
            for (const component of components) {
                if (typeof component.update === 'function') {
                    component.update(deltaTime);
                }
            }
        }
    }

    public clear(): void {
        this.entities = [];
        this.components.clear();
        this.nextEntityId = 0;
    }
}
