# UniConnect

GP1 project - Jordan University of Science and Technology (JUST), 2026/2027.

UniConnect is a web application for course registration requests. A student sends a request to the department, the department head reviews it, and the student can follow the result. The admin can view all requests.

This is a local MVP using sample accounts, not the university registration system.

## Tools

- HTML, CSS and JavaScript
- Node.js 26 and SQLite
- Docker and Docker Compose
- GitHub Actions for CI/CD

## Run the project

Open the project folder in VS Code. Make sure it contains `Start.cmd` and `docker-compose.yml`.

### Without Docker

Install Node.js 26. Then run in PowerShell:

```powershell
.\Start.cmd
```

Open http://127.0.0.1:8080. Use the temporary demo password printed in the terminal. Press Ctrl+C to stop.

For development, use `npm.cmd run dev` (port 4000).

### With Docker

Start Docker Desktop, then run:

```powershell
.\Start-Docker.cmd
```

You can also use Docker Compose directly:

```powershell
docker compose up --build -d demo
docker compose logs demo
```

Open http://127.0.0.1:8080 while the container is running. Copy the startup password privately from the logs. To stop the container, run `docker compose down`.

### Demo accounts

| ID | Role |
|---|---|
| 1001 | Student |
| 2001 | Department head |
| 9001 | Admin (read-only) |

Try sending a course request as student 1001, asking for more information as head 2001, replying as the student, then approving the request as the head. The student can see the decision and history.

Use fictional data only. Do not share the demo password or expose the application publicly.

## Testing

```powershell
npm.cmd run build
npm.cmd test
npm.cmd run scan
docker compose --profile dev config --quiet
```

The local test suite has 12 tests. See [test results](docs/evidence/local.tap) and the [verification guide](docs/Verification.md).

[GitHub Actions run #8](https://github.com/mahmoudobeidat563-ops/uni-connect-new/actions/runs/52861782189) passed all 12 tests, built and checked the Docker image, and published it to Docker Hub. The [tested commit](https://github.com/mahmoudobeidat563-ops/uni-connect-new/commit/5fa8da52236f83c4a1f15594358ffdad98203f07) has the same image as `mahmoudob04/uniconnect:latest` at the time of that run. Use the commit tag to reproduce the tested version.

The team still needs to rehearse the full browser demo and Postman collection locally. Keep the Docker Hub secrets in GitHub Actions, not in the source files.

## Project folders

| Folder | Contents |
|---|---|
| `public/` | Web pages, styles and client JavaScript |
| `server/` | REST API, business rules and SQLite database code |
| `test/` | Automated tests |
| `scripts/` | Build and source checks |
| `docs/` | Requirements, diagrams, API collection and guides |
| `.github/` | CI workflow and issue templates |

## Project links

- [Arabic quick start](START-HERE-AR.md)
- [Requirements](docs/Requirements.md)
- [Technology choices](docs/Technology.md)
- [Project board](https://github.com/users/mahmoudobeidat563-ops/projects/1)
- [Actions](https://github.com/mahmoudobeidat563-ops/uni-connect-new/actions)
- [Submission checklist](docs/Checklist.md)

This prototype was developed with AI assistance; the team should review, test and document its own contributions and assistance in the GP1 report. See the included Lucide license for icon notices.
