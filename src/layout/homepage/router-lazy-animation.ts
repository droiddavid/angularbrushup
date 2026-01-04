import { Component, OnInit, OnDestroy, ElementRef, ViewChild, signal } from '@angular/core';

@Component({
  selector: 'app-router-lazy-animation',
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
export class RouterLazyAnimationCanvas implements OnInit, OnDestroy {
  @ViewChild('canvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;
  
  private animationId = signal<number | null>(null);
  private ctx = signal<CanvasRenderingContext2D | null>(null);
  private time = signal<number>(0);
  private loadProgress = signal<number>(0);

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

    // Update time and load progress
    this.time.update(t => t + 0.015);
    const time = this.time();
    
    // Cyclic loading animation
    const cycle = (time % 10) / 10;
    this.loadProgress.set(cycle);
    const progress = this.loadProgress();

    // Draw title
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 24px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Lazy Loading Modules', canvas.width / 2, 50);

    // Draw initial bundle
    ctx.fillStyle = '#4ECDC4';
    ctx.fillRect(50, 120, 150, 100);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '16px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Initial Bundle', 125, 160);
    ctx.font = '12px Arial';
    ctx.fillText('(Small & Fast)', 125, 180);
    ctx.font = 'bold 20px Arial';
    ctx.fillText('100 KB', 125, 205);

    // Draw lazy modules (unloaded state)
    const modules = [
      { name: 'Admin', x: 300, y: 80, loaded: progress > 0.3 },
      { name: 'Dashboard', x: 450, y: 80, loaded: progress > 0.5 },
      { name: 'Reports', x: 600, y: 80, loaded: progress > 0.7 },
      { name: 'Settings', x: 300, y: 200, loaded: progress > 0.4 },
      { name: 'Profile', x: 450, y: 200, loaded: progress > 0.6 },
      { name: 'Analytics', x: 600, y: 200, loaded: progress > 0.8 }
    ];

    modules.forEach((module, index) => {
      // Module box
      if (module.loaded) {
        ctx.fillStyle = '#2ECC71';
        ctx.globalAlpha = 1;
      } else {
        ctx.fillStyle = '#95A5A6';
        ctx.globalAlpha = 0.3;
      }
      
      ctx.fillRect(module.x, module.y, 100, 80);
      
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '14px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(module.name, module.x + 50, module.y + 35);
      ctx.font = '10px Arial';
      ctx.fillText(module.loaded ? 'Loaded' : 'Not Loaded', module.x + 50, module.y + 55);
      
      // Draw checkmark for loaded modules
      if (module.loaded) {
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(module.x + 30, module.y + 65);
        ctx.lineTo(module.x + 40, module.y + 72);
        ctx.lineTo(module.x + 70, module.y + 50);
        ctx.stroke();
      }
    });

    // Draw loading indicator
    if (progress < 0.9) {
      const loadingModuleIndex = Math.floor(progress * modules.length);
      if (loadingModuleIndex < modules.length) {
        const loadingModule = modules[loadingModuleIndex];
        const localProgress = (progress * modules.length) - loadingModuleIndex;
        
        // Loading bar
        ctx.fillStyle = 'rgba(241, 196, 15, 0.3)';
        ctx.fillRect(loadingModule.x, loadingModule.y - 15, 100, 8);
        ctx.fillStyle = '#F1C40F';
        ctx.fillRect(loadingModule.x, loadingModule.y - 15, 100 * localProgress, 8);
        
        // Loading dots
        const dots = Math.floor(time * 3) % 4;
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('Loading' + '.'.repeat(dots), loadingModule.x + 50, loadingModule.y - 20);
      }
    }

    // Draw network requests visualization
    ctx.globalAlpha = 0.5;
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    
    modules.forEach((module) => {
      if (module.loaded) {
        ctx.beginPath();
        ctx.moveTo(200, 170);
        ctx.lineTo(module.x, module.y + 40);
        ctx.stroke();
      }
    });
    
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;

    // Draw chunks traveling from bundle
    modules.forEach((module, index) => {
      if (progress > index * 0.15 && progress < (index * 0.15 + 0.3)) {
        const localProgress = (progress - index * 0.15) / 0.3;
        const startX = 200;
        const startY = 170;
        const endX = module.x;
        const endY = module.y + 40;
        
        const chunkX = startX + (endX - startX) * localProgress;
        const chunkY = startY + (endY - startY) * localProgress;
        
        ctx.fillStyle = '#F39C12';
        ctx.beginPath();
        ctx.arc(chunkX, chunkY, 6, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // Draw benefits
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '14px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('✓ Faster Initial Load', 150, 320);
    ctx.fillText('✓ On-Demand Loading', 400, 320);
    ctx.fillText('✓ Better Performance', 650, 320);

    // Draw cycle indicator
    ctx.font = '12px Arial';
    if (progress < 0.9) {
      ctx.fillStyle = '#F1C40F';
      ctx.fillText(`Loading modules... ${Math.floor(progress * 100)}%`, canvas.width / 2, 360);
    } else {
      ctx.fillStyle = '#2ECC71';
      ctx.fillText('All requested modules loaded!', canvas.width / 2, 360);
    }

    this.animationId.set(requestAnimationFrame(this.animate));
  };
}
