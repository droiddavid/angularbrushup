import { Component, OnInit, OnDestroy, ElementRef, ViewChild, signal } from '@angular/core';

@Component({
  selector: 'app-services-singleton-animation',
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
export class ServicesSingletonAnimationCanvas implements OnInit, OnDestroy {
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

    // Draw title
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 24px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Singleton vs Component-Scoped Services', canvas.width / 2, 50);

    // Left side - Singleton Service
    ctx.fillStyle = 'rgba(46, 204, 113, 0.3)';
    ctx.fillRect(50, 80, 320, 260);
    ctx.strokeStyle = '#2ECC71';
    ctx.lineWidth = 2;
    ctx.strokeRect(50, 80, 320, 260);
    
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 16px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Singleton Service', 210, 110);
    ctx.font = '12px monospace';
    ctx.fillText("providedIn: 'root'", 210, 130);

    // Single instance
    const singletonPulse = Math.sin(time * 2) * 0.1 + 0.9;
    ctx.fillStyle = '#2ECC71';
    ctx.globalAlpha = singletonPulse;
    ctx.fillRect(150, 150, 120, 80);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2;
    ctx.strokeRect(150, 150, 120, 80);
    
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 14px Arial';
    ctx.fillText('DataService', 210, 180);
    ctx.font = '16px Arial';
    ctx.fillText('Instance #1', 210, 205);
    ctx.font = '12px Arial';
    ctx.fillText('(shared)', 210, 220);

    // Components using singleton
    const singletonComps = [
      { x: 80, y: 250 },
      { x: 160, y: 250 },
      { x: 240, y: 250 }
    ];

    singletonComps.forEach((comp, index) => {
      ctx.fillStyle = '#3498DB';
      ctx.fillRect(comp.x, comp.y, 60, 40);
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1;
      ctx.strokeRect(comp.x, comp.y, 60, 40);
      
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '10px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(`Comp${index + 1}`, comp.x + 30, comp.y + 25);

      // Arrow to singleton
      ctx.strokeStyle = '#2ECC71';
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.5;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(comp.x + 30, comp.y);
      ctx.lineTo(210, 230);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;
    });

    // Right side - Component-Scoped Services
    ctx.fillStyle = 'rgba(231, 76, 60, 0.3)';
    ctx.fillRect(430, 80, 320, 260);
    ctx.strokeStyle = '#E74C3C';
    ctx.lineWidth = 2;
    ctx.strokeRect(430, 80, 320, 260);
    
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 16px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Component-Scoped', 590, 110);
    ctx.font = '12px monospace';
    ctx.fillText('providers: [Service]', 590, 130);

    // Multiple instances
    const scopedInstances = [
      { x: 460, y: 150, id: 1 },
      { x: 590, y: 150, id: 2 },
      { x: 660, y: 150, id: 3 }
    ];

    scopedInstances.forEach((inst, index) => {
      const pulse = Math.sin(time * 2 + index * 0.7) * 0.1 + 0.9;
      ctx.fillStyle = '#E74C3C';
      ctx.globalAlpha = pulse;
      ctx.fillRect(inst.x, inst.y, 70, 60);
      ctx.globalAlpha = 1;
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.strokeRect(inst.x, inst.y, 70, 60);
      
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '11px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('Service', inst.x + 35, inst.y + 30);
      ctx.font = '10px Arial';
      ctx.fillText(`#${inst.id}`, inst.x + 35, inst.y + 48);
    });

    // Components with their own instances
    scopedInstances.forEach((inst, index) => {
      const compX = inst.x;
      const compY = 240;
      
      ctx.fillStyle = '#3498DB';
      ctx.fillRect(compX, compY, 70, 50);
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1;
      ctx.strokeRect(compX, compY, 70, 50);
      
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '11px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(`Component`, compX + 35, compY + 25);
      ctx.font = '10px Arial';
      ctx.fillText(`with Service`, compX + 35, compY + 38);

      // Arrow to own instance
      ctx.strokeStyle = '#E74C3C';
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.5;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(compX + 35, compY);
      ctx.lineTo(inst.x + 35, inst.y + 60);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;
    });

    // Labels
    ctx.fillStyle = '#2ECC71';
    ctx.font = 'bold 14px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('✓ One Instance', 210, 360);
    ctx.font = '12px Arial';
    ctx.fillText('Shared state', 210, 378);

    ctx.fillStyle = '#E74C3C';
    ctx.font = 'bold 14px Arial';
    ctx.fillText('Multiple Instances', 590, 360);
    ctx.font = '12px Arial';
    ctx.fillText('Isolated state', 590, 378);

    this.animationId.set(requestAnimationFrame(this.animate));
  };
}
