import { Component, OnInit, OnDestroy, ElementRef, ViewChild, signal } from '@angular/core';

@Component({
  selector: 'app-forms-controls-animation',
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
export class FormsControlsAnimationCanvas implements OnInit, OnDestroy {
  @ViewChild('canvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;
  
  private animationId = signal<number | null>(null);
  private ctx = signal<CanvasRenderingContext2D | null>(null);
  private time = signal<number>(0);
  private controlValue = signal<number>(50);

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

    // Update time and value
    this.time.update(t => t + 0.02);
    const time = this.time();
    
    // Simulate value changes
    this.controlValue.update(() => Math.floor((Math.sin(time * 0.5) + 1) * 50));
    const value = this.controlValue();

    // Draw title
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 24px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('FormControl State Management', canvas.width / 2, 50);

    // Draw FormControl box
    ctx.fillStyle = '#4ECDC4';
    ctx.globalAlpha = 0.8;
    ctx.fillRect(250, 100, 300, 120);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 3;
    ctx.strokeRect(250, 100, 300, 120);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 18px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('FormControl', 400, 130);
    ctx.font = '16px monospace';
    ctx.fillText(`value: ${value}`, 400, 160);
    ctx.font = '14px Arial';
    ctx.fillText('status: VALID', 400, 185);
    ctx.fillText('touched: true', 400, 205);

    // Draw state properties around the control
    const states = [
      { label: 'value', value: value.toString(), x: 100, y: 150, color: '#2ECC71' },
      { label: 'valid', value: 'true', x: 600, y: 120, color: '#F39C12' },
      { label: 'touched', value: 'true', x: 600, y: 180, color: '#E74C3C' },
      { label: 'dirty', value: 'true', x: 100, y: 240, color: '#9B59B6' },
      { label: 'pristine', value: 'false', x: 600, y: 240, color: '#3498DB' }
    ];

    states.forEach((state, index) => {
      const pulse = Math.sin(time + index * 0.7);
      const scale = 1 + pulse * 0.05;

      ctx.save();
      ctx.translate(state.x, state.y);
      ctx.scale(scale, scale);

      // Circle
      ctx.fillStyle = state.color;
      ctx.beginPath();
      ctx.arc(0, 0, 40, 0, Math.PI * 2);
      ctx.fill();

      // Label
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 12px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(state.label, 0, -5);
      ctx.font = '10px monospace';
      ctx.fillText(state.value, 0, 10);

      ctx.restore();

      // Arrow to FormControl
      ctx.globalAlpha = 0.3;
      ctx.strokeStyle = state.color;
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(state.x, state.y);
      ctx.lineTo(400, 160);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;
    });

    // Draw valueChanges observable stream
    const streamY = 310;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.fillRect(150, streamY, 500, 40);
    
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '14px Arial';
    ctx.textAlign = 'left';
    ctx.fillText('valueChanges Observable:', 160, streamY + 15);

    // Draw flowing values
    const flowingValues = [45, 50, 55, 60, 50];
    flowingValues.forEach((val, index) => {
      const x = 160 + 150 + (time * 50 + index * 80) % 400;
      const alpha = 1 - ((time * 50 + index * 80) % 400) / 400;
      
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#F1C40F';
      ctx.font = 'bold 14px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(val.toString(), x, streamY + 32);
      ctx.globalAlpha = 1;
    });

    // Draw methods
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '12px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('setValue() • patchValue() • reset() • markAsTouched()', 400, 375);

    this.animationId.set(requestAnimationFrame(this.animate));
  };
}
