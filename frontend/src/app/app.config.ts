// =============================================================================
// app.config.ts — Application-Level Configuration
// =============================================================================
// This file configures the core services that the entire Angular application
// needs. In standalone Angular (14+), this replaces the traditional AppModule.
//
// KEY CONCEPTS:
//   - ApplicationConfig: A configuration object that defines the providers
//     (services) available throughout the app.
//
//   - Providers: Services that Angular's DI system makes available for
//     injection. Each provider tells Angular HOW to create an instance
//     of a service when it's requested.
//
//   - provideRouter(): Sets up Angular's Router with our route definitions.
//     Without this, [routerLink] and <router-outlet> wouldn't work.
//
//   - provideHttpClient(): Sets up Angular's HttpClient for making HTTP
//     requests. Without this, our NotesService would throw an error
//     because it wouldn't be able to inject HttpClient.
//
//   - provideZoneChangeDetection(): Configures how Angular detects changes
//     to update the DOM. "eventCoalescing: true" is a performance optimization
//     that batches multiple DOM updates into a single change detection cycle.
// =============================================================================

import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';  // Required for HttpClient

import { routes } from './app.routes';

/**
 * The root application configuration.
 * This is passed to bootstrapApplication() in main.ts.
 */
export const appConfig: ApplicationConfig = {
  providers: [
    // -------------------------------------------------------------------------
    // provideZoneChangeDetection:
    // Angular uses "Zone.js" to automatically detect when data changes
    // (e.g., after an HTTP response or a click event) and update the UI.
    //
    // eventCoalescing: true — Performance optimization that combines multiple
    // change detection cycles triggered by browser events into a single cycle.
    // For example, if a click triggers 3 events, Angular runs change detection
    // once instead of three times.
    // -------------------------------------------------------------------------
    provideZoneChangeDetection({ eventCoalescing: true }),

    // -------------------------------------------------------------------------
    // provideRouter:
    // Registers the Angular Router with our route definitions (from app.routes.ts).
    // This enables:
    //   - URL-based navigation (clicking links, browser back/forward)
    //   - <router-outlet> to display the correct component
    //   - [routerLink] directive for navigation links
    //   - ActivatedRoute for reading URL parameters
    // -------------------------------------------------------------------------
    provideRouter(routes),

    // -------------------------------------------------------------------------
    // provideHttpClient:
    // Registers the HttpClient service so it can be injected anywhere in the app.
    // This is REQUIRED for our NotesService to make API calls.
    //
    // Without this, you'd get an error like:
    //   "NullInjectorError: No provider for HttpClient!"
    //
    // In older Angular (before 15), you'd import HttpClientModule in AppModule
    // instead. provideHttpClient() is the modern standalone equivalent.
    // -------------------------------------------------------------------------
    provideHttpClient()
  ]
};
