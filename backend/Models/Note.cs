// =============================================================================
// Note.cs — The Note Model (POCO)
// =============================================================================
// This file defines the "Note" class, which is a Plain Old CLR Object (POCO).
// A POCO is a simple class with properties — it doesn't inherit from any
// framework-specific base class. Dapper uses this class to map rows from the
// database's "Notes" table directly onto C# objects.
//
// Each property in this class corresponds to a column in the database table.
// When Dapper executes a SQL query, it automatically maps column values to
// matching property names (case-insensitive).
// =============================================================================

namespace NotesApi.Models
{
    /// <summary>
    /// Represents a single note in the application.
    /// This POCO (Plain Old CLR Object) is used by Dapper to map database rows
    /// to C# objects and vice versa.
    /// </summary>
    public class Note
    {
        // -----------------------------------------------------------------
        // Id: The primary key for this note in the database.
        // It is auto-incremented by SQLite (INTEGER PRIMARY KEY AUTOINCREMENT),
        // so you don't need to set it when creating a new note.
        // -----------------------------------------------------------------
        public int Id { get; set; }

        // -----------------------------------------------------------------
        // Title: A short summary or heading for the note.
        // This is a required field — see the controller validation logic.
        // The "?" makes it nullable in C# to satisfy the nullable reference
        // types feature, but the controller will enforce it as required.
        // -----------------------------------------------------------------
        public string? Title { get; set; }

        // -----------------------------------------------------------------
        // Content: The main body/text of the note.
        // This can be longer text. Also nullable at the C# level.
        // -----------------------------------------------------------------
        public string? Content { get; set; }

        // -----------------------------------------------------------------
        // CreatedAt: Timestamp of when this note was first created.
        // Set automatically by the controller when a new note is created.
        // Stored as a TEXT column in SQLite (ISO 8601 format).
        // -----------------------------------------------------------------
        public DateTime CreatedAt { get; set; }

        // -----------------------------------------------------------------
        // UpdatedAt: Timestamp of the last time this note was modified.
        // Updated automatically by the controller on every PUT request.
        // -----------------------------------------------------------------
        public DateTime UpdatedAt { get; set; }
    }
}
