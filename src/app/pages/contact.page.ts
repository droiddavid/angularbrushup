import { Component } from '@angular/core';

@Component({
  selector: 'app-contact',
  template: `
    <h1>Contact</h1>
    <p>Get in touch with us here.</p>
  `,
  styles: [`
    :host {
      display: block;
      padding: 2rem;
    }
  `]
})
export class ContactPage {}
