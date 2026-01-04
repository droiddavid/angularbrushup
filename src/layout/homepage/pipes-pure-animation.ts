import { Component, OnInit, OnDestroy, ElementRef, ViewChild, signal } from '@angular/core';

@Component({
  selector: 'app-pipes-pure-animation',
  template: `<div class="animation-container"><canvas #canvas></canvas></div>`,
  styles: [`.animation-container { width: 100%; height: 400px; display: flex; justify-content: center; align-items: center; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius: 8px; overflow: hidden; } canvas { max-width: 100%; max-height: 100%; }`]
})
export class PipesPureAnimationCanvas implements OnInit, OnDestroy {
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
    ctx.fillText('Pure vs Impure Pipes', 400, 50);

    // Pure Pipe (Left)
    ctx.fillStyle = 'rgba(46, 204, 113, 0.3)';
    ctx.fillRect(50, 100, 320, 240);
    ctx.strokeStyle = '#2ECC71';
    ctx.lineWidth = 2;
    ctx.strokeRect(50, 100, 320, 240);
    
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 18px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Pure Pipe', 210, 130);
    ctx.font = '12px monospace';
    ctx.fillText('pure: true (default)', 210, 150);

    // Pure pipe checks
    const pureChecks = Math.floor(time * 2) % 3;
    ctx.fillStyle = '#2ECC71';
    ctx.font = '14px Arial';
    ctx.fillText('Input: [1, 2, 3]', 210, 190);
    ctx.fillText(`Checks: ${pureChecks}`, 210, 220);
    ctx.font = '12px Arial';
    ctx.fillText('Only when reference changes', 210, 250);
    ctx.font = 'bold 14px Arial';
    ctx.fillStyle = '#F1C40F';
    ctx.fillText('⚡ Fast & Efficient', 210, 300);

    // Impure Pipe (Right)
    ctx.fillStyle = 'rgba(231, 76, 60, 0.3)';
    ctx.fillRect(430, 100, 320, 240);
    ctx.strokeStyle = '#E74C3C';
    ctx.lineWidth = 2;
    ctx.strokeRect(430, 100, 320, 240);
    
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 18px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Impure Pipe', 590, 130);
    ctx.font = '12px monospace';
    ctx.fillText('pure: false', 590, 150);

    // Impure pipe checks (many more)
    const impureChecks = Math.floor(time * 8);
    ctx.fillStyle = '#E74C3C';
    ctx.font = '14px Arial';
    ctx.fillText('Input: [1, 2, 3]', 590, 190);
    ctx.fillText(`Checks: ${impureChecks}`, 590, 220);
    ctx.font = '12px Arial';
    ctx.fillText('Every change detection cycle', 590, 250);
    ctx.font = 'bold 14px Arial';
    ctx.fillStyle = '#F39C12';
    ctx.fillText('⚠️ Performance Cost', 590, 300);

    // Description
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '14px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Pure pipes cache results for unchanged inputs', 400, 370);

    this.animationId.set(requestAnimationFrame(this.animate));
  };
}
