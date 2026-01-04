import { Component, OnInit, OnDestroy, ElementRef, ViewChild, signal } from '@angular/core';

@Component({
  selector: 'app-pipes-builtin-animation',
  template: `<div class="animation-container"><canvas #canvas></canvas></div>`,
  styles: [`.animation-container { width: 100%; height: 400px; display: flex; justify-content: center; align-items: center; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius: 8px; overflow: hidden; } canvas { max-width: 100%; max-height: 100%; }`]
})
export class PipesBuiltinAnimationCanvas implements OnInit, OnDestroy {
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
    ctx.fillText('Built-in Pipes Transform Data', 400, 50);

    const pipes = [
      { name: 'uppercase', input: 'hello', output: 'HELLO', y: 120 },
      { name: 'date', input: 'new Date()', output: 'Jan 1, 2025', y: 180 },
      { name: 'currency', input: '1234.56', output: '$1,234.56', y: 240 },
      { name: 'percent', input: '0.75', output: '75%', y: 300 }
    ];

    pipes.forEach((pipe, index) => {
      const pulse = Math.sin(time + index * 0.8) * 0.1 + 0.9;
      
      // Input
      ctx.fillStyle = '#3498DB';
      ctx.globalAlpha = pulse;
      ctx.fillRect(100, pipe.y, 180, 40);
      ctx.globalAlpha = 1;
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.strokeRect(100, pipe.y, 180, 40);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '14px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(pipe.input, 190, pipe.y + 25);

      // Pipe
      ctx.fillStyle = '#F39C12';
      ctx.fillRect(310, pipe.y, 180, 40);
      ctx.strokeRect(310, pipe.y, 180, 40);
      ctx.fillText(`| ${pipe.name}`, 400, pipe.y + 25);

      // Output
      ctx.fillStyle = '#2ECC71';
      ctx.fillRect(520, pipe.y, 180, 40);
      ctx.strokeRect(520, pipe.y, 180, 40);
      ctx.fillText(pipe.output, 610, pipe.y + 25);

      // Arrows
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(280, pipe.y + 20);
      ctx.lineTo(310, pipe.y + 20);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(490, pipe.y + 20);
      ctx.lineTo(520, pipe.y + 20);
      ctx.stroke();
    });

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '14px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Transform display values in templates', 400, 370);

    this.animationId.set(requestAnimationFrame(this.animate));
  };
}
