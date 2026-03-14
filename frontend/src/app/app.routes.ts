// =============================================================================
// app.routes.ts — Application Routing Configuration
// =============================================================================
// This file defines ALL the routes (URL paths) for the application.
// Angular's Router uses these routes to determine which component to display
// when the user navigates to a specific URL.
//
// KEY CONCEPTS:
//   - Routes: An array of route configuration objects, each mapping a URL
//     path to a component.
//
//   - path: The URL segment to match (e.g., 'notes/new' matches /notes/new).
//     It should NOT start with a slash ('/').
//
//   - component: The component to display when this route is active.
//
//   - Route Parameters (:id): A colon prefix creates a dynamic segment.
//     For example, 'notes/:id' matches /notes/1, /notes/42, etc.
//     The value is accessible via ActivatedRoute.params in the component.
//
//   - Route Order MATTERS: Angular checks routes from top to bottom.
//     More specific routes should come BEFORE more general ones.
//     That's why 'notes/new' comes before 'notes/:id' — otherwise,
//     'new' would be treated as an :id parameter!
//
//   - Redirects: The '' route (empty path = root URL) redirects to make
//     the NoteListComponent the default/home page.
//
//   - Wildcard (**): Catches any URL that doesn't match a defined route.
//     This is a "catch-all" for 404 pages or redirects.
// =============================================================================

import { Routes } from '@angular/router';
import { NoteListComponent } from './components/note-list/note-list.component';
import { NoteFormComponent } from './components/note-form/note-form.component';
import { NoteDetailComponent } from './components/note-detail/note-detail.component';

export const routes: Routes = [
    // ---------------------------------------------------------------------------
    // Home Page: Display the list of all notes.
    // When the user visits the root URL (/), they see the note list.
    // ---------------------------------------------------------------------------
    { path: '', component: NoteListComponent },

    // ---------------------------------------------------------------------------
    // Create Note: Display the blank note form.
    // URL: /notes/new
    //
    // IMPORTANT: This route is BEFORE 'notes/:id' because Angular matches
    // routes in order. If 'notes/:id' came first, Angular would think 'new'
    // is an ID and try to load note with id='new', which would fail!
    // ---------------------------------------------------------------------------
    { path: 'notes/new', component: NoteFormComponent },

    // ---------------------------------------------------------------------------
    // View Note: Display a single note in read-only detail view.
    // URL: /notes/123 (where 123 is the note's ID)
    //
    // :id is a route parameter — a dynamic segment that can be any value.
    // The NoteDetailComponent reads this value using ActivatedRoute.
    // ---------------------------------------------------------------------------
    { path: 'notes/:id', component: NoteDetailComponent },

    // ---------------------------------------------------------------------------
    // Edit Note: Display the note form pre-filled with existing data.
    // URL: /notes/123/edit
    //
    // The NoteFormComponent checks for the :id parameter to determine
    // whether it's in "create" or "edit" mode.
    // ---------------------------------------------------------------------------
    { path: 'notes/:id/edit', component: NoteFormComponent },

    // ---------------------------------------------------------------------------
    // Wildcard / Catch-All: Redirect any unknown URLs to the home page.
    // '**' matches ANY path that wasn't matched by previous routes.
    // This prevents the user from seeing a blank page on invalid URLs.
    // ---------------------------------------------------------------------------
    { path: '**', redirectTo: '' }
];
