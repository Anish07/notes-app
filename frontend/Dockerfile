# =============================================================================
# Dockerfile — Frontend (Angular + Nginx)
# =============================================================================
# This Dockerfile builds the Angular frontend and serves it with Nginx.
#
# MULTI-STAGE BUILD with TWO stages:
#   1. "build" — Uses Node.js to compile the Angular TypeScript code into
#                static HTML/CSS/JS files (the "production bundle")
#   2. "runtime" — Uses Nginx (a fast web server) to serve those static files
#
# WHY NGINX?
#   Angular's dev server (ng serve) is NOT meant for production — it's slow,
#   insecure, and has no caching. Nginx is an industry-standard web server
#   that is:
#     - Extremely fast at serving static files
#     - Lightweight (~20MB Docker image)
#     - Supports gzip compression, caching, and HTTPS
#     - Can proxy API requests to the backend
#
# WHY MULTI-STAGE?
#   The Node.js image (~1GB with node_modules) is only needed to BUILD.
#   The final Nginx image with our compiled files is only ~25MB.
# =============================================================================


# ==============================================================================
# STAGE 1: BUILD — Compile the Angular application
# ==============================================================================
# node:20-alpine is a minimal Node.js image based on Alpine Linux.
# Alpine is a tiny Linux distribution (~5MB) — much smaller than the
# default Debian-based Node.js image.
# ==============================================================================
FROM node:20-alpine AS build

# Set the working directory for the build stage
WORKDIR /app

# -----------------------------------------------------------------------------
# COPY package files first for dependency caching (same pattern as backend).
#
# package.json      — Lists the project dependencies
# package-lock.json — Locks exact versions for reproducible builds
#
# By copying these BEFORE the source code, the "npm ci" layer is cached
# and only re-runs when dependencies change (not when code changes).
# -----------------------------------------------------------------------------
COPY package.json package-lock.json ./

# -----------------------------------------------------------------------------
# npm ci: "Clean Install" — installs dependencies from package-lock.json.
#
# Why "ci" instead of "install"?
#   - npm ci: Uses the EXACT versions from package-lock.json (reproducible)
#   - npm install: May update versions and modify package-lock.json
#
# In CI/CD and Docker builds, always use "npm ci" for consistency.
# -----------------------------------------------------------------------------
RUN npm ci

# Copy the rest of the source code
COPY . .

# -----------------------------------------------------------------------------
# BUILD the Angular app for production.
#
# "npx ng build --configuration=production":
#   - Compiles TypeScript to JavaScript
#   - Bundles and minifies all code (tree-shaking removes unused code)
#   - Optimizes CSS and assets
#   - Outputs static files to dist/frontend/browser/
#
# --configuration=production enables:
#   - Ahead-of-Time (AOT) compilation (faster startup in browser)
#   - Code minification (smaller file sizes)
#   - Dead code elimination (tree shaking)
#   - Source maps disabled (harder to reverse-engineer)
# -----------------------------------------------------------------------------
RUN npx ng build --configuration=production


# ==============================================================================
# STAGE 2: RUNTIME — Serve with Nginx
# ==============================================================================
# nginx:alpine — Nginx web server on Alpine Linux (~25MB total).
# This is incredibly lightweight compared to the ~1GB Node.js build image.
# ==============================================================================
FROM nginx:alpine AS runtime

# -----------------------------------------------------------------------------
# COPY the compiled Angular files from the build stage into Nginx's
# default document root directory.
#
# /usr/share/nginx/html/ is where Nginx looks for files to serve by default.
# The Angular build outputs to dist/frontend/browser/ (Angular 17+ uses
# the "browser" subdirectory for client-side files).
# -----------------------------------------------------------------------------
COPY --from=build /app/dist/frontend/browser /usr/share/nginx/html

# -----------------------------------------------------------------------------
# COPY our custom Nginx configuration.
#
# This config file:
#   1. Serves the Angular static files
#   2. Proxies /api/* requests to the backend container
#   3. Handles Angular's client-side routing (SPA fallback to index.html)
# -----------------------------------------------------------------------------
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Nginx listens on port 80 by default
EXPOSE 80

# -----------------------------------------------------------------------------
# CMD: Start Nginx in the foreground.
#
# "daemon off" keeps Nginx running in the foreground instead of as a
# background daemon. Docker requires the main process to run in the
# foreground — if it goes to the background, Docker thinks the container
# has finished and stops it.
# -----------------------------------------------------------------------------
CMD ["nginx", "-g", "daemon off;"]
