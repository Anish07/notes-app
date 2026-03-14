# =============================================================================
# Dockerfile — Backend (.NET Web API with Dapper + SQLite)
# =============================================================================
# This Dockerfile builds and runs the ASP.NET Core Web API backend.
#
# It uses a "MULTI-STAGE BUILD" — a Docker best practice that creates
# smaller, more secure production images by separating the build environment
# from the runtime environment.
#
# WHY MULTI-STAGE?
#   - The .NET SDK (~700MB) is needed to BUILD the app, but NOT to RUN it.
#   - The .NET Runtime (~100MB) is all you need to RUN the app.
#   - By building in one stage and copying the output to a smaller runtime
#     stage, we keep the final image lean.
#
# STAGES:
#   1. "build"   — Uses the full SDK to restore, build, and publish the app
#   2. "runtime" — Uses the slim runtime image to run the published app
# =============================================================================


# ==============================================================================
# STAGE 1: BUILD
# ==============================================================================
# "FROM" specifies the base image. We use the .NET SDK image which includes
# everything needed to compile C# code: the compiler, NuGet, MSBuild, etc.
#
# "AS build" gives this stage a name so we can reference it later with
# "COPY --from=build". Without multi-stage builds, all these build tools
# would end up in the final image unnecessarily.
#
# mcr.microsoft.com/dotnet/sdk:10.0 — Microsoft's official .NET 10 SDK image
# hosted on the Microsoft Container Registry (MCR).
# ==============================================================================
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build

# -----------------------------------------------------------------------------
# WORKDIR: Sets the working directory INSIDE the container.
# All subsequent commands run relative to this directory.
# If the directory doesn't exist, Docker creates it automatically.
#
# Think of it like "cd /app" but also "mkdir -p /app" if needed.
# -----------------------------------------------------------------------------
WORKDIR /app

# -----------------------------------------------------------------------------
# COPY the project file first (BEFORE the source code).
#
# WHY COPY THE .csproj FIRST?
# Docker caches each layer. If the .csproj hasn't changed, Docker reuses
# the cached "dotnet restore" layer instead of re-downloading all NuGet
# packages. This makes subsequent builds MUCH faster because package
# downloads are skipped when only source code changes.
#
# This is called the "dependency caching" pattern — a Docker best practice.
# -----------------------------------------------------------------------------
COPY *.csproj ./

# -----------------------------------------------------------------------------
# RESTORE: Downloads all NuGet packages defined in the .csproj file.
# This is equivalent to "npm install" in the Node.js world.
#
# By doing this as a separate step AFTER copying only the .csproj,
# this layer is cached and only re-runs when dependencies change.
# -----------------------------------------------------------------------------
RUN dotnet restore

# -----------------------------------------------------------------------------
# COPY the rest of the source code.
# "." means "current directory on the host" → "current directory in container"
#
# This comes AFTER restore so that code changes don't invalidate the
# cached restore layer.
# -----------------------------------------------------------------------------
COPY . ./

# -----------------------------------------------------------------------------
# PUBLISH: Compiles the app and creates a self-contained deployment package.
#
# Flags:
#   -c Release    — Build in Release mode (optimized, no debug symbols)
#   -o /app/out   — Output the published files to /app/out
#
# "dotnet publish" does more than "dotnet build":
#   - Compiles the code
#   - Copies all dependencies (DLLs)
#   - Creates a ready-to-deploy folder structure
# -----------------------------------------------------------------------------
RUN dotnet publish -c Release -o /app/out


# ==============================================================================
# STAGE 2: RUNTIME
# ==============================================================================
# We start fresh with a SMALLER base image that only contains the .NET
# runtime (no SDK, no compiler, no build tools).
#
# mcr.microsoft.com/dotnet/aspnet:10.0 — Contains just the ASP.NET Core
# runtime needed to RUN the application. Much smaller than the SDK image.
#
# The final Docker image ONLY contains this stage — everything from the
# "build" stage is discarded (except what we explicitly COPY).
# ==============================================================================
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime

# -----------------------------------------------------------------------------
# WORKDIR for the runtime stage.
# -----------------------------------------------------------------------------
WORKDIR /app

# -----------------------------------------------------------------------------
# COPY the published output from the build stage.
#
# --from=build: References the "build" stage defined above.
# /app/out: Where we published the app in the build stage.
# .: Copy to the current WORKDIR (/app) in this runtime stage.
#
# This is the magic of multi-stage builds — we cherry-pick only the
# compiled output, leaving behind the SDK, source code, and intermediate
# build artifacts.
# -----------------------------------------------------------------------------
COPY --from=build /app/out .

# -----------------------------------------------------------------------------
# EXPOSE: Documents which port the container listens on.
#
# IMPORTANT: EXPOSE doesn't actually open the port — it's just documentation.
# You still need to use -p (publish) when running the container or configure
# it in docker-compose.yml. However, it's a best practice to include it for:
#   1. Documentation: Other developers know what port the app uses
#   2. Some tools (like docker-compose) use it as a hint
#
# Port 8080 is the default for ASP.NET Core in containers.
# We override the default port using the ASPNETCORE_URLS environment variable.
# -----------------------------------------------------------------------------
EXPOSE 8080

# -----------------------------------------------------------------------------
# ENV: Set environment variables inside the container.
#
# ASPNETCORE_URLS: Tells ASP.NET Core which URLs to listen on.
#   "http://+:8080" means "listen on all network interfaces on port 8080"
#   The "+" is a wildcard for the hostname (accepts any hostname).
#
# ASPNETCORE_ENVIRONMENT: Sets the environment to "Production".
#   In Development mode, ASP.NET shows detailed error pages and enables
#   features like Swagger. In Production, these are disabled for security.
# -----------------------------------------------------------------------------
ENV ASPNETCORE_URLS=http://+:8080
ENV ASPNETCORE_ENVIRONMENT=Production

# -----------------------------------------------------------------------------
# ENTRYPOINT: The command that runs when the container starts.
#
# ["dotnet", "NotesApi.dll"]: Runs our compiled application.
# The DLL name matches the project name from the .csproj file.
#
# ENTRYPOINT vs CMD:
#   - ENTRYPOINT: The main command (hard to override)
#   - CMD: Default arguments (easily overridden)
#   We use ENTRYPOINT because "dotnet NotesApi.dll" should always be the
#   command to start this container.
# -----------------------------------------------------------------------------
ENTRYPOINT ["dotnet", "NotesApi.dll"]
