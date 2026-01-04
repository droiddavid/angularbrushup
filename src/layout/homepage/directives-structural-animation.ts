import { Component, OnInit, OnDestroy, ElementRef, ViewChild, signal } from '@angular/core';

@Component({
  selector: 'app-directives-structural-animation',
  template: `<div class="animation-container"><canvas #canvas></canvas></div>`,
  styles: [`.animation-container { width: 100%; height: 400px; display: flex; justify-content: center; align-items: center; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius: 8px; overflow: hidden; } canvas { max-width: 100%; max-height: 100%; }`]
})
export class DirectivesStructuralAnimationCanvas implements OnInit, OnDestroy {
  @ViewChild('canvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;
  private animationId = signal<number | null>(null);
  private ctx = signal<CanvasRenderingContext2D | null>(null);
  private time = signal<number>(0);
  private showElement = signal<boolean>(true);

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
    
    if (Math.floor(time) % 2 === 0) {
      this.showElement.set(true);
    } else {
      this.showElement.set(false);
    }
    const show = this.showElement();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 24px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Structural Directives - DOM Manipulation', 400, 50);

    // @if directive
    ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.fillRect(100, 100, 250, 80);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '14px monospace';
    ctx.textAlign = 'left';
    ctx.fillText('@if (show) {', 120, 130);
    ctx.fillText('  <div>Content</div>', 120, 150);
    ctx.fillText('}', 120, 170);

    // Controlled element
    if (show) {
      const fadeIn = Math.min((time % 2), 1);
      ctx.globalAlpha = fadeIn;
      ctx.fillStyle = '#4ECDC4';
      ctx.fillRect(100, 200, 250, 60);
      ctx.globalAlpha = 1;
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.strokeRect(100, 200, 250, 60);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 16px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('DOM Element', 225, 235);
    } else {
      ctx.strokeStyle = '#E74C3C';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.strokeRect(100, 200, 250, 60);
      ctx.setLineDash([]);
      ctx.fillStyle = '#E74C3C';
      ctx.font = '14px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('Removed from DOM', 225, 235);
    }

    // @for directive
    ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.fillRect(450, 100, 300, 80);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '14px monospace';
    ctx.textAlign = 'left';
    ctx.fillText('@for (item of items; track item) {', 470, 130);
    ctx.fillText('  <div>{{ item }}</div>', 470, 150);
    ctx.fillText('}', 470, 170);

    // List items
    const itemCount = Math.floor((Math.sin(time * 0.5) + 1) * 2) + 1;
    for (let i = 0; i < itemCount; i++) {
      ctx.fillStyle = '#F39C12';
      ctx.fillRect(450 + i * 90, 200, 80, 50);
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.strokeRect(450 + i * 90, 200, 80, 50);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '14px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(`Item ${i + 1}`, 490 + i * 90, 230);
    }

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '14px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Adds/removes elements from DOM', 225, 300);
    ctx.fillText(`Currently showing: ${itemCount} items`, 600, 300);
    ctx.fillText('@if • @for • @switch control DOM structure', 400, 360);

    this.animationId.set(requestAnimationFrame(this.animate));
  };
}
