import { Component, ElementRef, OnInit, OnDestroy, viewChild, effect } from '@angular/core';

@Component({
  selector: 'app-router-animation',
  template: `
    <div class="canvas-container">
      <canvas #animationCanvas width="800" height="500"></canvas>
    </div>
  `,
  styles: [`
    .canvas-container {
      padding: 2rem;
      background: #f9f9f9;
      border-radius: 8px;
      display: flex;
      justify-content: center;
    }

    canvas {
      border: 2px solid #ddd;
      border-radius: 8px;
      background: white;
    }
  `]
})
export class RouterAnimationCanvas implements OnInit, OnDestroy {
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('animationCanvas');
  private ctx!: CanvasRenderingContext2D;
  private animationId?: number;
  private time = 0;
  private currentRoute = 0;
  private routeProgress = 0;

  constructor() {
    effect(() => {
      const canvasEl = this.canvas()?.nativeElement;
      if (canvasEl) {
        this.ctx = canvasEl.getContext('2d')!;
        this.startAnimation();
      }
    });
  }

  ngOnInit(): void {}

  ngOnDestroy(): void {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }
  }

  private startAnimation(): void {
    const routes = ['/', '/home', '/about', '/contact'];
    const components = ['AppComponent', 'HomeComponent', 'AboutComponent', 'ContactComponent'];

    const animate = () => {
      this.time += 0.016;
      this.routeProgress += 0.003;

      if (this.routeProgress >= 1) {
        this.routeProgress = 0;
        this.currentRoute = (this.currentRoute + 1) % routes.length;
      }

      this.ctx.clearRect(0, 0, 800, 500);

      // Draw browser address bar
      this.drawAddressBar(routes[this.currentRoute]);

      // Draw router box
      this.drawRouter(this.routeProgress);

      // Draw component loading
      this.drawComponent(components[this.currentRoute], this.routeProgress);

      // Draw outlet
      this.drawOutlet(this.routeProgress);

      // Draw navigation arrow
      this.drawNavigationFlow(this.routeProgress);

      this.animationId = requestAnimationFrame(animate);
    };

    animate();
  }

  private drawAddressBar(route: string): void {
    // Browser chrome
    this.ctx.fillStyle = '#e8e8e8';
    this.ctx.fillRect(50, 30, 700, 40);
    
    this.ctx.fillStyle = '#fff';
    this.ctx.fillRect(60, 38, 680, 24);

    this.ctx.fillStyle = '#333';
    this.ctx.font = '14px Arial';
    this.ctx.textAlign = 'left';
    this.ctx.fillText(`🌐 localhost:4200${route}`, 70, 56);
  }

  private drawRouter(progress: number): void {
    const pulse = Math.sin(progress * Math.PI * 2) * 0.3 + 0.7;
    
    this.ctx.shadowBlur = 15 * pulse;
    this.ctx.shadowColor = '#007bff';
    this.ctx.fillStyle = '#007bff';
    this.ctx.fillRect(320, 150, 160, 80);
    this.ctx.shadowBlur = 0;

    this.ctx.fillStyle = '#fff';
    this.ctx.font = 'bold 18px Arial';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('Angular Router', 400, 185);
    this.ctx.font = '12px Arial';
    this.ctx.fillText('Matching route...', 400, 210);
  }

  private drawComponent(name: string, progress: number): void {
    const scale = Math.min(progress * 2, 1);
    const alpha = Math.min(progress * 2, 1);

    this.ctx.save();
    this.ctx.globalAlpha = alpha;
    this.ctx.translate(400, 320);
    this.ctx.scale(scale, scale);
    this.ctx.translate(-400, -320);

    this.ctx.fillStyle = '#28a745';
    this.ctx.fillRect(300, 280, 200, 80);

    this.ctx.fillStyle = '#fff';
    this.ctx.font = 'bold 16px Arial';
    this.ctx.textAlign = 'center';
    this.ctx.fillText(name, 400, 315);
    this.ctx.font = '12px Arial';
    this.ctx.fillText('Rendering...', 400, 340);

    this.ctx.restore();
  }

  private drawOutlet(progress: number): void {
    this.ctx.strokeStyle = '#ffc107';
    this.ctx.lineWidth = 3;
    this.ctx.setLineDash([10, 5]);
    this.ctx.strokeRect(250, 400, 300, 60);
    this.ctx.setLineDash([]);

    this.ctx.fillStyle = '#666';
    this.ctx.font = '14px "Courier New"';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('<router-outlet />', 400, 435);
  }

  private drawNavigationFlow(progress: number): void {
    // Arrow from address bar to router
    this.drawAnimatedArrow(400, 70, 400, 150, progress, '#007bff');
    
    // Arrow from router to component
    this.drawAnimatedArrow(400, 230, 400, 280, progress, '#28a745');
    
    // Arrow from component to outlet
    this.drawAnimatedArrow(400, 360, 400, 400, progress, '#ffc107');
  }

  private drawAnimatedArrow(x1: number, y1: number, x2: number, y2: number, progress: number, color: string): void {
    const animProgress = (progress * 3) % 1;
    const currentY = y1 + (y2 - y1) * animProgress;

    this.ctx.strokeStyle = color;
    this.ctx.lineWidth = 3;
    this.ctx.beginPath();
    this.ctx.moveTo(x1, y1);
    this.ctx.lineTo(x1, currentY);
    this.ctx.stroke();

    // Arrowhead
    if (animProgress > 0.8) {
      this.ctx.fillStyle = color;
      this.ctx.beginPath();
      this.ctx.moveTo(x1, currentY);
      this.ctx.lineTo(x1 - 8, currentY - 12);
      this.ctx.lineTo(x1 + 8, currentY - 12);
      this.ctx.fill();
    }
  }
}
