import { Component, OnInit, OnDestroy, ElementRef, ViewChild, signal } from '@angular/core';

@Component({
  selector: 'app-forms-validation-animation',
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
export class FormsValidationAnimationCanvas implements OnInit, OnDestroy {
  @ViewChild('canvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;
  
  private animationId = signal<number | null>(null);
  private ctx = signal<CanvasRenderingContext2D | null>(null);
  private time = signal<number>(0);
  private inputValue = signal<string>('');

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

    // Simulate typing animation
    const cycle = Math.floor(time) % 3;
    const testValues = ['a', 'test', 'test@example.com'];
    this.inputValue.set(testValues[cycle]);
    const value = this.inputValue();

    // Draw title
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 24px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Form Validation Process', canvas.width / 2, 50);

    // Draw input field
    const isValid = value.includes('@') && value.includes('.');
    const isEmpty = value.length === 0;
    const isTooShort = value.length > 0 && value.length < 3;
    
    ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.fillRect(150, 100, 500, 60);
    
    // Border color based on validation
    if (isValid) {
      ctx.strokeStyle = '#2ECC71';
    } else if (isEmpty) {
      ctx.strokeStyle = '#95A5A6';
    } else {
      ctx.strokeStyle = '#E74C3C';
    }
    ctx.lineWidth = 3;
    ctx.strokeRect(150, 100, 500, 60);

    // Input value
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '20px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(value + '|', 170, 138);

    // Label
    ctx.font = '14px Arial';
    ctx.fillText('Email Address', 170, 95);

    // Validators running
    const validators = [
      { 
        name: 'Required', 
        x: 100, 
        y: 220,
        passed: value.length > 0,
        icon: '!'
      },
      { 
        name: 'MinLength(3)', 
        x: 250, 
        y: 220,
        passed: value.length >= 3,
        icon: '≥'
      },
      { 
        name: 'Email Format', 
        x: 420, 
        y: 220,
        passed: value.includes('@'),
        icon: '@'
      },
      { 
        name: 'Valid Domain', 
        x: 600, 
        y: 220,
        passed: value.includes('@') && value.includes('.'),
        icon: '.'
      }
    ];

    validators.forEach((validator, index) => {
      const pulse = Math.sin(time + index * 0.5);
      const boxColor = validator.passed ? '#2ECC71' : '#E74C3C';
      const alpha = validator.passed ? 1 : 0.5 + pulse * 0.3;

      // Validator box
      ctx.globalAlpha = alpha;
      ctx.fillStyle = boxColor;
      ctx.fillRect(validator.x, validator.y, 120, 80);
      ctx.globalAlpha = 1;

      // Border
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.strokeRect(validator.x, validator.y, 120, 80);

      // Icon
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 24px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(validator.icon, validator.x + 60, validator.y + 35);

      // Name
      ctx.font = '12px Arial';
      ctx.fillText(validator.name, validator.x + 60, validator.y + 60);

      // Status
      ctx.font = 'bold 14px Arial';
      ctx.fillText(validator.passed ? '✓' : '✗', validator.x + 60, validator.y + 78);

      // Arrow from input to validator
      if (index < 2) {
        ctx.globalAlpha = 0.3;
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(400, 160);
        ctx.lineTo(validator.x + 60, validator.y);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.globalAlpha = 1;
      }
    });

    // Draw validation result
    const resultY = 340;
    if (isValid) {
      ctx.fillStyle = '#2ECC71';
      ctx.fillRect(250, resultY, 300, 50);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 20px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('✓ Valid - Ready to Submit', 400, resultY + 32);
    } else if (!isEmpty) {
      ctx.fillStyle = '#E74C3C';
      ctx.fillRect(250, resultY, 300, 50);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 20px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('✗ Invalid - Fix Errors', 400, resultY + 32);
    } else {
      ctx.fillStyle = '#95A5A6';
      ctx.fillRect(250, resultY, 300, 50);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 20px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('Waiting for Input...', 400, resultY + 32);
    }

    this.animationId.set(requestAnimationFrame(this.animate));
  };
}
