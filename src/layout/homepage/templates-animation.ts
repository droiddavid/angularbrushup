import { Component, OnInit, OnDestroy, ElementRef, ViewChild, signal } from '@angular/core';

@Component({
  selector: 'app-templates-animation',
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
export class TemplatesAnimationCanvas implements OnInit, OnDestroy {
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
    this.time.update(t => t + 0.02);
    const time = this.time();

    // Draw title
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 24px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Template Syntax & Directives', canvas.width / 2, 50);

    // Template elements with animation
    const elements = [
      { name: '@if', x: 150, y: 120, color: '#FF6B6B', symbol: '?' },
      { name: '@for', x: 300, y: 120, color: '#4ECDC4', symbol: '↻' },
      { name: '@switch', x: 450, y: 120, color: '#45B7D1', symbol: '⇄' },
      { name: 'binding', x: 600, y: 120, color: '#F7B801', symbol: '{}' },
      { name: 'event', x: 225, y: 240, color: '#98D8C8', symbol: '()' },
      { name: 'two-way', x: 375, y: 240, color: '#FFA07A', symbol: '[()]' },
      { name: 'pipe', x: 525, y: 240, color: '#E74C3C', symbol: '|' }
    ];

    // Draw elements with pulse effect
    elements.forEach((element, index) => {
      const pulsePhase = time + index * 0.5;
      const scale = 1 + Math.sin(pulsePhase) * 0.1;
      const alpha = 0.7 + Math.sin(pulsePhase) * 0.3;

      ctx.globalAlpha = alpha;
      
      // Draw element box
      ctx.fillStyle = element.color;
      ctx.beginPath();
      ctx.arc(element.x, element.y, 35 * scale, 0, Math.PI * 2);
      ctx.fill();

      // Draw symbol
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `bold ${28 * scale}px Arial`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(element.symbol, element.x, element.y);

      // Draw label
      ctx.globalAlpha = 1;
      ctx.font = '14px Arial';
      ctx.fillText(element.name, element.x, element.y + 50);
    });

    // Draw connecting lines showing template flow
    ctx.globalAlpha = 0.3;
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2;
    
    // Connect top row
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(elements[i].x + 35, elements[i].y);
      ctx.lineTo(elements[i + 1].x - 35, elements[i + 1].y);
      ctx.stroke();
    }

    // Draw data flowing through templates
    const flowParticles = 8;
    ctx.globalAlpha = 1;
    for (let i = 0; i < flowParticles; i++) {
      const particleTime = (time + i * 0.8) % (Math.PI * 2);
      const x = 400 + Math.cos(particleTime) * 200;
      const y = 180 + Math.sin(particleTime) * 80;

      const gradient = ctx.createRadialGradient(x, y, 0, x, y, 6);
      gradient.addColorStop(0, '#FFD700');
      gradient.addColorStop(1, 'rgba(255, 215, 0, 0)');
      
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x, y, 6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Draw description
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '14px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Angular Template Directives & Bindings', canvas.width / 2, 330);
    ctx.font = '12px Arial';
    ctx.fillText('Control flow, data binding, and event handling', canvas.width / 2, 350);

    this.animationId.set(requestAnimationFrame(this.animate));
  };
}
