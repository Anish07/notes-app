// =============================================================================
// NotesController.cs — The CRUD API Controller
// =============================================================================
// This is the heart of the backend. It's an ASP.NET Core MVC Controller that
// handles all HTTP requests related to notes. It follows the REST pattern:
//
//   GET    /api/notes        → Get all notes
//   GET    /api/notes/{id}   → Get a single note by its ID
//   POST   /api/notes        → Create a new note
//   PUT    /api/notes/{id}   → Update an existing note
//   DELETE /api/notes/{id}   → Delete a note
//
// This controller uses DAPPER to execute raw SQL queries against the SQLite
// database. Dapper is a "micro-ORM" — it maps SQL results to C# objects
// automatically, but you write the SQL yourself (unlike Entity Framework
// which generates SQL for you). This gives you full control and is great
// for learning SQL.
//
// KEY CONCEPTS:
//   - [ApiController]: Tells ASP.NET this is a Web API controller (not MVC
//     with views). It enables features like automatic model validation and
//     automatic 400 responses for invalid models.
//
//   - [Route("api/[controller]")]: Sets the URL prefix. "[controller]" is
//     replaced with the class name minus "Controller", so this becomes
//     "/api/notes".
//
//   - Dependency Injection (DI): The IDbConnection is injected through the
//     constructor. This is a core ASP.NET Core pattern — you register
//     services in Program.cs and the framework provides them automatically.
//
//   - Async/Await: All database calls are asynchronous. This means the
//     thread isn't blocked while waiting for the database to respond,
//     allowing the server to handle other requests in the meantime.
// =============================================================================

using System.Data;       // Provides IDbConnection interface
using Dapper;            // Provides extension methods like QueryAsync, ExecuteAsync
using Microsoft.AspNetCore.Mvc;  // Provides ControllerBase, ActionResult, etc.
using NotesApi.Models;   // Our Note model

namespace NotesApi.Controllers
{
    // -------------------------------------------------------------------------
    // [Route("api/[controller]")]:
    //   Defines the base URL for all endpoints in this controller.
    //   "[controller]" is a placeholder that gets replaced with the controller
    //   name (minus the "Controller" suffix). So "NotesController" becomes
    //   "api/notes".
    //
    // [ApiController]:
    //   Marks this as an API controller, which enables:
    //   1. Automatic model validation (returns 400 if model state is invalid)
    //   2. Automatic binding of request body to parameters ([FromBody])
    //   3. Problem details responses for error status codes
    // -------------------------------------------------------------------------
    [Route("api/[controller]")]
    [ApiController]
    public class NotesController : ControllerBase
    {
        // ---------------------------------------------------------------------
        // _db: The database connection injected via Dependency Injection.
        //
        // IDbConnection is a standard .NET interface for database connections.
        // By using the interface (not a concrete class), we follow the
        // "Dependency Inversion Principle" — our controller doesn't know or
        // care whether it's talking to SQLite, SQL Server, or PostgreSQL.
        //
        // The "readonly" keyword ensures this field can only be set in the
        // constructor, preventing accidental reassignment later.
        // ---------------------------------------------------------------------
        private readonly IDbConnection _db;

        // ---------------------------------------------------------------------
        // Constructor: ASP.NET Core's DI system automatically provides the
        // IDbConnection instance that we registered in Program.cs.
        //
        // This pattern is called "Constructor Injection" — it's the most
        // common and recommended way to receive dependencies in ASP.NET Core.
        // ---------------------------------------------------------------------
        public NotesController(IDbConnection db)
        {
            _db = db;
        }

        // =====================================================================
        // GET /api/notes — Retrieve ALL notes
        // =====================================================================
        // [HttpGet]: Maps this method to HTTP GET requests at the base route
        // (i.e., GET /api/notes with no additional path segments).
        //
        // Returns: An IEnumerable<Note> — a collection of all notes in the
        // database, which ASP.NET automatically serializes to JSON.
        //
        // SQL: "SELECT * FROM Notes ORDER BY CreatedAt DESC"
        //   - SELECT *: Get all columns from the Notes table
        //   - ORDER BY CreatedAt DESC: Sort by creation date, newest first
        //
        // Dapper's QueryAsync<Note>():
        //   - Executes the SQL query asynchronously
        //   - Maps each row to a Note object by matching column names to
        //     property names (case-insensitive)
        //   - Returns IEnumerable<Note>
        // =====================================================================
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Note>>> GetAllNotes()
        {
            // Execute the SQL query and map results to Note objects
            var notes = await _db.QueryAsync<Note>(
                "SELECT * FROM Notes ORDER BY CreatedAt DESC"
            );

            // Return 200 OK with the notes as JSON in the response body.
            // The Ok() method wraps the data in an ActionResult with status 200.
            return Ok(notes);
        }

