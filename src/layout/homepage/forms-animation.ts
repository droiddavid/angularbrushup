import { Component, ElementRef, OnInit, OnDestroy, viewChild, effect } from '@angular/core';

@Component({
  selector: 'app-forms-animation',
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
export class FormsAnimationCanvas implements OnInit, OnDestroy {
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('animationCanvas');
  private ctx!: CanvasRenderingContext2D;
  private animationId?: number;
  private time = 0;
  private typingText = '';
  private typingSpeed = 0.05;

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
    const fullText = 'John Doe';
    
    const animate = () => {
      this.time += 0.016;
      this.ctx.clearRect(0, 0, 800, 500);

      // Update typing
      const targetLength = Math.floor((Math.sin(this.time * 0.5) + 1) / 2 * fullText.length);
      this.typingText = fullText.substring(0, targetLength);

      // Draw input field
      this.drawInputField(this.typingText);

      // Draw FormControl
      this.drawFormControl(this.typingText);

      // Draw Observable stream
      this.drawObservableStream();

      // Draw Subscribers
      this.drawSubscribers();

      // Draw data flow
      this.drawDataFlow();

      this.animationId = requestAnimationFrame(animate);
    };

    animate();
  }

  private drawInputField(text: string): void {
    // Input box
    this.ctx.fillStyle = '#fff';
    this.ctx.strokeStyle = '#007bff';
    this.ctx.lineWidth = 2;
    this.ctx.fillRect(100, 50, 300, 50);
    this.ctx.strokeRect(100, 50, 300, 50);

    // Label
    this.ctx.fillStyle = '#666';
    this.ctx.font = '12px Arial';
    this.ctx.textAlign = 'left';
    this.ctx.fillText('Name:', 100, 45);

    // Typed text
    this.ctx.fillStyle = '#333';
    this.ctx.font = '18px Arial';
    this.ctx.fillText(text, 110, 82);

    // Cursor
    if (Math.floor(this.time * 2) % 2 === 0) {
      this.ctx.fillStyle = '#007bff';
      const textWidth = this.ctx.measureText(text).width;
      this.ctx.fillRect(110 + textWidth + 2, 65, 2, 20);
    }
  }

  private drawFormControl(text: string): void {
    // FormControl box
    this.ctx.fillStyle = '#e3f2fd';
    this.ctx.strokeStyle = '#007bff';
    this.ctx.lineWidth = 2;
    this.ctx.fillRect(100, 180, 300, 100);
    this.ctx.strokeRect(100, 180, 300, 100);

    // Title
    this.ctx.fillStyle = '#007bff';
    this.ctx.font = 'bold 16px Arial';
    this.ctx.textAlign = 'left';
    this.ctx.fillText('FormControl', 110, 205);

    // Value
    this.ctx.fillStyle = '#333';
    this.ctx.font = '14px "Courier New"';
    this.ctx.fillText(`value: "${text}"`, 110, 235);
    this.ctx.fillText(`status: ${text.length > 0 ? 'VALID' : 'INVALID'}`, 110, 255);

    // Pulse effect
    if (text.length > 0) {
      const pulse = Math.sin(this.time * 3) * 0.5 + 0.5;
      this.ctx.shadowBlur = 10 * pulse;
      this.ctx.shadowColor = '#28a745';
      this.ctx.fillStyle = '#28a745';
      this.ctx.beginPath();
      this.ctx.arc(375, 190, 8, 0, Math.PI * 2);
      this.ctx.fill();
      this.ctx.shadowBlur = 0;
    }
  }

  private drawObservableStream(): void {
    // Observable pipe
    this.ctx.strokeStyle = '#ffc107';
    this.ctx.lineWidth = 4;
    this.ctx.beginPath();
    this.ctx.moveTo(450, 230);
    this.ctx.lineTo(550, 230);
    this.ctx.stroke();

    // Observable label
    this.ctx.fillStyle = '#ffc107';
    this.ctx.font = 'bold 14px Arial';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('valueChanges$', 500, 220);

    // Flowing particles
    for (let i = 0; i < 3; i++) {
      const x = 450 + ((this.time * 50 + i * 30) % 100);
      this.ctx.fillStyle = '#ffc107';
      this.ctx.beginPath();
      this.ctx.arc(x, 230, 5, 0, Math.PI * 2);
      this.ctx.fill();
    }
  }

  private drawSubscribers(): void {
    const subscribers = [
      { label: 'Validator', y: 350, icon: '✓' },
      { label: 'API Call', y: 400, icon: '📡' },
      { label: 'UI Update', y: 450, icon: '🎨' }
    ];

    subscribers.forEach(sub => {
      // Box
      this.ctx.fillStyle = '#f0f0f0';
      this.ctx.strokeStyle = '#28a745';
      this.ctx.lineWidth = 2;
      this.ctx.fillRect(550, sub.y - 25, 200, 40);
      this.ctx.strokeRect(550, sub.y - 25, 200, 40);

      // Icon
      this.ctx.font = '20px Arial';
      this.ctx.textAlign = 'left';
      this.ctx.fillText(sub.icon, 560, sub.y + 5);

      // Label
      this.ctx.fillStyle = '#333';
      this.ctx.font = '14px Arial';
      this.ctx.fillText(sub.label, 590, sub.y + 5);

      // Activity indicator
      const pulse = Math.sin(this.time * 2 + sub.y) * 0.5 + 0.5;
      this.ctx.fillStyle = `rgba(40, 167, 69, ${pulse})`;
      this.ctx.beginPath();
      this.ctx.arc(735, sub.y, 6, 0, Math.PI * 2);
      this.ctx.fill();
    });
  }

  private drawDataFlow(): void {
    // Arrow from input to FormControl
    this.drawFlowArrow(250, 100, 250, 180, '#007bff');

    // Arrows from FormControl to Observable
    this.drawFlowArrow(400, 230, 450, 230, '#ffc107');

    // Arrows from Observable to Subscribers
    const subscriberYs = [350, 400, 450];
    subscriberYs.forEach(y => {
      this.drawFlowArrow(550, 230, 550, y, '#28a745');
    });
  }

  private drawFlowArrow(x1: number, y1: number, x2: number, y2: number, color: string): void {
    this.ctx.strokeStyle = color;
    this.ctx.lineWidth = 2;
    this.ctx.beginPath();
    this.ctx.moveTo(x1, y1);
    this.ctx.lineTo(x2, y2);
    this.ctx.stroke();

    // Arrowhead
    const angle = Math.atan2(y2 - y1, x2 - x1);
    this.ctx.fillStyle = color;
    this.ctx.beginPath();
    this.ctx.moveTo(x2, y2);
    this.ctx.lineTo(x2 - 10 * Math.cos(angle - Math.PI / 6), y2 - 10 * Math.sin(angle - Math.PI / 6));
    this.ctx.lineTo(x2 - 10 * Math.cos(angle + Math.PI / 6), y2 - 10 * Math.sin(angle + Math.PI / 6));
    this.ctx.fill();
  }
}
