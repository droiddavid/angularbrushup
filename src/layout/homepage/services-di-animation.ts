import { Component, OnInit, OnDestroy, ElementRef, ViewChild, signal } from '@angular/core';

@Component({
  selector: 'app-services-di-animation',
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
export class ServicesDIAnimationCanvas implements OnInit, OnDestroy {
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
    ctx.fillText('Dependency Injection Container', canvas.width / 2, 50);

    // Draw DI Container
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 3;
    ctx.setLineDash([10, 5]);
    ctx.strokeRect(50, 80, 700, 240);
    ctx.setLineDash([]);
    
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '16px Arial';
    ctx.textAlign = 'left';
    ctx.fillText('Injector (DI Container)', 60, 105);

    // Services in the container
    const services = [
      { name: 'UserService', x: 100, y: 150, color: '#4ECDC4', provides: 'root' },
      { name: 'DataService', x: 300, y: 150, color: '#45B7D1', provides: 'root' },
      { name: 'AuthService', x: 500, y: 150, color: '#F39C12', provides: 'root' }
    ];

    services.forEach((service, index) => {
      const pulse = Math.sin(time + index * 0.7) * 0.1 + 0.9;
      
      // Service box
      ctx.fillStyle = service.color;
      ctx.globalAlpha = pulse;
      ctx.fillRect(service.x, service.y, 120, 80);
      ctx.globalAlpha = 1;
      
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.strokeRect(service.x, service.y, 120, 80);
      
      // Service name
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 14px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(service.name, service.x + 60, service.y + 35);
      
      // ProvidedIn indicator
      ctx.font = '11px Arial';
      ctx.fillText(`@Injectable`, service.x + 60, service.y + 55);
      ctx.fillText(`providedIn: '${service.provides}'`, service.x + 60, service.y + 70);
    });

    // Component requesting dependency
    const componentY = 260;
    ctx.fillStyle = '#9B59B6';
    ctx.fillRect(300, componentY, 200, 50);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2;
    ctx.strokeRect(300, componentY, 200, 50);
    
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 16px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Component', 400, componentY + 20);
    ctx.font = '12px monospace';
    ctx.fillText('inject(UserService)', 400, componentY + 38);

    // Injection arrows
    const arrowProgress = (time % 3) / 3;
    const activeServiceIndex = Math.floor(arrowProgress * 3);
    
    services.forEach((service, index) => {
      if (index === activeServiceIndex) {
        ctx.strokeStyle = service.color;
        ctx.lineWidth = 3;
        ctx.globalAlpha = 1;
      } else {
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.3;
      }
      
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(service.x + 60, service.y + 80);
      ctx.lineTo(service.x + 60, componentY);
      ctx.stroke();
      ctx.setLineDash([]);
      
      // Arrow head
      if (index === activeServiceIndex) {
        ctx.fillStyle = service.color;
        ctx.beginPath();
        ctx.moveTo(service.x + 60, componentY);
        ctx.lineTo(service.x + 55, componentY - 10);
        ctx.lineTo(service.x + 65, componentY - 10);
        ctx.closePath();
        ctx.fill();
      }
    });

    ctx.globalAlpha = 1;

    // Draw injection particles
    if (arrowProgress < 0.8) {
      const particleY = services[activeServiceIndex].y + 80 + 
        (componentY - services[activeServiceIndex].y - 80) * (arrowProgress / 0.8);
      
      ctx.fillStyle = services[activeServiceIndex].color;
      ctx.beginPath();
      ctx.arc(services[activeServiceIndex].x + 60, particleY, 6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Description
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '14px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Injector provides singleton instances to components', canvas.width / 2, 350);
    ctx.font = '12px Arial';
    ctx.fillText(`Currently injecting: ${services[activeServiceIndex].name}`, canvas.width / 2, 370);

    this.animationId.set(requestAnimationFrame(this.animate));
  };
}
