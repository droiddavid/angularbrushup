import { Component, OnInit, OnDestroy, ElementRef, ViewChild, signal } from '@angular/core';

@Component({
  selector: 'app-signals-animation',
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
export class SignalsAnimationCanvas implements OnInit, OnDestroy {
  @ViewChild('canvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;
  
  private animationId = signal<number | null>(null);
  private ctx = signal<CanvasRenderingContext2D | null>(null);
  private time = signal<number>(0);
  private signalValue = signal<number>(0);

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

    // Update time and signal value
    this.time.update(t => t + 0.03);
    const time = this.time();
    this.signalValue.update(v => Math.floor(Math.sin(time) * 50 + 50));
    const value = this.signalValue();

    // Draw title
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 24px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Signal Reactivity', canvas.width / 2, 50);

    // Draw signal source
    ctx.fillStyle = '#4ECDC4';
    ctx.fillRect(100, 150, 100, 80);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '16px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('signal()', 150, 185);
    ctx.font = '20px Arial';
    ctx.fillText(`${value}`, 150, 210);

    // Draw computed signal
    ctx.fillStyle = '#45B7D1';
    ctx.fillRect(350, 150, 100, 80);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '16px Arial';
    ctx.fillText('computed()', 400, 185);
    ctx.font = '20px Arial';
    ctx.fillText(`${value * 2}`, 400, 210);

    // Draw effect
    ctx.fillStyle = '#F7B801';
    ctx.fillRect(600, 150, 100, 80);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '16px Arial';
    ctx.fillText('effect()', 650, 185);
    ctx.font = '14px Arial';
    ctx.fillText('Side Effect', 650, 210);

    // Draw reactive arrows with pulse effect
    const pulseAlpha = (Math.sin(time * 2) + 1) / 2;
    
    // Arrow from signal to computed
    ctx.strokeStyle = '#FFFFFF';
    ctx.globalAlpha = 0.5 + pulseAlpha * 0.5;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(200, 190);
    ctx.lineTo(350, 190);
    ctx.stroke();
    
    // Arrow head
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(350, 190);
    ctx.lineTo(340, 185);
    ctx.lineTo(340, 195);
    ctx.closePath();
    ctx.fill();

    // Arrow from computed to effect
    ctx.beginPath();
    ctx.moveTo(450, 190);
    ctx.lineTo(600, 190);
    ctx.stroke();
    
    // Arrow head
    ctx.beginPath();
    ctx.moveTo(600, 190);
    ctx.lineTo(590, 185);
    ctx.lineTo(590, 195);
    ctx.closePath();
    ctx.fill();

    ctx.globalAlpha = 1;

    // Draw reactive particles flowing through
    const particleCount = 5;
    for (let i = 0; i < particleCount; i++) {
      const particlePhase = (time + i * 0.5) % 3;
      let particleX = 0;
      let particleY = 190;
      
      if (particlePhase < 1.5) {
        // First segment: signal to computed
        particleX = 200 + (particlePhase / 1.5) * 150;
      } else {
        // Second segment: computed to effect
        particleX = 450 + ((particlePhase - 1.5) / 1.5) * 150;
      }

      ctx.fillStyle = '#FFD700';
      ctx.beginPath();
      ctx.arc(particleX, particleY, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Draw labels
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '14px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Automatic Updates', canvas.width / 2, 300);
    ctx.font = '12px Arial';
    ctx.fillText('Changes propagate through the reactive graph', canvas.width / 2, 320);

    this.animationId.set(requestAnimationFrame(this.animate));
  };
}
