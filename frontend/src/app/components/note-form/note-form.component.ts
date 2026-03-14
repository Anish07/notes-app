// =============================================================================
// note-form.component.ts — Create / Edit Note Form
// =============================================================================
// This component handles BOTH creating new notes and editing existing ones.
// It determines which mode to use based on the URL:
//   - /notes/new       → Create mode (empty form)
//   - /notes/:id/edit  → Edit mode (pre-filled form)
//
// KEY CONCEPTS:
//   - Reactive Forms: Angular provides two approaches to forms:
//     1. Template-Driven Forms: Simple, uses [(ngModel)] in the template.
//     2. Reactive Forms: More powerful, form logic lives in TypeScript.
//     We use Reactive Forms here because they're more scalable and testable.
//
//   - FormGroup & FormControl: A FormGroup is a collection of FormControls.
//     Each FormControl represents a single input field and tracks its value,
//     validation state, and user interactions.
//
//   - Validators: Built-in validation rules (required, minLength, etc.)
//     that automatically check user input and provide error messages.
//
//   - ActivatedRoute: Provides access to the current route's parameters,
//     query params, and data. We use it to check if we're in edit mode
//     (by reading the :id parameter).
//
//   - Router: Used for programmatic navigation (redirecting the user
//     after form submission).
// =============================================================================

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
    ReactiveFormsModule,   // Enables reactive form directives in the template
    FormGroup,             // Represents the entire form
    FormControl,           // Represents a single form field
    Validators             // Built-in validation rules
} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { NotesService } from '../../services/notes.service';
import { Note } from '../../models/note.model';

@Component({
    selector: 'app-note-form',
    standalone: true,
    // ReactiveFormsModule: Needed for [formGroup], formControlName directives
    imports: [CommonModule, ReactiveFormsModule, RouterLink],
    templateUrl: './note-form.component.html',
    styleUrl: './note-form.component.css'
})
export class NoteFormComponent implements OnInit {
    // ---------------------------------------------------------------------------
    // noteForm: The reactive form group containing all form controls.
    // We initialize it here with two controls: 'title' and 'content'.
    //
    // FormGroup: Groups multiple FormControls together. Think of it as
    // the <form> tag, but in TypeScript.
    //
    // FormControl('', [Validators.required]): Creates a form field with:
    //   - '' (empty string): The initial value
    //   - Validators.required: Makes the field mandatory
    // ---------------------------------------------------------------------------
    noteForm = new FormGroup({
        title: new FormControl('', [Validators.required]),
        content: new FormControl('')
    });

    // ---------------------------------------------------------------------------
    // isEditMode: Whether we're editing an existing note or creating a new one.
    // This changes the form title, button text, and which API method to call.
    // ---------------------------------------------------------------------------
    isEditMode = false;

    // ---------------------------------------------------------------------------
    // noteId: The ID of the note being edited (null if creating a new note).
    // We need this to call the correct API endpoint for updates.
    // ---------------------------------------------------------------------------
    noteId: number | null = null;

    // ---------------------------------------------------------------------------
    // isSubmitting: Prevents double-submission while the API call is in progress.
    // The submit button is disabled while this is true.
    // ---------------------------------------------------------------------------
    isSubmitting = false;

    // ---------------------------------------------------------------------------
    // Constructor: Injects three dependencies:
    //   - notesService: For API calls (create/update)
    //   - route: To read URL parameters (the note ID)
    //   - router: To navigate after submission
    // ---------------------------------------------------------------------------
    constructor(
        private notesService: NotesService,
        private route: ActivatedRoute,
        private router: Router
    ) { }

    // ---------------------------------------------------------------------------
    // ngOnInit: Determines if we're in create or edit mode.
    //
    // this.route.params is an Observable that emits the route parameters.
    // For the URL /notes/5/edit, params would be { id: '5' }.
    //
    // We subscribe to it because:
    //   1. The params might not be available immediately
    //   2. They could change if the user navigates to a different note
    //      without leaving the component
    // ---------------------------------------------------------------------------
    ngOnInit(): void {
        this.route.params.subscribe(params => {
            // Check if there's an 'id' parameter in the URL
            if (params['id']) {
                this.isEditMode = true;
                this.noteId = +params['id'];  // The "+" converts string to number

                // If we're editing, load the existing note data to pre-fill the form
                this.loadNote(this.noteId);
            }
        });
    }

    // ---------------------------------------------------------------------------
    // loadNote: Fetches an existing note from the API and fills the form.
    //
    // patchValue(): Updates form controls with new values. Unlike setValue()
    // (which requires ALL controls to be specified), patchValue() only updates
    // the controls you provide — useful when you don't want to set every field.
    // ---------------------------------------------------------------------------
    loadNote(id: number): void {
        this.notesService.getNote(id).subscribe({
            next: (note) => {
                // Pre-fill the form with the existing note's data
                this.noteForm.patchValue({
                    title: note.title,
                    content: note.content
                });
            },
            error: (err) => {
                console.error('Failed to load note:', err);
                // If the note doesn't exist, redirect to the list
                this.router.navigate(['/']);
            }
        });
    }

    // ---------------------------------------------------------------------------
    // onSubmit: Handles form submission for both create and edit modes.
    //
    // this.noteForm.invalid: Returns true if ANY validator is failing.
    // We check this to prevent submission of invalid data.
    //
    // this.noteForm.value: Returns an object with the current form values,
    // e.g., { title: 'My Note', content: 'Some text' }.
    //
    // The "as Note" cast tells TypeScript to treat the form value as a Note.
    // ---------------------------------------------------------------------------
    onSubmit(): void {
        // Don't submit if the form is invalid or already submitting
        if (this.noteForm.invalid || this.isSubmitting) {
            return;
        }

        this.isSubmitting = true;

        // Build the Note object from the form values
        const noteData: Note = {
            title: this.noteForm.value.title || '',
            content: this.noteForm.value.content || ''
        };

        // Choose the correct API call based on the mode
        if (this.isEditMode && this.noteId) {
            // ----- EDIT MODE: Update the existing note -----
            this.notesService.updateNote(this.noteId, noteData).subscribe({
                next: (updatedNote) => {
                    // Navigate to the updated note's detail page
                    this.router.navigate(['/notes', updatedNote.id]);
                },
                error: (err) => {
                    console.error('Failed to update note:', err);
                    this.isSubmitting = false;
                }
            });
        } else {
            // ----- CREATE MODE: Create a new note -----
            this.notesService.createNote(noteData).subscribe({
                next: (createdNote) => {
                    // Navigate to the newly created note's detail page
                    this.router.navigate(['/notes', createdNote.id]);
                },
                error: (err) => {
                    console.error('Failed to create note:', err);
                    this.isSubmitting = false;
                }
            });
        }
    }
}
