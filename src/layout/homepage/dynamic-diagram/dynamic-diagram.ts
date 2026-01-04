import { Component, input, computed } from '@angular/core';
import { VisualDiagramData } from '../../../app/services/topics-data.service';

@Component({
  selector: 'app-dynamic-diagram',
  templateUrl: './dynamic-diagram.html',
  styleUrl: './dynamic-diagram.scss'
})
export class DynamicDiagram {
  readonly diagramData = input.required<VisualDiagramData>();
  readonly title = input<string>('Visual Diagram');

  protected readonly primaryColor = computed(() => this.diagramData().colorScheme[0] || '#4CAF50');
  protected readonly secondaryColor = computed(() => this.diagramData().colorScheme[1] || '#2196F3');
  protected readonly accentColor = computed(() => this.diagramData().colorScheme[2] || '#FF9800');

  protected readonly diagramType = computed(() => this.diagramData().type);
  protected readonly elements = computed(() => this.diagramData().elements);
  protected readonly connections = computed(() => this.diagramData().connections);
  
  protected readonly elementPositions = computed(() => {
    const elements = this.elements();
    return elements.map((_, i) => this.getElementPosition(i, elements.length));
  });

  protected getElementPosition(index: number, total: number): { x: number; y: number } {
    const type = this.diagramType();
    
    switch (type) {
      case 'flowchart':
        // Vertical flow
        return {
          x: 400,
          y: 100 + (index * 150)
        };
      
      case 'hierarchy':
        // Tree structure
        const level = Math.floor(index / 3);
        const posInLevel = index % 3;
        return {
          x: 200 + (posInLevel * 200),
          y: 100 + (level * 150)
        };
      
      case 'timeline':
        // Horizontal timeline
        const spacing = 700 / Math.max(1, total - 1);
        return {
          x: 50 + (index * spacing),
          y: 200
        };
      
      case 'comparison':
        // Side by side
        const columns = Math.ceil(total / 2);
        const row = Math.floor(index / columns);
        const col = index % columns;
        return {
          x: 150 + (col * 300),
          y: 100 + (row * 200)
        };
      
      case 'process':
        // Circular process
        const angle = (index / total) * 2 * Math.PI;
        const radius = 150;
        return {
          x: 400 + Math.cos(angle) * radius,
          y: 250 + Math.sin(angle) * radius
        };
      
      case 'architecture':
        // Layered architecture
        const layers = Math.ceil(total / 2);
        const layer = Math.floor(index / 2);
        const inLayer = index % 2;
        return {
          x: 250 + (inLayer * 300),
          y: 80 + (layer * 120)
        };
      
      default:
        // Default grid layout
        const cols = Math.ceil(Math.sqrt(total));
        const r = Math.floor(index / cols);
        const c = index % cols;
        return {
          x: 150 + (c * 200),
          y: 100 + (r * 150)
        };
    }
  }

  protected getConnectionPath(connection: string, elementPositions: Array<{ x: number; y: number }>): string {
    // Parse connection format: "Element 1 -> Element 2: description"
    const parts = connection.split('->').map(p => p.trim());
    if (parts.length < 2) return '';

    const fromIndex = this.findElementIndex(parts[0]);
    const toMatch = parts[1].match(/^[^:]+/);
    const toIndex = toMatch ? this.findElementIndex(toMatch[0].trim()) : -1;

    if (fromIndex === -1 || toIndex === -1 || !elementPositions[fromIndex] || !elementPositions[toIndex]) {
      return '';
    }

    const from = elementPositions[fromIndex];
    const to = elementPositions[toIndex];

    // Create a smooth curve
    const midX = (from.x + to.x) / 2;
    const midY = (from.y + to.y) / 2;
    const controlX = midX + (to.y - from.y) * 0.3;
    const controlY = midY - (to.x - from.x) * 0.3;

    return `M ${from.x} ${from.y} Q ${controlX} ${controlY} ${to.x} ${to.y}`;
  }

  private findElementIndex(elementName: string): number {
    const elements = this.elements();
    return elements.findIndex(el => 
      el.toLowerCase().includes(elementName.toLowerCase()) ||
      elementName.toLowerCase().includes(el.split(':')[0].toLowerCase())
    );
  }

  protected getShortLabel(element: string): string {
    // Extract just the element name before colon
    return element.split(':')[0].trim();
  }

  protected getElementDescription(element: string): string {
    // Extract description after colon
    const parts = element.split(':');
    return parts.length > 1 ? parts.slice(1).join(':').trim() : '';
  }
}
