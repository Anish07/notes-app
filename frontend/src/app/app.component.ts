// =============================================================================
// app.component.ts — The Root Component (App Shell)
// =============================================================================
// Every Angular application has exactly ONE root component — the AppComponent.
// It wraps the entire application and provides the common layout elements
// that appear on every page (like the navigation bar).
//
// <router-outlet> is a special Angular directive that acts as a placeholder.
// The Router replaces it with the component matching the current URL.
// Think of it as a "window" that shows different components as you navigate:
//   - URL: /           → <router-outlet> shows NoteListComponent
//   - URL: /notes/new  → <router-outlet> shows NoteFormComponent
//   - URL: /notes/5    → <router-outlet> shows NoteDetailComponent
// =============================================================================

import { Component } from '@angular/core';
import { RouterOutlet, RouterLink } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  // RouterOutlet: Needed for <router-outlet> in the template.
  // RouterLink: Needed for [routerLink] on the nav title link.
  imports: [RouterOutlet, RouterLink],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  // ---------------------------------------------------------------------------
  // title: The application title displayed in the navbar.
  // This is a simple property — Angular's interpolation {{ title }} will
  // display it in the template.
  // ---------------------------------------------------------------------------
  title = 'Notes App';
}
