import { Component, OnInit, OnDestroy, ElementRef, ViewChild, signal } from '@angular/core';

@Component({
  selector: 'app-pipes-custom-animation',
  template: `<div class="animation-container"><canvas #canvas></canvas></div>`,
  styles: [`.animation-container { width: 100%; height: 400px; display: flex; justify-content: center; align-items: center; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius: 8px; overflow: hidden; } canvas { max-width: 100%; max-height: 100%; }`]
})
export class PipesCustomAnimationCanvas implements OnInit, OnDestroy {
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
    ctx.fillText('Custom Pipe Creation', 400, 50);

    // Pipe decorator
    ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.fillRect(100, 100, 600, 140);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '14px monospace';
    ctx.textAlign = 'left';
    ctx.fillText("@Pipe({ name: 'exponential' })", 120, 130);
    ctx.fillText('export class ExponentialPipe {', 120, 150);
    ctx.fillText('  transform(value: number, exp: number) {', 120, 170);
    ctx.fillText('    return Math.pow(value, exp);', 120, 190);
    ctx.fillText('  }', 120, 210);
    ctx.fillText('}', 120, 230);

    // Usage example
    const input = 2;
    const exponent = Math.floor((Math.sin(time * 0.5) + 1) * 2) + 1;
    const output = Math.pow(input, exponent);

    ctx.font = '18px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`{{ ${input} | exponential:${exponent} }}`, 400, 280);

    ctx.font = 'bold 32px Arial';
    ctx.fillStyle = '#F1C40F';
    ctx.fillText(`= ${output}`, 400, 320);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '14px Arial';
    ctx.fillText('Create reusable transformation logic', 400, 370);

    this.animationId.set(requestAnimationFrame(this.animate));
  };
}
