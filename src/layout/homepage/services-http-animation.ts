import { Component, OnInit, OnDestroy, ElementRef, ViewChild, signal } from '@angular/core';

@Component({
  selector: 'app-services-http-animation',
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
export class ServicesHttpAnimationCanvas implements OnInit, OnDestroy {
  @ViewChild('canvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;
  
  private animationId = signal<number | null>(null);
  private ctx = signal<CanvasRenderingContext2D | null>(null);
  private time = signal<number>(0);
  private requestPhase = signal<'sending' | 'waiting' | 'receiving'>('sending');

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
    
    // Update request phase
    const cycle = (time % 6) / 6;
    if (cycle < 0.3) {
      this.requestPhase.set('sending');
    } else if (cycle < 0.7) {
      this.requestPhase.set('waiting');
    } else {
      this.requestPhase.set('receiving');
    }
    const phase = this.requestPhase();

    // Draw title
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 24px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('HTTP Client Request Cycle', canvas.width / 2, 50);

    // Client (Component)
    ctx.fillStyle = '#4ECDC4';
    ctx.fillRect(50, 150, 150, 100);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2;
    ctx.strokeRect(50, 150, 150, 100);
    
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 16px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Component', 125, 185);
    ctx.font = '12px monospace';
    ctx.fillText('HttpClient', 125, 205);
    ctx.fillText('.get()', 125, 225);

    // Server
    ctx.fillStyle = '#F39C12';
    ctx.fillRect(600, 150, 150, 100);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2;
    ctx.strokeRect(600, 150, 150, 100);
    
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 16px Arial';
    ctx.fillText('API Server', 675, 185);
    ctx.font = '14px Arial';
    ctx.fillText('/api/users', 675, 210);
    ctx.font = '12px Arial';
    ctx.fillText('REST endpoint', 675, 230);

    // Request arrow
    if (phase === 'sending') {
      const progress = (cycle / 0.3);
      const arrowX = 200 + (400 * progress);
      
      ctx.strokeStyle = '#2ECC71';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(200, 200);
      ctx.lineTo(arrowX, 200);
      ctx.stroke();
      
      // Request packet
      ctx.fillStyle = '#2ECC71';
      ctx.fillRect(arrowX - 20, 185, 40, 30);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '10px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('GET', arrowX, 203);
    } else {
      // Faded request arrow
      ctx.globalAlpha = 0.3;
      ctx.strokeStyle = '#2ECC71';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(200, 200);
      ctx.lineTo(600, 200);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;
    }

    // Response arrow
    if (phase === 'receiving') {
      const progress = ((cycle - 0.7) / 0.3);
      const arrowX = 600 - (400 * progress);
      
      ctx.strokeStyle = '#9B59B6';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(600, 220);
      ctx.lineTo(arrowX, 220);
      ctx.stroke();
      
      // Response packet
      ctx.fillStyle = '#9B59B6';
      ctx.fillRect(arrowX - 20, 205, 40, 30);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '10px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('JSON', arrowX, 223);
    } else if (phase === 'waiting') {
      // Processing indicator on server
      const spinner = Math.floor(time * 4) % 4;
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '20px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(['⠋', '⠙', '⠹', '⠸'][spinner], 675, 165);
    }

    // HTTP Methods
    const methods = ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'];
    methods.forEach((method, index) => {
      const isActive = Math.floor((time * 0.5) % methods.length) === index;
      ctx.fillStyle = isActive ? '#F1C40F' : 'rgba(255, 255, 255, 0.5)';
      ctx.font = isActive ? 'bold 14px Arial' : '12px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(method, 150 + index * 100, 320);
    });

    // Observable indicator
    ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.fillRect(300, 90, 200, 40);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '14px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('Observable<User[]>', 400, 115);

    // Status
    ctx.font = '14px Arial';
    let statusText = '';
    let statusColor = '#FFFFFF';
    if (phase === 'sending') {
      statusText = 'Sending HTTP Request...';
      statusColor = '#2ECC71';
    } else if (phase === 'waiting') {
      statusText = 'Waiting for Server Response...';
      statusColor = '#F39C12';
    } else {
      statusText = 'Receiving JSON Response!';
      statusColor = '#9B59B6';
    }
    ctx.fillStyle = statusColor;
    ctx.fillText(statusText, canvas.width / 2, 360);

    this.animationId.set(requestAnimationFrame(this.animate));
  };
}