        // =====================================================================
        // GET /api/notes/{id} — Retrieve a SINGLE note by ID
        // =====================================================================
        // [HttpGet("{id}")]: Maps to GET /api/notes/{id} where {id} is a
        // route parameter. ASP.NET automatically extracts the value from the
        // URL and passes it to the "id" parameter of this method.
        //
        // Returns: Either the Note (200 OK) or a 404 Not Found.
        //
        // SQL: "SELECT * FROM Notes WHERE Id = @Id"
        //   - @Id: A parameterized query placeholder. Dapper replaces this
        //     with the actual value from the anonymous object { Id = id }.
        //     This prevents SQL INJECTION attacks — never concatenate user
        //     input directly into SQL strings!
        //
        // Dapper's QueryFirstOrDefaultAsync<Note>():
        //   - Returns the first matching row, or null if no rows match
        //   - "FirstOrDefault" means "give me the first result, or the
        //     default value (null for reference types) if there are none"
        // =====================================================================
        [HttpGet("{id}")]
        public async Task<ActionResult<Note>> GetNote(int id)
        {
            // Execute the query with a parameterized @Id value
            var note = await _db.QueryFirstOrDefaultAsync<Note>(
                "SELECT * FROM Notes WHERE Id = @Id",
                new { Id = id }  // Anonymous object — Dapper maps "Id" to "@Id"
            );

            // If no note was found with that ID, return 404 Not Found
            if (note == null)
            {
                return NotFound(new { message = $"Note with ID {id} was not found." });
            }

            // Return 200 OK with the note as JSON
            return Ok(note);
        }

        // =====================================================================
        // POST /api/notes — CREATE a new note
        // =====================================================================
        // [HttpPost]: Maps to HTTP POST requests at the base route.
        // POST is the standard HTTP method for creating new resources.
        //
        // [FromBody]: Tells ASP.NET to deserialize the request body (JSON)
        // into a Note object. The client sends JSON like:
        //   { "title": "My Note", "content": "Some text" }
        // and ASP.NET automatically converts it to a Note instance.
        //
        // Returns: 201 Created with the newly created note (including its
        // auto-generated ID) and a Location header pointing to the new
        // resource.
        //
        // SQL: INSERT INTO Notes (...) VALUES (...); SELECT * FROM Notes WHERE ...
        //   - INSERT INTO: Adds a new row to the Notes table
        //   - last_insert_rowid(): SQLite function that returns the ID of the
        //     most recently inserted row
        //   - We do a second SELECT to retrieve the full note (including the
        //     auto-generated Id and timestamps)
        // =====================================================================
        [HttpPost]
        public async Task<ActionResult<Note>> CreateNote([FromBody] Note note)
        {
            // -----------------------------------------------------------------
            // Input validation: Ensure the title is not empty.
            // Even though [ApiController] handles some validation, we add
            // explicit checks for better error messages.
            // -----------------------------------------------------------------
            if (string.IsNullOrWhiteSpace(note.Title))
            {
                return BadRequest(new { message = "Title is required." });
            }

            // -----------------------------------------------------------------
            // Set timestamps. We set both CreatedAt and UpdatedAt to "now"
            // because a newly created note was also just "updated".
            // DateTime.UtcNow gives us the current time in UTC — using UTC
            // avoids timezone-related bugs.
            // -----------------------------------------------------------------
            var now = DateTime.UtcNow;

            // -----------------------------------------------------------------
            // Execute the INSERT and then SELECT the newly created note.
            //
            // Why two statements?
            //   1. INSERT creates the row (SQLite auto-generates the Id)
            //   2. SELECT retrieves the complete row (with the generated Id
            //      and the exact values stored in the database)
            //
            // The semicolon separates the two SQL statements.
            // Dapper's QuerySingleAsync returns exactly one row.
            // -----------------------------------------------------------------
            var sql = @"
                INSERT INTO Notes (Title, Content, CreatedAt, UpdatedAt)
                VALUES (@Title, @Content, @CreatedAt, @UpdatedAt);

                SELECT * FROM Notes WHERE Id = last_insert_rowid();
            ";

            var createdNote = await _db.QuerySingleAsync<Note>(sql, new
            {
                Title = note.Title,
                Content = note.Content ?? "",   // Default to empty string if null
                CreatedAt = now,
                UpdatedAt = now
            });

            // -----------------------------------------------------------------
            // Return 201 Created.
            //
            // CreatedAtAction() does three things:
            //   1. Sets the HTTP status code to 201 (Created)
            //   2. Adds a "Location" header with the URL of the new resource
            //      (e.g., /api/notes/5) — following REST best practices
            //   3. Includes the created note in the response body
            //
            // nameof(GetNote): References the GetNote method to build the URL.
            //   Using nameof() instead of a string literal means the compiler
            //   will catch typos.
            // -----------------------------------------------------------------
            return CreatedAtAction(
                nameof(GetNote),                    // Action name for the Location header
                new { id = createdNote.Id },        // Route values for the URL
                createdNote                         // Response body
            );
        }

