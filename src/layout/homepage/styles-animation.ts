import { Component, OnInit, OnDestroy, ElementRef, ViewChild, signal } from '@angular/core';

@Component({
  selector: 'app-styles-animation',
  template: `
    <div class="animation-container">
      <canvas #canvas></canvas>
    </div>
  `,
  styles: [`
    .animation-container {
      width: 100%;
      height: 400px;
      display: flex;
      justify-content: center;
      align-items: center;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border-radius: 8px;
      overflow: hidden;
    }

    canvas {
      max-width: 100%;
      max-height: 100%;
    }
  `]
})
export class StylesAnimationCanvas implements OnInit, OnDestroy {
  @ViewChild('canvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;
  
  private animationId = signal<number | null>(null);
  private ctx = signal<CanvasRenderingContext2D | null>(null);
  private time = signal<number>(0);

  ngOnInit() {
    const canvas = this.canvasRef.nativeElement;
    canvas.width = 800;
    canvas.height = 400;
    
    const context = canvas.getContext('2d');
    if (context) {
      this.ctx.set(context);
      this.animate();
    }
  }

  ngOnDestroy() {
    const id = this.animationId();
    if (id !== null) {
      cancelAnimationFrame(id);
    }
  }

  private animate = () => {
    const ctx = this.ctx();
    if (!ctx) return;

    const canvas = this.canvasRef.nativeElement;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Update time
    this.time.update(t => t + 0.03);
    const time = this.time();

    // Draw title
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 24px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Component Styling', canvas.width / 2, 50);

    // Style layers
    const layers = [
      { name: 'Global Styles', y: 100, color: '#FF6B6B', width: 700 },
      { name: 'Component Styles', y: 170, color: '#4ECDC4', width: 500 },
      { name: 'Inline Styles', y: 240, color: '#45B7D1', width: 300 },
      { name: 'Style Bindings', y: 310, color: '#F7B801', width: 150 }
    ];

    // Draw style layers with cascading effect
    layers.forEach((layer, index) => {
      const offset = Math.sin(time + index * 0.5) * 10;
      const alpha = 0.3 + (index / layers.length) * 0.5;

      ctx.globalAlpha = alpha;
      ctx.fillStyle = layer.color;
      
      const x = (canvas.width - layer.width) / 2;
      ctx.fillRect(x + offset, layer.y, layer.width, 50);

      // Draw layer name
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '16px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(layer.name, canvas.width / 2, layer.y + 30);

      // Draw specificity indicator
      ctx.font = '12px Arial';
      const specificity = '●'.repeat(index + 1);
      ctx.fillText(specificity, canvas.width / 2, layer.y + 15);
    });

    // Draw view encapsulation visualization
    ctx.globalAlpha = 0.2;
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    
    // Emulated encapsulation boundary
    const boundaryPulse = Math.sin(time * 2) * 5;
    ctx.strokeRect(150 + boundaryPulse, 160, 500, 70);
    
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;

    // Draw CSS properties flowing
    const properties = ['color', 'margin', 'padding', 'display', 'flex'];
    properties.forEach((prop, index) => {
      const x = 200 + index * 100;
      const y = 130 + Math.sin(time + index) * 10;
      const alpha = (Math.sin(time + index * 0.5) + 1) / 2;

      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#FFD700';
      ctx.font = '12px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(prop, x, y);
    });

    // Draw style binding symbols
    const symbols = [
      { text: '[style.color]', x: 150, y: 380 },
      { text: '[class.active]', x: 350, y: 380 },
      { text: '[ngClass]', x: 550, y: 380 }
    ];

    ctx.globalAlpha = 1;
    symbols.forEach((symbol, index) => {
      const pulse = Math.sin(time + index * 0.7);
      ctx.fillStyle = pulse > 0 ? '#98D8C8' : '#FFA07A';
      ctx.font = '14px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(symbol.text, symbol.x, symbol.y);
    });

    // Draw description
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '12px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('View Encapsulation & Style Precedence', canvas.width / 2, 365);

    this.animationId.set(requestAnimationFrame(this.animate));
  };
}
