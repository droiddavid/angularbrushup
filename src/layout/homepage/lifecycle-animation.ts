import { Component, OnInit, OnDestroy, ElementRef, ViewChild, signal } from '@angular/core';

@Component({
  selector: 'app-lifecycle-animation',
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
export class LifecycleAnimationCanvas implements OnInit, OnDestroy {
  @ViewChild('canvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;
  
  private animationId = signal<number | null>(null);
  private ctx = signal<CanvasRenderingContext2D | null>(null);
  private phase = signal<number>(0);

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

    // Update phase
    this.phase.update(p => (p + 0.02) % (Math.PI * 2));
    const phase = this.phase();

    // Lifecycle hooks in order
    const hooks = [
      { name: 'constructor', x: 100, color: '#FF6B6B' },
      { name: 'ngOnChanges', x: 200, color: '#4ECDC4' },
      { name: 'ngOnInit', x: 300, color: '#45B7D1' },
      { name: 'ngDoCheck', x: 400, color: '#FFA07A' },
      { name: 'ngAfterContentInit', x: 500, color: '#98D8C8' },
      { name: 'ngAfterViewInit', x: 600, color: '#F7B801' },
      { name: 'ngOnDestroy', x: 700, color: '#E74C3C' }
    ];

    const progress = (phase / (Math.PI * 2)) * hooks.length;

    // Draw lifecycle flow
    hooks.forEach((hook, index) => {
      const isActive = progress >= index && progress < index + 1;
      const alpha = isActive ? 1 : 0.3;

      // Draw hook box
      ctx.fillStyle = hook.color;
      ctx.globalAlpha = alpha;
      ctx.fillRect(hook.x - 30, 150, 60, 40);
      
      // Draw hook name
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '10px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(hook.name.slice(0, 12), hook.x, 175);

      // Draw arrow to next hook
      if (index < hooks.length - 1) {
        ctx.strokeStyle = '#FFFFFF';
        ctx.globalAlpha = isActive ? 1 : 0.2;
        ctx.beginPath();
        ctx.moveTo(hook.x + 30, 170);
        ctx.lineTo(hooks[index + 1].x - 30, 170);
        ctx.stroke();

        // Arrow head
        ctx.beginPath();
        ctx.moveTo(hooks[index + 1].x - 30, 170);
        ctx.lineTo(hooks[index + 1].x - 40, 165);
        ctx.lineTo(hooks[index + 1].x - 40, 175);
        ctx.closePath();
        ctx.fill();
      }
    });

    // Draw "Component Lifecycle" title
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 24px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Component Lifecycle Hooks', canvas.width / 2, 80);

    // Draw phase indicator
    const currentHook = Math.floor(progress);
    if (currentHook < hooks.length) {
      ctx.font = '16px Arial';
      ctx.fillText(`Current: ${hooks[currentHook].name}`, canvas.width / 2, 280);
    }

    this.animationId.set(requestAnimationFrame(this.animate));
  };
}
