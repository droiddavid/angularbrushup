import { Component, input, signal, OnInit, OnDestroy, computed } from '@angular/core';
import { AnimationData } from '../../../app/services/topics-data.service';

@Component({
  selector: 'app-dynamic-animation',
  templateUrl: './dynamic-animation.html',
  styleUrl: './dynamic-animation.scss'
})
export class DynamicAnimation implements OnInit, OnDestroy {
  readonly animationData = input.required<AnimationData>();
  readonly title = input<string>('Animation Demo');

  protected readonly currentStep = signal(0);
  protected readonly isPlaying = signal(false);
  protected readonly isPaused = signal(false);

  private animationInterval?: number;

  protected readonly animationType = computed(() => this.animationData().type);
  protected readonly steps = computed(() => this.animationData().steps);
  protected readonly duration = computed(() => this.animationData().duration);
  protected readonly trigger = computed(() => this.animationData().trigger);

  protected readonly currentStepText = computed(() => {
    const steps = this.steps();
    const current = this.currentStep();
    return steps[current] || '';
  });

  protected readonly progress = computed(() => {
    const steps = this.steps();
    const current = this.currentStep();
    return ((current + 1) / steps.length) * 100;
  });

  ngOnInit(): void {
    // Auto-start if trigger is 'auto'
    if (this.trigger() === 'auto') {
      this.startAnimation();
    }
  }

  ngOnDestroy(): void {
    this.stopAnimation();
  }

  protected startAnimation(): void {
    if (this.isPlaying()) return;

    this.isPlaying.set(true);
    this.isPaused.set(false);
    this.currentStep.set(0);

    const stepDuration = this.duration() / this.steps().length;

    this.animationInterval = window.setInterval(() => {
      const current = this.currentStep();
      const steps = this.steps();

      if (current < steps.length - 1) {
        this.currentStep.set(current + 1);
      } else {
        // Loop animation
        this.currentStep.set(0);
      }
    }, stepDuration);
  }

  protected pauseAnimation(): void {
    if (!this.isPlaying()) return;

    this.isPaused.set(true);
    this.stopAnimationInterval();
  }

  protected resumeAnimation(): void {
    if (!this.isPaused()) return;

    this.isPaused.set(false);
    const stepDuration = this.duration() / this.steps().length;

    this.animationInterval = window.setInterval(() => {
      const current = this.currentStep();
      const steps = this.steps();

      if (current < steps.length - 1) {
        this.currentStep.set(current + 1);
      } else {
        this.currentStep.set(0);
      }
    }, stepDuration);
  }

  protected stopAnimation(): void {
    this.isPlaying.set(false);
    this.isPaused.set(false);
    this.currentStep.set(0);
    this.stopAnimationInterval();
  }

  protected resetAnimation(): void {
    this.stopAnimation();
    this.currentStep.set(0);
  }

  private stopAnimationInterval(): void {
    if (this.animationInterval) {
      clearInterval(this.animationInterval);
      this.animationInterval = undefined;
    }
  }

  protected getAnimationClass(): string {
    const type = this.animationType();
    return `animation-${type}`;
  }
}
