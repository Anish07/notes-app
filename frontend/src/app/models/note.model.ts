// =============================================================================
// note.model.ts — The Note TypeScript Interface
// =============================================================================
// This file defines the shape of a Note object in TypeScript. An "interface"
// is like a blueprint — it describes WHAT properties an object should have
// and their types, but doesn't contain any actual code or logic.
//
// Why use an interface?
//   1. Type Safety: TypeScript will catch errors at compile time if you
//      try to access a property that doesn't exist on a Note.
//   2. IntelliSense: Your editor will autocomplete Note properties.
//   3. Documentation: Anyone reading the code immediately knows what a
//      Note looks like.
//
// This interface mirrors the C# Note model on the backend. The property
// names must match the JSON keys returned by the API (case-insensitive
// in most cases, but Angular's HttpClient preserves the casing from JSON).
// =============================================================================

/**
 * Represents a single note as returned by the backend API.
 *
 * Properties map to the database columns:
 *   - id:        Auto-generated primary key (number)
 *   - title:     The note's heading (string)
 *   - content:   The note's body text (string)
 *   - createdAt: ISO 8601 timestamp of creation (string)
 *   - updatedAt: ISO 8601 timestamp of last update (string)
 */
export interface Note {
    // The unique identifier — optional (?) because when CREATING a new note,
    // we don't have an ID yet (the database generates it).
    id?: number;

    // The title of the note — required for display and creation.
    title: string;

    // The content/body of the note — can be empty.
    content: string;

    // Timestamps — optional because we don't send these when creating/updating;
    // the backend sets them automatically. They come back as ISO 8601 strings
    // from the JSON API (e.g., "2024-01-15T10:30:00Z").
    createdAt?: string;
    updatedAt?: string;
}
