import { Component, OnInit, OnDestroy, ElementRef, ViewChild, signal } from '@angular/core';

@Component({
  selector: 'app-pipes-async-animation',
  template: `<div class="animation-container"><canvas #canvas></canvas></div>`,
  styles: [`.animation-container { width: 100%; height: 400px; display: flex; justify-content: center; align-items: center; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius: 8px; overflow: hidden; } canvas { max-width: 100%; max-height: 100%; }`]
})
export class PipesAsyncAnimationCanvas implements OnInit, OnDestroy {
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
    ctx.fillText('Async Pipe - Automatic Subscription', 400, 50);

    // Observable source
    ctx.fillStyle = '#9B59B6';
    ctx.fillRect(100, 120, 150, 80);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2;
    ctx.strokeRect(100, 120, 150, 80);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 16px Arial';
    ctx.fillText('Observable', 175, 155);
    ctx.font = '12px monospace';
    ctx.fillText('data$', 175, 175);

    // Async pipe
    ctx.fillStyle = '#F39C12';
    ctx.fillRect(325, 120, 150, 80);
    ctx.strokeRect(325, 120, 150, 80);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 16px Arial';
    ctx.fillText('| async', 400, 155);
    ctx.font = '12px Arial';
    ctx.fillText('Subscribe', 400, 175);
    ctx.fillText('Unsubscribe', 400, 190);

    // Template display
    const value = Math.floor((Math.sin(time) + 1) * 50);
    ctx.fillStyle = '#2ECC71';
    ctx.fillRect(550, 120, 150, 80);
    ctx.strokeRect(550, 120, 150, 80);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 16px Arial';
    ctx.fillText('Template', 625, 145);
    ctx.font = 'bold 24px monospace';
    ctx.fillText(`${value}`, 625, 180);

    // Data flow arrows
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(250, 160);
    ctx.lineTo(325, 160);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(475, 160);
    ctx.lineTo(550, 160);
    ctx.stroke();

    // Flowing data particles
    const particleProgress = (time * 0.3) % 1;
    let particleX = 0;
    if (particleProgress < 0.5) {
      particleX = 250 + (particleProgress / 0.5) * 75;
    } else {
      particleX = 475 + ((particleProgress - 0.5) / 0.5) * 75;
    }
    const particleY = 160;
    
    ctx.fillStyle = '#F1C40F';
    ctx.beginPath();
    ctx.arc(particleX, particleY, 6, 0, Math.PI * 2);
    ctx.fill();

    // Usage example
    ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.fillRect(150, 240, 500, 80);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '14px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('{{ data$ | async }}', 400, 270);
    ctx.font = '12px Arial';
    ctx.fillText('Automatically subscribes and unsubscribes', 400, 295);

    ctx.font = '14px Arial';
    ctx.fillText('No manual subscription management needed!', 400, 360);

    this.animationId.set(requestAnimationFrame(this.animate));
  };
}
