import { Component, OnInit, OnDestroy, ElementRef, ViewChild, signal } from '@angular/core';

@Component({
  selector: 'app-forms-arrays-animation',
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
export class FormsArraysAnimationCanvas implements OnInit, OnDestroy {
  @ViewChild('canvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;
  
  private animationId = signal<number | null>(null);
  private ctx = signal<CanvasRenderingContext2D | null>(null);
  private time = signal<number>(0);
  private itemCount = signal<number>(1);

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

    // Update time
    this.time.update(t => t + 0.02);
    const time = this.time();

    // Cycle through adding and removing items
    const cycle = (time * 0.3) % 2;
    if (cycle < 1) {
      // Adding phase
      this.itemCount.set(Math.min(Math.floor(cycle * 5) + 1, 5));
    } else {
      // Removing phase
      this.itemCount.set(Math.max(5 - Math.floor((cycle - 1) * 5), 1));
    }
    const count = this.itemCount();

    // Draw title
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 24px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('FormArray - Dynamic Controls', canvas.width / 2, 50);

    // Draw FormArray container
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 3;
    ctx.setLineDash([10, 5]);
    ctx.strokeRect(100, 90, 600, 220);
    ctx.setLineDash([]);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '16px Arial';
    ctx.textAlign = 'left';
    ctx.fillText('FormArray (emails)', 110, 110);
    ctx.font = '14px Arial';
    ctx.fillText(`length: ${count}`, 110, 130);

    // Draw form controls in the array
    const emails = ['user@email.com', 'admin@site.com', 'contact@web.com', 'info@app.com', 'support@org.com'];
    
    for (let i = 0; i < count; i++) {
      const y = 150 + i * 50;
      const isNew = i === count - 1 && cycle < 1 && (cycle * 5) % 1 > 0.5;
      const isRemoving = i === count && cycle >= 1 && ((cycle - 1) * 5) % 1 > 0.5;
      
      let alpha = 1;
      if (isNew) {
        alpha = ((cycle * 5) % 1 - 0.5) * 2;
      } else if (isRemoving) {
        alpha = 1 - (((cycle - 1) * 5) % 1 - 0.5) * 2;
      }

      ctx.globalAlpha = alpha;

      // Control box
      ctx.fillStyle = '#4ECDC4';
      ctx.fillRect(120, y, 480, 35);
      
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.strokeRect(120, y, 480, 35);

      // Index label
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 14px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(`[${i}]`, 140, y + 22);

      // Email value
      ctx.font = '14px monospace';
      ctx.textAlign = 'left';
      ctx.fillText(emails[i], 170, y + 22);

      // Remove button
      if (count > 1) {
        ctx.fillStyle = '#E74C3C';
        ctx.fillRect(610, y, 25, 35);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 18px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('×', 622, y + 24);
      }
    }

    ctx.globalAlpha = 1;

    // Draw add button
    const addButtonY = 150 + count * 50;
    const addPulse = Math.sin(time * 3) * 0.1 + 0.9;
    ctx.globalAlpha = addPulse;
    ctx.fillStyle = '#2ECC71';
    ctx.fillRect(120, addButtonY, 480, 40);
    ctx.globalAlpha = 1;
    
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2;
    ctx.strokeRect(120, addButtonY, 480, 40);
    
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 16px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('+ Add Email', 360, addButtonY + 25);

    // Draw action indicators
    ctx.font = '14px Arial';
    if (cycle < 1) {
      ctx.fillStyle = '#2ECC71';
      ctx.fillText('Adding controls...', 400, 330);
    } else {
      ctx.fillStyle = '#E74C3C';
      ctx.fillText('Removing controls...', 400, 330);
    }

    // Draw methods
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '12px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('push() • removeAt() • insert() • clear() • at()', 400, 365);

    this.animationId.set(requestAnimationFrame(this.animate));
  };
}
