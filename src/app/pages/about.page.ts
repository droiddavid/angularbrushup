import { Component } from '@angular/core';

@Component({
  selector: 'app-about',
  template: `
    <h1>About Us</h1>
    <p>This is the about page content.</p>
  `,
  styles: [`
    :host {
      display: block;
      padding: 2rem;
    }
  `]
})
export class AboutPage {}
