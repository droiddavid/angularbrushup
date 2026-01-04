import { Component, OnInit, OnDestroy, ElementRef, ViewChild, signal } from '@angular/core';

@Component({
  selector: 'app-router-guards-animation',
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
export class RouterGuardsAnimationCanvas implements OnInit, OnDestroy {
  @ViewChild('canvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;
  
  private animationId = signal<number | null>(null);
  private ctx = signal<CanvasRenderingContext2D | null>(null);
  private phase = signal<number>(0);
  private guardStatus = signal<'checking' | 'allowed' | 'denied'>('checking');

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
    this.phase.update(p => {
      const newPhase = p + 0.02;
      // Cycle through guard statuses
      if (newPhase > Math.PI * 2) {
        const statusCycle = Math.floor(newPhase / (Math.PI * 2)) % 3;
        if (statusCycle === 0) this.guardStatus.set('checking');
        else if (statusCycle === 1) this.guardStatus.set('allowed');
        else this.guardStatus.set('denied');
      }
      return newPhase % (Math.PI * 2);
    });
    const phase = this.phase();
    const status = this.guardStatus();

    // Draw title
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 24px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Route Guard Flow', canvas.width / 2, 50);

    // Draw navigation request
    ctx.fillStyle = '#4ECDC4';
    ctx.fillRect(50, 150, 120, 80);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '16px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Navigation', 110, 180);
    ctx.fillText('Request', 110, 200);

    // Draw guard checking
    const guardAlpha = status === 'checking' ? 1 : 0.5;
    ctx.globalAlpha = guardAlpha;
    ctx.fillStyle = '#F7B801';
    ctx.fillRect(300, 150, 120, 80);
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '16px Arial';
    ctx.fillText('Route Guard', 360, 180);
    ctx.fillText('Checking...', 360, 200);

    // Draw guard icon (shield)
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(360, 140);
    ctx.lineTo(340, 150);
    ctx.lineTo(340, 170);
    ctx.quadraticCurveTo(340, 185, 360, 190);
    ctx.quadraticCurveTo(380, 185, 380, 170);
    ctx.lineTo(380, 150);
    ctx.closePath();
    ctx.stroke();

    // Draw result based on status
    if (status === 'allowed') {
      // Allowed path - green checkmark
      ctx.fillStyle = '#2ECC71';
      ctx.fillRect(550, 150, 120, 80);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '16px Arial';
      ctx.fillText('Allowed ✓', 610, 190);
      
      // Draw arrow to allowed
      ctx.strokeStyle = '#2ECC71';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(420, 190);
      ctx.lineTo(550, 190);
      ctx.stroke();
      // Arrow head
      ctx.fillStyle = '#2ECC71';
      ctx.beginPath();
      ctx.moveTo(550, 190);
      ctx.lineTo(540, 185);
      ctx.lineTo(540, 195);
      ctx.closePath();
      ctx.fill();
    } else if (status === 'denied') {
      // Denied path - red X
      ctx.fillStyle = '#E74C3C';
      ctx.fillRect(550, 250, 120, 80);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '16px Arial';
      ctx.fillText('Denied ✗', 610, 290);
      
      // Draw arrow to denied
      ctx.strokeStyle = '#E74C3C';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(420, 210);
      ctx.lineTo(480, 250);
      ctx.lineTo(550, 290);
      ctx.stroke();
      // Arrow head
      ctx.fillStyle = '#E74C3C';
      ctx.beginPath();
      ctx.moveTo(550, 290);
      ctx.lineTo(545, 280);
      ctx.lineTo(540, 285);
      ctx.closePath();
      ctx.fill();
    }

    // Draw arrow from request to guard
    ctx.strokeStyle = '#FFFFFF';
    ctx.globalAlpha = 0.7;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(170, 190);
    ctx.lineTo(300, 190);
    ctx.stroke();
    // Arrow head
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(300, 190);
    ctx.lineTo(290, 185);
    ctx.lineTo(290, 195);
    ctx.closePath();
    ctx.fill();

    // Draw traveling dot
    ctx.globalAlpha = 1;
    const progress = phase / (Math.PI * 2);
    let dotX = 0;
    let dotY = 190;
    
    if (progress < 0.33) {
      // Moving to guard
      dotX = 170 + (progress / 0.33) * 130;
    } else if (progress < 0.66 && status === 'checking') {
      // Waiting at guard
      dotX = 360;
      dotY = 190 + Math.sin(phase * 4) * 10;
    } else if (status === 'allowed') {
      // Moving to allowed
      const localProgress = (progress - 0.66) / 0.34;
      dotX = 420 + localProgress * 130;
    } else if (status === 'denied') {
      // Moving to denied
      const localProgress = (progress - 0.66) / 0.34;
      dotX = 420 + localProgress * 130;
      dotY = 210 + localProgress * 80;
    }

    const gradient = ctx.createRadialGradient(dotX, dotY, 0, dotX, dotY, 8);
    gradient.addColorStop(0, '#FFD700');
    gradient.addColorStop(1, 'rgba(255, 215, 0, 0)');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(dotX, dotY, 8, 0, Math.PI * 2);
    ctx.fill();

    // Draw guard types
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '12px Arial';
    ctx.textAlign = 'left';
    ctx.fillText('• CanActivate', 50, 300);
    ctx.fillText('• CanDeactivate', 50, 320);
    ctx.fillText('• CanActivateChild', 250, 300);
    ctx.fillText('• CanMatch', 250, 320);
    ctx.fillText('• Resolve', 450, 300);

    // Draw status text
    ctx.textAlign = 'center';
    ctx.font = '14px Arial';
    let statusText = '';
    let statusColor = '#FFFFFF';
    if (status === 'checking') {
      statusText = 'Evaluating guard conditions...';
      statusColor = '#F7B801';
    } else if (status === 'allowed') {
      statusText = 'Guard returned true - Navigation allowed!';
      statusColor = '#2ECC71';
    } else {
      statusText = 'Guard returned false - Navigation blocked!';
      statusColor = '#E74C3C';
    }
    ctx.fillStyle = statusColor;
    ctx.fillText(statusText, canvas.width / 2, 360);

    this.animationId.set(requestAnimationFrame(this.animate));
  };
}
