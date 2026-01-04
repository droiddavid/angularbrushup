import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class NavigationService {
  // Current active view/page
  readonly currentView = signal<string>('home');

  // Method to navigate to a different view
  navigateTo(view: string): void {
    this.currentView.set(view);
  }
}
