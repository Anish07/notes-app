// =============================================================================
// note-detail.component.ts — Read-Only Note Detail View
// =============================================================================
// This component displays a single note in full detail (not truncated).
// It reads the note ID from the URL and fetches the full note from the API.
//
// This is the simplest of the three components — it just loads and displays
// data. It provides navigation links to edit the note or go back to the list.
//
// KEY CONCEPTS:
//   - ActivatedRoute: Used to read the :id parameter from the URL.
//   - Optional chaining (?.): Safely accesses properties that might be null.
//     If note is null, note?.title returns undefined instead of throwing.
// =============================================================================

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { NotesService } from '../../services/notes.service';
import { Note } from '../../models/note.model';

@Component({
    selector: 'app-note-detail',
    standalone: true,
    imports: [CommonModule, RouterLink],
    templateUrl: './note-detail.component.html',
    styleUrl: './note-detail.component.css'
})
export class NoteDetailComponent implements OnInit {
    // ---------------------------------------------------------------------------
    // note: The note object fetched from the API.
    // It's "Note | null" because it starts as null before the API responds.
    // ---------------------------------------------------------------------------
    note: Note | null = null;

    // ---------------------------------------------------------------------------
    // isLoading: Shows a spinner while the API call is in progress.
    // ---------------------------------------------------------------------------
    isLoading = true;

    constructor(
        private notesService: NotesService,
        private route: ActivatedRoute,
        private router: Router
    ) { }

    // ---------------------------------------------------------------------------
    // ngOnInit: Reads the note ID from the URL and fetches the note.
    // ---------------------------------------------------------------------------
    ngOnInit(): void {
        this.route.params.subscribe(params => {
            const id = +params['id']; // Convert string to number with "+"
            this.loadNote(id);
        });
    }

    // ---------------------------------------------------------------------------
    // loadNote: Fetches a single note from the API by ID.
    // ---------------------------------------------------------------------------
    loadNote(id: number): void {
        this.notesService.getNote(id).subscribe({
            next: (data) => {
                this.note = data;
                this.isLoading = false;
            },
            error: (err) => {
                console.error('Failed to load note:', err);
                this.isLoading = false;
                // If note not found, redirect to the list
                this.router.navigate(['/']);
            }
        });
    }

    // ---------------------------------------------------------------------------
    // deleteNote: Deletes the current note after confirmation.
    // After deletion, navigates back to the notes list.
    // ---------------------------------------------------------------------------
    deleteNote(): void {
        if (this.note && confirm('Are you sure you want to delete this note?')) {
            this.notesService.deleteNote(this.note.id!).subscribe({
                next: () => {
                    // Navigate to the home page (notes list) after deletion
                    this.router.navigate(['/']);
                },
                error: (err) => {
                    console.error('Failed to delete note:', err);
                }
            });
        }
    }
}
