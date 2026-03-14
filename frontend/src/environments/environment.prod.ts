// =============================================================================
// environment.prod.ts — Production Environment Configuration
// =============================================================================
// This file is used when building for production:
//   ng build --configuration=production
//
// In production (Docker/Azure), the Angular app is served by Nginx.
// Nginx PROXIES /api/ requests to the backend container (see nginx.conf).
// So the API URL is /api/notes (relative URL — no hostname or port needed).
//
// WHY A RELATIVE URL?
//   When the frontend makes a request to "/api/notes", the browser sends it
//   to the SAME domain and port that served the page (i.e., the Nginx server).
//   Nginx then proxies it to the backend container internally.
//
//   This is better than hardcoding a URL because:
//     1. Works regardless of the domain (localhost, Azure, custom domain)
//     2. No CORS issues (same-origin request)
//     3. Backend is not directly exposed to the internet
// =============================================================================

export const environment = {
    production: true,

    // Relative URL — Nginx proxies /api/* to the backend container.
    apiUrl: '/api/notes'
};
