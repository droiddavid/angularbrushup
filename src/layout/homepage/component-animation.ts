import { Component, ElementRef, OnInit, OnDestroy, viewChild, effect } from '@angular/core';

@Component({
  selector: 'app-component-animation',
  template: `
    <div class="canvas-container">
      <canvas #animationCanvas width="900" height="600"></canvas>
      <div class="animation-legend">
        <div class="legend-item">
          <span class="legend-color" style="background: #007bff;"></span>
          <span>Initialization Phase</span>
        </div>
        <div class="legend-item">
          <span class="legend-color" style="background: #28a745;"></span>
          <span>Change Detection Phase</span>
        </div>
        <div class="legend-item">
          <span class="legend-color" style="background: #ffc107;"></span>
          <span>Rendering Phase</span>
        </div>
        <div class="legend-item">
          <span class="legend-color" style="background: #dc3545;"></span>
          <span>Destruction Phase</span>
        </div>
        <div class="legend-item">
          <span class="legend-color pulse"></span>
          <span>Active Hook</span>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .canvas-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 1rem;
      padding: 2rem;
      background: #f9f9f9;
      border-radius: 8px;
    }

    canvas {
      border: 2px solid #ddd;
      border-radius: 8px;
      background: white;
    }

    .animation-legend {
      display: flex;
      gap: 1.5rem;
      flex-wrap: wrap;
      justify-content: center;
    }

    .legend-item {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.9rem;
    }

    .legend-color {
      width: 20px;
      height: 20px;
      border-radius: 4px;
      border: 1px solid #ccc;

      &.pulse {
        background: linear-gradient(90deg, #007bff, #28a745, #ffc107, #dc3545);
        animation: pulse 2s ease-in-out infinite;
      }
    }

    @keyframes pulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.5; }
    }
  `]
})
export class ComponentAnimationCanvas implements OnInit, OnDestroy {
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('animationCanvas');
  private ctx!: CanvasRenderingContext2D;
  private animationId?: number;
  private time = 0;
  private currentHookIndex = -1;
  private hookProgress = 0;
  private pauseTime = 0;

  private readonly lifecycleHooks = [
    { order: 1, name: 'ngOnChanges', color: '#007bff', phase: 'Init', description: 'When input properties change' },
    { order: 2, name: 'ngOnInit', color: '#007bff', phase: 'Init', description: 'Component initialization' },
    { order: 3, name: 'ngDoCheck', color: '#28a745', phase: 'Check', description: 'Custom change detection' },
    { order: 4, name: 'ngAfterContentInit', color: '#28a745', phase: 'Check', description: 'After content projection' },
    { order: 5, name: 'ngAfterContentChecked', color: '#28a745', phase: 'Check', description: 'After content checked' },
    { order: 6, name: 'ngAfterViewInit', color: '#ffc107', phase: 'View', description: 'After view initialization' },
    { order: 7, name: 'ngAfterViewChecked', color: '#ffc107', phase: 'View', description: 'After view checked' },
    { order: 8, name: 'ngOnDestroy', color: '#dc3545', phase: 'Destroy', description: 'Component cleanup' }
  ];

  constructor() {
    effect(() => {
      const canvasEl = this.canvas()?.nativeElement;
      if (canvasEl) {
        this.ctx = canvasEl.getContext('2d')!;
        this.startAnimation();
      }
    });
  }

  ngOnInit(): void {
    // Animation starts in effect
  }

