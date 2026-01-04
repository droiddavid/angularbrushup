import { Component, OnInit, OnDestroy, ElementRef, ViewChild, signal } from '@angular/core';

@Component({
  selector: 'app-router-params-animation',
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
export class RouterParamsAnimationCanvas implements OnInit, OnDestroy {
  @ViewChild('canvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;
  
  private animationId = signal<number | null>(null);
  private ctx = signal<CanvasRenderingContext2D | null>(null);
  private time = signal<number>(0);
  private paramValue = signal<number>(1);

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

    // Update time and cycle through param values
    this.time.update(t => t + 0.02);
    const time = this.time();
    
    if (Math.floor(time * 0.5) % 1 === 0 && time % 0.5 < 0.02) {
      this.paramValue.update(v => (v % 3) + 1);
    }
    const paramValue = this.paramValue();

    // Draw title
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 24px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Route Parameters', canvas.width / 2, 50);

    // Draw URL with parameters
    const url = `/user/${paramValue}?tab=profile#section`;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.fillRect(100, 80, 600, 50);
    
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '18px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(url, 120, 110);

    // Highlight different parameter types
    const highlightAreas = [
      { label: 'Path Param', x: 240, y: 85, width: 50, color: '#4ECDC4' },
      { label: 'Query Param', x: 315, y: 85, width: 160, color: '#F39C12' },
      { label: 'Fragment', x: 485, y: 85, width: 120, color: '#E74C3C' }
    ];

    highlightAreas.forEach((area) => {
      const pulse = Math.sin(time + area.x * 0.01) * 0.2 + 0.8;
      ctx.globalAlpha = pulse * 0.3;
      ctx.fillStyle = area.color;
      ctx.fillRect(area.x, area.y, area.width, 40);
      
      ctx.globalAlpha = 1;
      ctx.fillStyle = area.color;
      ctx.font = '12px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(area.label, area.x + area.width / 2, area.y - 5);
    });

    ctx.globalAlpha = 1;

    // Draw parameter extraction boxes
    const params = [
      { 
        label: 'Path Parameter', 
        key: 'id', 
        value: paramValue.toString(),
        x: 150, 
        y: 200, 
        color: '#4ECDC4' 
      },
      { 
        label: 'Query Parameter', 
        key: 'tab', 
        value: 'profile',
        x: 350, 
        y: 200, 
        color: '#F39C12' 
      },
      { 
        label: 'Fragment', 
        key: 'section', 
        value: 'section',
        x: 550, 
        y: 200, 
        color: '#E74C3C' 
      }
    ];

    params.forEach((param) => {
      // Box
      ctx.fillStyle = param.color;
      ctx.globalAlpha = 0.8;
      ctx.fillRect(param.x - 70, param.y, 140, 100);
      ctx.globalAlpha = 1;

      // Border
      ctx.strokeStyle = param.color;
      ctx.lineWidth = 2;
      ctx.strokeRect(param.x - 70, param.y, 140, 100);

      // Label
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 14px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(param.label, param.x, param.y + 25);

      // Key-value
      ctx.font = '12px monospace';
      ctx.fillText(`${param.key}:`, param.x, param.y + 50);
      ctx.font = 'bold 16px monospace';
      ctx.fillText(`"${param.value}"`, param.x, param.y + 75);
    });

    // Draw arrows from URL to extracted params
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);

    // Path param arrow
    ctx.beginPath();
    ctx.moveTo(265, 130);
    ctx.lineTo(150, 200);
    ctx.stroke();

    // Query param arrow
    ctx.beginPath();
    ctx.moveTo(395, 130);
    ctx.lineTo(350, 200);
    ctx.stroke();

    // Fragment arrow
    ctx.beginPath();
    ctx.moveTo(545, 130);
    ctx.lineTo(550, 200);
    ctx.stroke();

    ctx.setLineDash([]);

    // Draw access methods
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '12px Arial';
    ctx.textAlign = 'center';
    
    const methods = [
      'input() function',
      'ActivatedRoute.params',
      'ActivatedRoute.queryParams',
      'ActivatedRoute.fragment'
    ];

    methods.forEach((method, index) => {
      const alpha = (Math.sin(time + index * 0.5) + 1) / 2;
      ctx.globalAlpha = 0.5 + alpha * 0.5;
      ctx.fillText(method, 200 + index * 150, 340);
    });

    ctx.globalAlpha = 1;

    // Draw description
    ctx.font = '14px Arial';
    ctx.fillText('Parameters extracted from the URL and available in the component', canvas.width / 2, 370);

    this.animationId.set(requestAnimationFrame(this.animate));
  };
}
