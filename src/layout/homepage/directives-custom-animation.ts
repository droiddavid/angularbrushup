import { Component, OnInit, OnDestroy, ElementRef, ViewChild, signal } from '@angular/core';

@Component({
  selector: 'app-directives-custom-animation',
  template: `<div class="animation-container"><canvas #canvas></canvas></div>`,
  styles: [`.animation-container { width: 100%; height: 400px; display: flex; justify-content: center; align-items: center; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius: 8px; overflow: hidden; } canvas { max-width: 100%; max-height: 100%; }`]
})
export class DirectivesCustomAnimationCanvas implements OnInit, OnDestroy {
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
    ctx.fillText('Custom Directive Creation', 400, 50);

    // Directive decorator
    ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.fillRect(100, 100, 600, 140);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '14px monospace';
    ctx.textAlign = 'left';
    ctx.fillText("@Directive({ selector: '[appHighlight]' })", 120, 130);
    ctx.fillText('export class HighlightDirective {', 120, 150);
    ctx.fillText('  host = { "(mouseenter)": "onHover()", }', 120, 170);
    ctx.fillText('  onHover() { /* change color */ }', 120, 190);
    ctx.fillText('}', 120, 210);

    // Element with directive
    const hover = Math.sin(time * 2) > 0;
    ctx.fillStyle = hover ? '#F1C40F' : '#3498DB';
    const pulse = hover ? Math.sin(time * 8) * 10 : 0;
    ctx.fillRect(300 - pulse, 270 - pulse, 200 + pulse * 2, 80 + pulse * 2);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 3;
    ctx.strokeRect(300 - pulse, 270 - pulse, 200 + pulse * 2, 80 + pulse * 2);
    
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 16px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('<div appHighlight>', 400, 310);
    ctx.fillText(hover ? 'Hovered!' : 'Normal', 400, 330);

    ctx.font = '14px Arial';
    ctx.fillText('Create reusable behavior with custom directives', 400, 380);

    this.animationId.set(requestAnimationFrame(this.animate));
  };
}