  ngOnDestroy(): void {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }
  }

  private startAnimation(): void {
    const animate = () => {
      this.time += 0.016; // ~60fps
      this.ctx.clearRect(0, 0, 900, 600);

      // Update hook progression
      if (this.pauseTime > 0) {
        this.pauseTime -= 0.016;
      } else {
        this.hookProgress += 0.008;
        if (this.hookProgress >= 1) {
          this.hookProgress = 0;
          this.currentHookIndex++;
          if (this.currentHookIndex >= this.lifecycleHooks.length) {
            this.currentHookIndex = -1;
            this.pauseTime = 1.5; // Pause before restart
          } else {
            this.pauseTime = 0.8; // Pause between hooks
          }
        }
      }

      // Draw title
      this.ctx.fillStyle = '#333';
      this.ctx.font = 'bold 20px Arial';
      this.ctx.textAlign = 'center';
      this.ctx.fillText('Angular Component Lifecycle Hooks', 450, 35);

      // Draw component box
      this.drawComponentBox();

      // Draw lifecycle timeline
      this.drawLifecycleTimeline();

      // Draw active hook detail
      if (this.currentHookIndex >= 0) {
        this.drawActiveHookDetail(this.lifecycleHooks[this.currentHookIndex]);
      }

      // Draw progress indicator
      this.drawProgressIndicator();

      this.animationId = requestAnimationFrame(animate);
    };

    animate();
  }

  private drawComponentBox(): void {
    // Main component container
    this.ctx.fillStyle = '#f8f9fa';
    this.ctx.strokeStyle = '#6c757d';
    this.ctx.lineWidth = 2;
    this.ctx.fillRect(50, 60, 200, 500);
    this.ctx.strokeRect(50, 60, 200, 500);

    // Component label
    this.ctx.fillStyle = '#495057';
    this.ctx.font = 'bold 16px Arial';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('Angular Component', 150, 85);

    // Component icon
    this.ctx.font = '40px Arial';
    this.ctx.fillText('⚙️', 150, 130);

    // Status indicator
    if (this.currentHookIndex >= 0 && this.currentHookIndex < this.lifecycleHooks.length) {
      const hook = this.lifecycleHooks[this.currentHookIndex];
      const pulse = Math.sin(this.time * 5) * 0.3 + 0.7;
      
      this.ctx.shadowBlur = 15 * pulse;
      this.ctx.shadowColor = hook.color;
      this.ctx.fillStyle = hook.color;
      this.ctx.beginPath();
      this.ctx.arc(150, 160, 8, 0, Math.PI * 2);
      this.ctx.fill();
      this.ctx.shadowBlur = 0;

      this.ctx.fillStyle = '#495057';
      this.ctx.font = '12px Arial';
      this.ctx.fillText('Executing...', 150, 185);
    }
  }

  private drawLifecycleTimeline(): void {
    const startX = 320;
    const startY = 100;
    const spacing = 60;

    this.lifecycleHooks.forEach((hook, index) => {
      const y = startY + index * spacing;
      const isActive = index === this.currentHookIndex;
      const isPast = index < this.currentHookIndex;

      // Connection line
      if (index > 0) {
        this.ctx.strokeStyle = isPast ? hook.color : '#e0e0e0';
        this.ctx.lineWidth = 3;
        this.ctx.beginPath();
        this.ctx.moveTo(startX + 25, y - spacing + 25);
        this.ctx.lineTo(startX + 25, y);
        this.ctx.stroke();
      }

      // Hook circle
      this.ctx.fillStyle = isActive ? hook.color : (isPast ? hook.color : '#e0e0e0');
      this.ctx.strokeStyle = '#fff';
      this.ctx.lineWidth = 3;
      
      if (isActive) {
        const pulseSize = Math.sin(this.time * 5) * 5 + 25;
        this.ctx.shadowBlur = 20;
        this.ctx.shadowColor = hook.color;
        this.ctx.beginPath();
        this.ctx.arc(startX + 25, y + 25, pulseSize, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.shadowBlur = 0;
      } else {
        this.ctx.beginPath();
        this.ctx.arc(startX + 25, y + 25, 25, 0, Math.PI * 2);
        this.ctx.fill();
      }
      
      this.ctx.stroke();

      // Order number
      this.ctx.fillStyle = '#fff';
      this.ctx.font = 'bold 18px Arial';
      this.ctx.textAlign = 'center';
      this.ctx.textBaseline = 'middle';
      this.ctx.fillText(hook.order.toString(), startX + 25, y + 25);

      // Hook name
      this.ctx.fillStyle = isActive ? hook.color : (isPast ? '#333' : '#999');
      this.ctx.font = isActive ? 'bold 16px Arial' : '14px Arial';
      this.ctx.textAlign = 'left';
      this.ctx.textBaseline = 'top';
      this.ctx.fillText(hook.name, startX + 65, y + 10);

      // Phase label
      this.ctx.fillStyle = '#666';
      this.ctx.font = '11px Arial';
      this.ctx.fillText(`[${hook.phase}]`, startX + 65, y + 32);

      // Checkmark for completed
      if (isPast && !isActive) {
        this.ctx.fillStyle = '#28a745';
        this.ctx.font = '20px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('✓', startX + 25, y + 25);
      }

      // Animated arrow pointing to active hook
      if (isActive) {
        const arrowX = startX - 30;
        const arrowY = y + 25;
        const bounce = Math.sin(this.time * 4) * 5;
        
        this.ctx.fillStyle = hook.color;
        this.ctx.font = '30px Arial';
        this.ctx.textAlign = 'right';
        this.ctx.fillText('→', arrowX + bounce, arrowY + 10);
      }
    });
  }

  private drawActiveHookDetail(hook: any): void {
    const boxX = 600;
    const boxY = 150;
    const boxWidth = 260;
    const boxHeight = 180;

    // Detail box
    this.ctx.fillStyle = '#fff';
    this.ctx.strokeStyle = hook.color;
    this.ctx.lineWidth = 3;
    this.ctx.fillRect(boxX, boxY, boxWidth, boxHeight);
    this.ctx.strokeRect(boxX, boxY, boxWidth, boxHeight);

    // Header
    this.ctx.fillStyle = hook.color;
    this.ctx.fillRect(boxX, boxY, boxWidth, 40);

    this.ctx.fillStyle = '#fff';
    this.ctx.font = 'bold 16px Arial';
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    this.ctx.fillText('Currently Executing', boxX + boxWidth / 2, boxY + 20);

    // Hook name
    this.ctx.fillStyle = '#333';
    this.ctx.font = 'bold 18px "Courier New"';
    this.ctx.textAlign = 'left';
    this.ctx.fillText(hook.name, boxX + 15, boxY + 70);

    // Description
    this.ctx.fillStyle = '#666';
    this.ctx.font = '13px Arial';
    this.wrapText(hook.description, boxX + 15, boxY + 100, boxWidth - 30, 20);

    // Phase info
    this.ctx.fillStyle = hook.color;
    this.ctx.font = 'bold 12px Arial';
    this.ctx.fillText(`Phase: ${hook.phase}`, boxX + 15, boxY + 150);

    // Progress bar
    this.ctx.fillStyle = '#e0e0e0';
    this.ctx.fillRect(boxX + 15, boxY + 165, boxWidth - 30, 8);
    this.ctx.fillStyle = hook.color;
    this.ctx.fillRect(boxX + 15, boxY + 165, (boxWidth - 30) * this.hookProgress, 8);
  }

  private drawProgressIndicator(): void {
    this.ctx.fillStyle = '#666';
    this.ctx.font = '14px Arial';
    this.ctx.textAlign = 'left';
    
    const totalHooks = this.lifecycleHooks.length;
    const completed = Math.max(0, this.currentHookIndex);
    const progressText = this.currentHookIndex >= 0 
      ? `Progress: ${completed + 1}/${totalHooks} hooks`
      : 'Waiting to start...';
    
    this.ctx.fillText(progressText, 50, 575);

    // Cycle counter
    if (this.currentHookIndex === -1 && this.pauseTime > 0) {
      this.ctx.fillStyle = '#28a745';
      this.ctx.font = 'bold 14px Arial';
      this.ctx.textAlign = 'right';
      this.ctx.fillText('✓ Cycle Complete - Restarting...', 850, 575);
    }
  }

  private wrapText(text: string, x: number, y: number, maxWidth: number, lineHeight: number): void {
    const words = text.split(' ');
    let line = '';
    let currentY = y;

    for (let i = 0; i < words.length; i++) {
      const testLine = line + words[i] + ' ';
      const metrics = this.ctx.measureText(testLine);
      
      if (metrics.width > maxWidth && i > 0) {
        this.ctx.fillText(line, x, currentY);
        line = words[i] + ' ';
        currentY += lineHeight;
      } else {
        line = testLine;
      }
    }
    this.ctx.fillText(line, x, currentY);
  }
}
