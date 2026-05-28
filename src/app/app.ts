import { Component, inject, signal } from '@angular/core';
import { RouterOutlet, Router, NavigationEnd } from '@angular/router';
import { DialogVariant } from './models/dialog.model';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  private router = inject(Router);
  currentVariant = signal<DialogVariant | null>(null);

  constructor() {
    this.router.events.subscribe(e => {
      if (e instanceof NavigationEnd) {
        const url = e.urlAfterRedirects;
        this.currentVariant.set(
          url.includes('variante-a') ? 'A' : url.includes('variante-b') ? 'B' : null
        );
      }
    });
  }

  restart(): void {
    window.location.reload();
  }
}
