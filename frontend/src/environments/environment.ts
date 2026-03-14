// =============================================================================
// environment.ts — Development Environment Configuration
// =============================================================================
// Angular's environment system lets you define different settings for
// development vs. production. The build system swaps these files at build time.
//
// During development (ng serve), this file is used.
// During production build (ng build --configuration=production), Angular
// uses environment.prod.ts instead.
//
// HOW DOES ANGULAR KNOW WHICH FILE TO USE?
//   The angular.json configuration defines "fileReplacements" that tell
//   the build system to replace this file with environment.prod.ts when
//   building for production.
// =============================================================================

export const environment = {
    // production: false means we're in development mode.
    // Angular uses this to enable extra debugging features.
    production: false,

    // apiUrl: In development, the Angular dev server (port 4200) makes
    // direct HTTP requests to the .NET backend on port 5134.
    // CORS is configured on the backend to allow this cross-origin request.
    apiUrl: 'http://localhost:5134/api/notes'
};
