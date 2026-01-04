import { Component, OnInit, OnDestroy, ElementRef, ViewChild, signal } from '@angular/core';

@Component({
  selector: 'app-services-state-animation',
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
export class ServicesStateAnimationCanvas implements OnInit, OnDestroy {
  @ViewChild('canvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;
  
  private animationId = signal<number | null>(null);
  private ctx = signal<CanvasRenderingContext2D | null>(null);
  private time = signal<number>(0);
  private stateValue = signal<number>(0);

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

    this.time.update(t => t + 0.02);
    const time = this.time();
    
    // Update state value
    this.stateValue.update(v => Math.floor((Math.sin(time * 0.5) + 1) * 50));
    const value = this.stateValue();

    // Draw title
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 24px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Shared State Management with Service', canvas.width / 2, 50);

    // State Service (center)
    ctx.fillStyle = '#F39C12';
    ctx.fillRect(300, 150, 200, 100);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 3;
    ctx.strokeRect(300, 150, 200, 100);
    
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 18px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('StateService', 400, 185);
    ctx.font = 'bold 24px monospace';
    ctx.fillText(`count = ${value}`, 400, 215);
    ctx.font = '12px Arial';
    ctx.fillText('signal(0)', 400, 235);

    // Components subscribing to state
    const components = [
      { name: 'HeaderComp', x: 100, y: 100, angle: -45 },
      { name: 'SidebarComp', x: 100, y: 250, angle: -135 },
      { name: 'MainComp', x: 600, y: 100, angle: 45 },
      { name: 'FooterComp', x: 600, y: 250, angle: 135 }
    ];

    components.forEach((comp, index) => {
      const pulse = Math.sin(time + index * 0.5) * 0.1 + 0.9;
      
      // Component box
      ctx.fillStyle = '#4ECDC4';
      ctx.globalAlpha = pulse;
      ctx.fillRect(comp.x, comp.y, 120, 60);
      ctx.globalAlpha = 1;
      
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.strokeRect(comp.x, comp.y, 120, 60);
      
      // Component name and value
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 12px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(comp.name, comp.x + 60, comp.y + 30);
      ctx.font = '14px monospace';
      ctx.fillText(`${value}`, comp.x + 60, comp.y + 48);

      // Connection lines to service
      ctx.strokeStyle = '#9B59B6';
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.5;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(comp.x + 60, comp.y + 30);
      ctx.lineTo(400, 200);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;

      // State update particles
      const particlePhase = (time * 2 + index * 0.5) % 1;
      if (particlePhase < 0.8) {
        const startX = 400;
        const startY = 200;
        const endX = comp.x + 60;
        const endY = comp.y + 30;
        const progress = particlePhase / 0.8;
        
        const particleX = startX + (endX - startX) * progress;
        const particleY = startY + (endY - startY) * progress;
        
        ctx.fillStyle = '#9B59B6';
        ctx.beginPath();
        ctx.arc(particleX, particleY, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // Signal update indicator
    ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.fillRect(250, 280, 300, 40);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '14px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('state.count.set(newValue)', 400, 305);

    // Description
    ctx.font = '14px Arial';
    ctx.fillText('All components automatically sync with shared state', canvas.width / 2, 350);
    ctx.font = '12px Arial';
    ctx.fillText('Single source of truth • Reactive updates', canvas.width / 2, 370);

    this.animationId.set(requestAnimationFrame(this.animate));
  };
}
