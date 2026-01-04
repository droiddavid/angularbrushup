import { Component, OnInit, OnDestroy, ElementRef, ViewChild, signal } from '@angular/core';

@Component({
  selector: 'app-directives-attribute-animation',
  template: `<div class="animation-container"><canvas #canvas></canvas></div>`,
  styles: [`.animation-container { width: 100%; height: 400px; display: flex; justify-content: center; align-items: center; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius: 8px; overflow: hidden; } canvas { max-width: 100%; max-height: 100%; }`]
})
export class DirectivesAttributeAnimationCanvas implements OnInit, OnDestroy {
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
    if (id !== null) cancelAnimationFrame(id);
  }

  private animate = () => {
    const ctx = this.ctx();
    if (!ctx) return;
    const canvas = this.canvasRef.nativeElement;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    this.time.update(t => t + 0.02);
    const time = this.time();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 24px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Attribute Directives - Modify Appearance', 400, 50);

    // Example elements with directives
    const examples = [
      { name: 'Default', x: 100, y: 150, directive: 'none', baseColor: '#95A5A6' },
      { name: 'ngClass', x: 300, y: 150, directive: 'class', baseColor: '#3498DB' },
      { name: 'ngStyle', x: 500, y: 150, directive: 'style', baseColor: '#E74C3C' }
    ];

    examples.forEach((ex, index) => {
      const pulse = Math.sin(time + index * 2) * 0.5 + 0.5;
      
      // Element box
      let color = ex.baseColor;
      let size = 100;
      
      if (ex.directive === 'class') {
        color = pulse > 0.5 ? '#2ECC71' : '#3498DB';
      } else if (ex.directive === 'style') {
        size = 100 + pulse * 20;
      }
      
      ctx.fillStyle = color;
      ctx.fillRect(ex.x, ex.y, size, size);
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.strokeRect(ex.x, ex.y, size, size);
      
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 14px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(ex.name, ex.x + size / 2, ex.y + size / 2);
      
      // Directive code
      ctx.font = '11px monospace';
      ctx.fillText(`[${ex.directive}]`, ex.x + size / 2, ex.y + size + 20);
    });

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '14px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Modify element properties without changing DOM structure', 400, 320);
    ctx.fillText('ngClass • ngStyle • custom attribute directives', 400, 360);

    this.animationId.set(requestAnimationFrame(this.animate));
  };
}
