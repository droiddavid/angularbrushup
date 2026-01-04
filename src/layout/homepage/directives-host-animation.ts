import { Component, OnInit, OnDestroy, ElementRef, ViewChild, signal } from '@angular/core';

@Component({
  selector: 'app-directives-host-animation',
  template: `<div class="animation-container"><canvas #canvas></canvas></div>`,
  styles: [`.animation-container { width: 100%; height: 400px; display: flex; justify-content: center; align-items: center; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius: 8px; overflow: hidden; } canvas { max-width: 100%; max-height: 100%; }`]
})
export class DirectivesHostAnimationCanvas implements OnInit, OnDestroy {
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
    ctx.fillText('Host Element Bindings', 400, 50);

    // Code example
    ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.fillRect(100, 100, 600, 120);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '13px monospace';
    ctx.textAlign = 'left';
    ctx.fillText('@Directive()', 120, 130);
    ctx.fillText('class MyDirective {', 120, 150);
    ctx.fillText('  host = {', 120, 170);
    ctx.fillText('    "[class.active]": "isActive",', 120, 190);
    ctx.fillText('  }', 120, 210);

    // Host element
    const isActive = Math.sin(time) > 0;
    ctx.fillStyle = isActive ? '#2ECC71' : '#95A5A6';
    ctx.fillRect(250, 250, 300, 90);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 3;
    ctx.strokeRect(250, 250, 300, 90);
    
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 18px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Host Element', 400, 285);
    ctx.font = '14px Arial';
    ctx.fillText(`class="${isActive ? 'active' : ''}"`, 400, 310);
    ctx.fillText(isActive ? 'Active State' : 'Inactive State', 400, 330);

    ctx.font = '14px Arial';
    ctx.fillText('Bind properties and events to host element', 400, 375);

    this.animationId.set(requestAnimationFrame(this.animate));
  };
}
