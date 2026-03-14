// =============================================================================
// notes.service.ts — The Notes HTTP Service
// =============================================================================
// This is an Angular SERVICE — a class decorated with @Injectable that
// provides reusable business logic or data access throughout the app.
//
// This service handles ALL communication with the backend API. Instead of
// making HTTP calls directly in components, we centralize them here because:
//   1. Reusability: Multiple components can use the same service.
//   2. Separation of Concerns: Components handle the UI, services handle data.
//   3. Testability: You can mock this service in unit tests.
//   4. Single Source of Truth: If the API URL changes, you update ONE place.
//
// KEY CONCEPTS:
//   - HttpClient: Angular's built-in HTTP client for making requests.
//     It returns Observables (from RxJS), not Promises.
//
//   - Observables: A stream of data that you can subscribe to. Think of it
//     like a newsletter subscription — you sign up (subscribe), and when
//     new data arrives, you get notified. Unlike Promises (which resolve once),
//     Observables can emit multiple values over time.
//
//   - @Injectable({ providedIn: 'root' }): This makes the service a
//     "singleton" — only ONE instance exists for the entire app. Every
//     component that injects this service gets the SAME instance.
//
//   - Generic Types (<Note>, <Note[]>): Tell HttpClient what type of
//     data to expect in the response, enabling type checking and
//     autocomplete.
// =============================================================================

import { Injectable } from '@angular/core';   // Decorator to make this injectable
import { HttpClient } from '@angular/common/http';  // Angular's HTTP client
import { Observable } from 'rxjs';                  // RxJS Observable type
import { Note } from '../models/note.model';        // Our Note interface
import { environment } from '../../environments/environment'; // Environment config

/**
 * Service responsible for all CRUD operations on Notes.
 * Communicates with the .NET backend API.
 *
 * The API URL comes from the environment configuration:
 *   - Development: http://localhost:5134/api/notes (direct to backend)
 *   - Production/Docker: /api/notes (proxied through Nginx)
 *
 * @Injectable({ providedIn: 'root' }) means:
 *   - This service is available EVERYWHERE in the app without needing to
 *     add it to any module's providers array.
 *   - Angular creates a single instance (singleton) and shares it.
 */
@Injectable({
    providedIn: 'root'
})
export class NotesService {
    // ---------------------------------------------------------------------------
    // apiUrl: The base URL of the backend API.
    //
    // "private readonly" means:
    //   - private: Only accessible within this class (not from outside)
    //   - readonly: Cannot be changed after initialization
    //
    // We read the URL from the environment file so it automatically changes
    // between development (localhost:5134) and production (Nginx proxy).
    // See src/environments/environment.ts and environment.prod.ts.
    // ---------------------------------------------------------------------------
    private readonly apiUrl = environment.apiUrl;

    // ---------------------------------------------------------------------------
    // Constructor Injection:
    // Angular's DI system automatically provides an HttpClient instance.
    // We store it in a private field "http" for use in our methods.
    //
    // "private http: HttpClient" is a TypeScript shorthand that both declares
    // the field AND assigns the constructor parameter to it.
    // ---------------------------------------------------------------------------
    constructor(private http: HttpClient) { }

    // ===========================================================================
    // GET ALL NOTES
    // ===========================================================================
    // Makes a GET request to /api/notes and returns an Observable of Note[].
    //
    // Observable<Note[]> means: "this will eventually emit an array of Notes".
    // The component that calls this method will .subscribe() to get the data.
    //
    // http.get<Note[]>(): The generic <Note[]> tells Angular to parse the
    // JSON response as an array of Note objects, giving you type safety.
    // ===========================================================================
    getNotes(): Observable<Note[]> {
        return this.http.get<Note[]>(this.apiUrl);
    }

    // ===========================================================================
    // GET SINGLE NOTE BY ID
    // ===========================================================================
    // Makes a GET request to /api/notes/{id}.
    //
    // Template literals (backtick strings) allow embedding expressions with ${}.
    // So if id = 5, the URL becomes "http://localhost:5134/api/notes/5".
    // ===========================================================================
    getNote(id: number): Observable<Note> {
        return this.http.get<Note>(`${this.apiUrl}/${id}`);
    }

    // ===========================================================================
    // CREATE A NEW NOTE
    // ===========================================================================
    // Makes a POST request to /api/notes with the note data in the request body.
    //
    // http.post<Note>(url, body):
    //   - First argument: the URL to POST to
    //   - Second argument: the request body (Angular automatically serializes
    //     the Note object to JSON and sets Content-Type: application/json)
    //   - <Note>: The expected response type (the created note with its new ID)
    // ===========================================================================
    createNote(note: Note): Observable<Note> {
        return this.http.post<Note>(this.apiUrl, note);
    }

    // ===========================================================================
    // UPDATE AN EXISTING NOTE
    // ===========================================================================
    // Makes a PUT request to /api/notes/{id} with the updated note data.
    //
    // http.put<Note>(url, body):
    //   - Similar to POST, but PUT means "replace the resource at this URL"
    //   - The backend will update the note with the matching ID
    // ===========================================================================
    updateNote(id: number, note: Note): Observable<Note> {
        return this.http.put<Note>(`${this.apiUrl}/${id}`, note);
    }

    // ===========================================================================
    // DELETE A NOTE
    // ===========================================================================
    // Makes a DELETE request to /api/notes/{id}.
    //
    // Observable<void> means the response has no body (the backend returns
    // 204 No Content for successful deletes).
    //
    // http.delete(url): Sends an HTTP DELETE request. No request body needed
    // since the ID is in the URL.
    // ===========================================================================
    deleteNote(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }
}
