// =============================================================================
// Program.cs — Application Entry Point & Configuration
// =============================================================================
// This is the main entry point for the ASP.NET Core Web API application.
// It configures all the services (Dependency Injection), middleware, and
// startup logic needed to run the Notes API.
//
// ASP.NET Core uses a "builder pattern" to configure the app:
//   1. Create a WebApplicationBuilder
//   2. Register services (DI container)
//   3. Build the app
//   4. Configure middleware (request pipeline)
//   5. Run the app
//
// KEY CONCEPTS:
//   - Dependency Injection (DI): A design pattern where objects receive their
//     dependencies from an external source (the DI container) rather than
//     creating them internally. This makes code testable and loosely coupled.
//
//   - Middleware: Components that form a pipeline to handle HTTP requests.
//     Each middleware can process the request, pass it to the next middleware,
//     or short-circuit the pipeline.
//
//   - CORS: Cross-Origin Resource Sharing — a security mechanism that controls
//     which websites can make requests to your API. Without CORS, browsers
//     block requests from a different origin (e.g., Angular on port 4200
//     calling the API on port 5062).
// =============================================================================

using System.Data;               // Provides the IDbConnection interface
using Microsoft.Data.Sqlite;     // SQLite implementation of IDbConnection
using NotesApi.Data;             // Our DatabaseInitializer class

// =============================================================================
// Step 1: Create the WebApplication builder.
// This sets up the foundation for configuring services and middleware.
// "args" passes command-line arguments to the app (e.g., --urls, --environment).
// =============================================================================
var builder = WebApplication.CreateBuilder(args);

// =============================================================================
// Step 2: Define the SQLite connection string.
//
// "Data Source=notes.db" tells SQLite to use a file named "notes.db" in the
// current working directory. If the file doesn't exist, SQLite creates it
// automatically when a connection is opened.
//
// In a production app, you'd typically store this in appsettings.json or
// environment variables — but for learning purposes, we keep it simple here.
// =============================================================================
var connectionString = "Data Source=notes.db";

// =============================================================================
// Step 3: Register services in the Dependency Injection (DI) container.
//
// The DI container is like a "recipe book" — you tell it HOW to create objects,
// and later, ASP.NET Core automatically creates and injects them where needed.
// =============================================================================

// -----------------------------------------------------------------------------
// AddControllers():
// Registers all MVC controller classes (like our NotesController) as services.
// This tells ASP.NET Core to scan the assembly for classes that inherit from
// ControllerBase and make them available to handle HTTP requests.
//
// Without this, our [ApiController] classes wouldn't be discovered or routed to.
// -----------------------------------------------------------------------------
builder.Services.AddControllers();

// -----------------------------------------------------------------------------
// AddScoped<IDbConnection>():
// Registers a database connection as a "scoped" service.
//
// Service lifetimes in DI:
//   - Transient: A NEW instance is created every time it's requested.
//   - Scoped:    ONE instance per HTTP request (shared within a single request).
//   - Singleton: ONE instance for the entire application lifetime.
//
// We use Scoped because:
//   - Each HTTP request gets its own database connection (isolation)
//   - The connection is shared across all services within that request
//   - It's automatically disposed (closed) when the request ends
//
// The lambda (sp => ...) is a "factory function" that tells the DI container
// HOW to create the IDbConnection. "sp" is the IServiceProvider, which can
// provide other registered services if needed.
// -----------------------------------------------------------------------------
builder.Services.AddScoped<IDbConnection>(sp =>
{
    // Create a new SQLite connection with our connection string
    var connection = new SqliteConnection(connectionString);

    // Open the connection immediately so it's ready for Dapper to use.
    // Note: In a production app with connection pooling (like SQL Server),
    // you'd typically let the ORM handle opening/closing connections.
    // SQLite doesn't have a connection pool, so opening eagerly is fine.
    connection.Open();

    return connection;
});

// -----------------------------------------------------------------------------
// AddCors():
// Configures Cross-Origin Resource Sharing (CORS) — a security mechanism.
//
// By default, web browsers BLOCK requests from one origin (e.g., localhost:4200)
// to a different origin (e.g., localhost:5062). This is a security feature to
// prevent malicious websites from making unauthorized API calls.
//
// Since our Angular frontend (port 4200) needs to call our API (port 5062),
// we must explicitly allow this "cross-origin" communication.
//
// We create a named policy "AllowAngularDev" that:
//   1. WithOrigins(): Allows requests from the Angular dev server
//   2. AllowAnyHeader(): Allows any HTTP headers (Content-Type, Authorization, etc.)
//   3. AllowAnyMethod(): Allows any HTTP methods (GET, POST, PUT, DELETE, etc.)
// -----------------------------------------------------------------------------
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAngularDev", policy =>
    {
        policy.WithOrigins("http://localhost:4200") // Angular dev server URL
              .AllowAnyHeader()                     // Allow all HTTP headers
              .AllowAnyMethod();                    // Allow GET, POST, PUT, DELETE, etc.
    });
});

// =============================================================================
// Step 4: Build the application.
// This finalizes the service registration and creates the WebApplication
// instance that we'll use to configure the middleware pipeline.
// =============================================================================
var app = builder.Build();

// =============================================================================
// Step 5: Initialize the database.
// This calls our DatabaseInitializer to create the Notes table if it doesn't
// exist yet. We do this BEFORE the app starts handling requests to ensure
// the database schema is ready.
// =============================================================================
DatabaseInitializer.Initialize(connectionString);

// =============================================================================
// Step 6: Configure the middleware pipeline.
// Middleware runs in the ORDER it's added — like a series of filters that
// each HTTP request passes through.
// =============================================================================

// -----------------------------------------------------------------------------
// UseCors(): Applies the CORS policy we defined above.
// This MUST come before MapControllers() so that CORS headers are added
// to responses before the controller processes the request.
// The order of middleware matters in ASP.NET Core!
// -----------------------------------------------------------------------------
app.UseCors("AllowAngularDev");

// -----------------------------------------------------------------------------
// MapControllers(): Maps controller routes to endpoints.
// This tells ASP.NET Core to look at the [Route], [HttpGet], [HttpPost], etc.
// attributes on our controllers and create the appropriate URL routing rules.
//
// Without this, ASP.NET wouldn't know which controller method to call for
// a given URL like GET /api/notes.
// -----------------------------------------------------------------------------
app.MapControllers();

// =============================================================================
// Step 7: Run the application.
// This starts the Kestrel web server and begins listening for HTTP requests.
// The app runs until it's stopped (Ctrl+C) or the process is terminated.
//
// By default, it listens on http://localhost:5062 (configured in
// Properties/launchSettings.json).
// =============================================================================
app.Run();
