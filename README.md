# Notes App

A full-stack notes application built with .NET Core backend and Angular frontend. Create, read, update, and delete notes with ease.

## Tech Stack

### Backend
- **.NET 10** - API server and business logic
- **ASP.NET Core** - Web framework
- **C#** - Backend language

### Frontend
- **Angular 19** - Frontend framework
- **TypeScript** - Programming language
- **HTML/CSS** - Markup and styling
- **RxJS** - Reactive programming

### Deployment
- **Docker** - Containerization
- **Docker Compose** - Multi-container orchestration
- **Azure** - Cloud deployment (see [AZURE-DEPLOYMENT.md](AZURE-DEPLOYMENT.md))

## Project Structure

```
NotesApp/
├── backend/                    # .NET Core API
│   ├── Controllers/           # API endpoints
│   ├── Data/                  # Database initialization
│   ├── Models/                # Data models
│   ├── Program.cs             # App configuration
│   ├── NotesApi.csproj        # Project file
│   └── Dockerfile             # Container setup
├── frontend/                  # Angular application
│   ├── src/
│   │   ├── app/
│   │   │   ├── components/    # UI components (note-list, note-form, note-detail)
│   │   │   ├── models/        # TypeScript interfaces
│   │   │   ├── services/      # API communication
│   │   │   └── app.routes.ts  # Routing configuration
│   │   ├── styles.css         # Global styles
│   │   └── main.ts            # Entry point
│   ├── package.json           # Dependencies
│   ├── angular.json           # Angular configuration
│   └── Dockerfile             # Container setup
├── docker-compose.yml         # Multi-container setup
├── AZURE-DEPLOYMENT.md        # Azure deployment guide
└── README.md                  # This file
```

## Features

- ✅ Create new notes
- ✅ View all notes
- ✅ Edit existing notes
- ✅ Delete notes
- ✅ Responsive UI
- ✅ Docker containerization
- ✅ Azure deployment ready

## Prerequisites

Before running the application, ensure you have installed:

- [.NET 10 SDK](https://dotnet.microsoft.com/download)
- [Node.js 18+](https://nodejs.org/) and npm
- [Docker](https://www.docker.com/products/docker-desktop) (optional, for containerized deployment)
- [Git](https://git-scm.com/)

## Getting Started

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd NotesApp
```

### 2. Run with .NET CLI and npm

#### Start the Backend

```bash
cd backend
dotnet run
```

The API will be available at `http://localhost:5000`

#### Start the Frontend (in a new terminal)

```bash
cd frontend
npm install
npm start
```

The application will be available at `http://localhost:4200`

### 3. Run with Docker Compose

```bash
docker-compose up --build
```

The application will be available at `http://localhost`

## API Endpoints

The backend provides the following endpoints:

```
GET    /api/notes          - Get all notes
GET    /api/notes/:id      - Get a specific note
POST   /api/notes          - Create a new note
PUT    /api/notes/:id      - Update a note
DELETE /api/notes/:id      - Delete a note
```

## Development

### Backend Development

Navigate to the `backend` folder and make changes to:
- `Controllers/NotesController.cs` - API endpoints
- `Models/Note.cs` - Data model
- `Data/DatabaseInitializer.cs` - Database setup

Restart the server with `dotnet run` to see changes.

### Frontend Development

Navigate to the `frontend` folder. The dev server will auto-reload on file changes.

Components are located in:
- `src/app/components/note-list/` - Display all notes
- `src/app/components/note-form/` - Create/edit notes
- `src/app/components/note-detail/` - View single note

Services are located in:
- `src/app/services/notes.service.ts` - Handles API communication

## Deployment

Refer to [AZURE-DEPLOYMENT.md](AZURE-DEPLOYMENT.md) for detailed instructions on deploying to Azure.

### Quick Docker Deploy

Build and run with Docker:

```bash
docker-compose up --build
```

## Environment Variables

The backend and frontend may use environment files for configuration.

### Backend
Create `backend/appsettings.json` with your configuration.

### Frontend
Environment files are located in `frontend/src/environments/`

## Testing

### Backend
```bash
cd backend
dotnet test
```

### Frontend
```bash
cd frontend
npm test
```

## Building for Production

### Backend
```bash
cd backend
dotnet publish -c Release
```

### Frontend
```bash
cd frontend
npm run build
```

## Troubleshooting

### Backend won't start
- Ensure .NET 10 SDK is installed: `dotnet --version`
- Check if port 5000 is available
- Verify database configuration in `appsettings.json`

### Frontend won't start
- Clear node_modules: `rm -rf node_modules && npm install`
- Ensure Node.js 18+ is installed: `node --version`
- Check if port 4200 is available

### Docker issues
- Ensure Docker Desktop is running
- Clear Docker cache: `docker-compose down -v`
- Rebuild images: `docker-compose up --build`

## Contributing

1. Create a new branch for your feature
2. Make your changes
3. Test thoroughly
4. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For issues or questions, please create an issue in the repository.

---

**Happy coding! 🚀**