        // =====================================================================
        // PUT /api/notes/{id} — UPDATE an existing note
        // =====================================================================
        // [HttpPut("{id}")]: Maps to HTTP PUT requests at /api/notes/{id}.
        // PUT is the standard HTTP method for updating/replacing a resource.
        //
        // This method first checks that the note exists, then updates it.
        //
        // SQL: "UPDATE Notes SET ... WHERE Id = @Id"
        //   - UPDATE: Modifies existing rows in the table
        //   - SET: Specifies which columns to update and their new values
        //   - WHERE Id = @Id: Only update the row with the matching ID
        //     (without WHERE, ALL rows would be updated!)
        // =====================================================================
        [HttpPut("{id}")]
        public async Task<ActionResult<Note>> UpdateNote(int id, [FromBody] Note note)
        {
            // Validate that the title is provided
            if (string.IsNullOrWhiteSpace(note.Title))
            {
                return BadRequest(new { message = "Title is required." });
            }

            // -----------------------------------------------------------------
            // First, check if the note exists.
            // We use ExecuteScalarAsync<int> to run a COUNT query:
            //   - COUNT(*): Returns the number of rows matching the WHERE clause
            //   - If count is 0, the note doesn't exist → return 404
            // -----------------------------------------------------------------
            var exists = await _db.ExecuteScalarAsync<int>(
                "SELECT COUNT(*) FROM Notes WHERE Id = @Id",
                new { Id = id }
            );

            if (exists == 0)
            {
                return NotFound(new { message = $"Note with ID {id} was not found." });
            }

            // -----------------------------------------------------------------
            // Update the note and retrieve the updated version.
            //
            // We update:
            //   - Title and Content: The new values from the request body
            //   - UpdatedAt: Set to the current time to track when it was
            //     last modified (CreatedAt stays unchanged)
            //
            // Then we SELECT the full updated row to return to the client.
            // -----------------------------------------------------------------
            var sql = @"
                UPDATE Notes
                SET Title = @Title,
                    Content = @Content,
                    UpdatedAt = @UpdatedAt
                WHERE Id = @Id;

                SELECT * FROM Notes WHERE Id = @Id;
            ";

            var updatedNote = await _db.QuerySingleAsync<Note>(sql, new
            {
                Id = id,
                Title = note.Title,
                Content = note.Content ?? "",
                UpdatedAt = DateTime.UtcNow
            });

            // Return 200 OK with the updated note
            return Ok(updatedNote);
        }

        // =====================================================================
        // DELETE /api/notes/{id} — DELETE a note
        // =====================================================================
        // [HttpDelete("{id}")]: Maps to HTTP DELETE requests at /api/notes/{id}.
        // DELETE is the standard HTTP method for removing a resource.
        //
        // SQL: "DELETE FROM Notes WHERE Id = @Id"
        //   - DELETE FROM: Removes rows from the table
        //   - WHERE Id = @Id: Only delete the row with the matching ID
        //     (without WHERE, ALL rows would be deleted — be careful!)
        //
        // Dapper's ExecuteAsync():
        //   - Used for SQL commands that don't return data (INSERT, UPDATE,
        //     DELETE without a SELECT)
        //   - Returns the number of rows affected
        // =====================================================================
        [HttpDelete("{id}")]
        public async Task<ActionResult> DeleteNote(int id)
        {
            // Execute DELETE and check how many rows were affected
            var rowsAffected = await _db.ExecuteAsync(
                "DELETE FROM Notes WHERE Id = @Id",
                new { Id = id }
            );

            // -----------------------------------------------------------------
            // If no rows were affected, the note didn't exist.
            // This is a common pattern: use the affected row count to
            // determine if the operation was successful.
            // -----------------------------------------------------------------
            if (rowsAffected == 0)
            {
                return NotFound(new { message = $"Note with ID {id} was not found." });
            }

            // -----------------------------------------------------------------
            // Return 204 No Content.
            // This is the standard response for a successful DELETE:
            //   - 204 means "the request was successful"
            //   - "No Content" means "there's nothing to send back"
            //     (the resource has been deleted, so there's nothing to return)
            // -----------------------------------------------------------------
            return NoContent();
        }
    }
}
