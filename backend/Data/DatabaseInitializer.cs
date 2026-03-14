// =============================================================================
// DatabaseInitializer.cs — SQLite Database Setup
// =============================================================================
// This class is responsible for creating the database tables when the
// application starts up. Unlike Entity Framework Core, which uses migrations
// to manage schema changes, we're using Dapper — a lightweight "micro-ORM"
// that doesn't handle schema management for you.
//
// So we need to manually run a CREATE TABLE statement ourselves.
// We use "CREATE TABLE IF NOT EXISTS" so it only creates the table the
// first time, and does nothing if the table already exists.
//
// This approach gives you full control over your SQL schema and is great
// for learning how databases actually work under the hood.
// =============================================================================

using Microsoft.Data.Sqlite;

namespace NotesApi.Data
{
    /// <summary>
    /// Handles creating the SQLite database and its tables at application startup.
    /// This is called once in Program.cs before the app begins handling requests.
    /// </summary>
    public static class DatabaseInitializer
    {
        /// <summary>
        /// Creates the Notes table in the SQLite database if it doesn't already exist.
        /// </summary>
        /// <param name="connectionString">
        /// The SQLite connection string (e.g., "Data Source=notes.db").
        /// This tells SQLite where to create/find the database file on disk.
        /// </param>
        public static void Initialize(string connectionString)
        {
            // -----------------------------------------------------------------
            // Step 1: Open a connection to the SQLite database.
            // SqliteConnection implements IDisposable, so we wrap it in a
            // "using" statement. This ensures the connection is properly closed
            // and cleaned up even if an exception occurs — preventing resource
            // leaks (dangling open connections).
            // -----------------------------------------------------------------
            using var connection = new SqliteConnection(connectionString);

            // -----------------------------------------------------------------
            // Step 2: Open the connection.
            // SQLite creates the database FILE automatically if it doesn't exist.
            // So the first time you run the app, "notes.db" will be created in
            // the project root directory.
            // -----------------------------------------------------------------
            connection.Open();

            // -----------------------------------------------------------------
            // Step 3: Define the SQL command to create the Notes table.
            //
            // Key SQL concepts:
            //   - CREATE TABLE IF NOT EXISTS: Only creates the table if it
            //     doesn't already exist. This makes the initialization
            //     idempotent (safe to run multiple times).
            //
            //   - INTEGER PRIMARY KEY AUTOINCREMENT: The "Id" column is the
            //     primary key. AUTOINCREMENT means SQLite automatically assigns
            //     a unique, incrementing number to each new row.
            //
            //   - TEXT NOT NULL: String columns that must have a value.
            //     In SQLite, TEXT is the type used for strings.
            //
            //   - TEXT NOT NULL DEFAULT '': Content defaults to an empty string
            //     if no value is provided.
            //
            //   - DATETIME: Although SQLite doesn't have a dedicated datetime
            //     type (it stores them as TEXT), using DATETIME makes the schema
            //     more readable and self-documenting.
            //
            //   - DEFAULT CURRENT_TIMESTAMP: Automatically sets the column to
            //     the current date/time when a new row is inserted.
            // -----------------------------------------------------------------
            var createTableSql = @"
                CREATE TABLE IF NOT EXISTS Notes (
                    Id INTEGER PRIMARY KEY AUTOINCREMENT,
                    Title TEXT NOT NULL,
                    Content TEXT NOT NULL DEFAULT '',
                    CreatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
                    UpdatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
                );
            ";

            // -----------------------------------------------------------------
            // Step 4: Execute the SQL command.
            // SqliteCommand represents a SQL statement to execute against the
            // database. We pair it with our open connection and call
            // ExecuteNonQuery() because CREATE TABLE doesn't return any rows —
            // it just performs an action on the database schema.
            // -----------------------------------------------------------------
            using var command = new SqliteCommand(createTableSql, connection);
            command.ExecuteNonQuery();

            // -----------------------------------------------------------------
            // The connection is automatically closed here when the "using"
            // block ends, thanks to the IDisposable pattern.
            // -----------------------------------------------------------------
        }
    }
}
