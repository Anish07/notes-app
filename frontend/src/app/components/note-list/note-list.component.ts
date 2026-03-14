// =============================================================================
// note-list.component.ts — Displays All Notes in a Card Grid
// =============================================================================
// This component is the "home page" of the app. It:
//   1. Fetches all notes from the API when the component loads
//   2. Displays them in a responsive card grid
//   3. Provides buttons to view, edit, and delete each note
//   4. Shows a "Create Note" button to add new notes
//
// KEY ANGULAR CONCEPTS:
//   - @Component: A decorator that marks this class as an Angular component
//     and provides metadata (selector, template, styles, etc.)
//
//   - OnInit lifecycle hook: A method that Angular calls AFTER the component
//     is created and its inputs are set. This is where you put initialization
//     logic (like loading data from an API).
//
//   - Standalone Components (Angular 14+): Components that don't need
//     to be declared in an NgModule. They specify their own imports directly
//     in the @Component decorator. This is the modern Angular approach.
//
//   - Router: Angular's built-in navigation system. RouterLink creates
//     clickable links that navigate to different routes without a full page
//     reload (Single Page Application behavior).
// =============================================================================

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';         // Provides *ngFor, *ngIf, DatePipe
import { RouterLink } from '@angular/router';            // Provides [routerLink] directive
import { NotesService } from '../../services/notes.service';  // Our API service
import { Note } from '../../models/note.model';               // Our Note interface

@Component({
    // ---------------------------------------------------------------------------
    // selector: The HTML tag name for this component.
    // You can use <app-note-list></app-note-list> in other templates to embed it.
    // ---------------------------------------------------------------------------
    selector: 'app-note-list',

    // ---------------------------------------------------------------------------
    // standalone: true marks this as a standalone component (no NgModule needed).
    // This is the recommended approach in Angular 14+.
    // ---------------------------------------------------------------------------
    standalone: true,

    // ---------------------------------------------------------------------------
    // imports: Other modules/components this component needs.
    //   - CommonModule: Provides structural directives (*ngFor, *ngIf) and pipes
    //     (DatePipe) that we use in the template.
    //   - RouterLink: Allows us to use [routerLink] in the template for navigation.
    // ---------------------------------------------------------------------------
    imports: [CommonModule, RouterLink],

    // ---------------------------------------------------------------------------
    // templateUrl & styleUrl: Point to the external HTML and CSS files.
    // Keeping template, style, and logic in separate files improves readability.
    // ---------------------------------------------------------------------------
    templateUrl: './note-list.component.html',
    styleUrl: './note-list.component.css'
})
export class NoteListComponent implements OnInit {
    // ---------------------------------------------------------------------------
    // notes: An array to store the notes fetched from the API.
    // Initially empty — gets populated in ngOnInit().
    //
    // The type "Note[]" means "an array of Note objects".
    // ---------------------------------------------------------------------------
    notes: Note[] = [];

    // ---------------------------------------------------------------------------
    // isLoading: A boolean flag to show/hide a loading spinner.
    // Set to true while the API call is in progress, false when done.
    // ---------------------------------------------------------------------------
    isLoading = true;

    // ---------------------------------------------------------------------------
    // Constructor: Injects the NotesService.
    // The "private" keyword automatically creates a class field and assigns it.
    // ---------------------------------------------------------------------------
    constructor(private notesService: NotesService) { }

    // ---------------------------------------------------------------------------
    // ngOnInit: Called once after the component is created.
    // This is the standard place to load initial data.
    //
    // Why not in the constructor?
    //   - The constructor should only be used for simple initialization.
    //   - Side effects (like HTTP calls) belong in lifecycle hooks.
    //   - Inputs (@Input properties) aren't available in the constructor yet.
    // ---------------------------------------------------------------------------
    ngOnInit(): void {
        this.loadNotes();
    }

    // ---------------------------------------------------------------------------
    // loadNotes: Fetches all notes from the API.
    //
    // .subscribe() is how you "activate" an Observable. Without subscribing,
    // the HTTP request is never made (Observables are "lazy").
    //
    // The subscribe callback receives the data when the API responds.
    // We store the notes in our component property and set isLoading to false.
    // ---------------------------------------------------------------------------
    loadNotes(): void {
        this.isLoading = true;

        this.notesService.getNotes().subscribe({
            // next: Called when data arrives successfully
            next: (data) => {
                this.notes = data;
                this.isLoading = false;
            },
            // error: Called if the HTTP request fails
            error: (err) => {
                console.error('Failed to load notes:', err);
                this.isLoading = false;
            }
        });
    }

    // ---------------------------------------------------------------------------
    // deleteNote: Deletes a note after user confirmation.
    //
    // confirm(): A built-in browser function that shows a dialog with OK/Cancel.
    // If the user clicks OK, we proceed with deletion.
    //
    // After successful deletion, we reload the notes list to reflect the change.
    // ---------------------------------------------------------------------------
    deleteNote(id: number): void {
        // Show a confirmation dialog to prevent accidental deletions
        if (confirm('Are you sure you want to delete this note?')) {
            this.notesService.deleteNote(id).subscribe({
                next: () => {
                    // Reload the list after successful deletion
                    this.loadNotes();
                },
                error: (err) => {
                    console.error('Failed to delete note:', err);
                }
            });
        }
    }
}
