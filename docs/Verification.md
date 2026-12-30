# Verification and API guide

Run from the extracted project root.

```powershell
npm.cmd run build
npm.cmd test
npm.cmd run scan
docker compose --profile dev config --quiet
```

The tests use isolated SQLite databases and real HTTP requests. They do not change the demo database. The guard scan checks selected source patterns and the dependency list; it is not a complete security assessment.

## REST API

Base URL: http://127.0.0.1:8080. The OpenAPI JSON contract is served at /openapi.json.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /api/health | Health check |
| GET | /api/accounts | Fictional demo accounts |
| POST | /api/session | Sign in with sample ID and temporary startup password |
| DELETE | /api/session | Sign out |
| GET | /api/requests | Role-scoped requests, catalog and notifications |
| POST | /api/requests | Student submits a request |
| GET | /api/requests/{id} | Read a permitted case |
| PUT | /api/requests/{id} | Submit allowed review/reply action using current version |
| GET | /api/requests/{id}/attachment | Download permitted evidence |
| PUT | /api/alerts/{id} | Mark own notification read |
| DELETE | /api/alerts/{id} | Dismiss own read notification without removing case history |

All write bodies are JSON except body-less DELETEs. Login issues an HttpOnly session cookie. A version mismatch returns 409; out-of-scope resources return 404. Request deletion is deliberately unavailable because case history is part of the workflow.

## Postman demo

Import `UniConnect.postman_collection.json` into Postman. Set the collection variable `demoPassword` to the temporary startup password privately. The collection uses a local cookie jar. Run requests in listed order: health, sign in as student, create, sign in as department head, ask for information, sign in as student, reply, sign in as head, approve, sign in as student, view, logout. The collection stores the created ID and latest version only. Do not sync temporary passwords or authentic student information to shared collections.

Alternatively, load `public/openapi.json` in an OpenAPI-compatible tool and use the same path and cookie.

## Browser acceptance checklist

Follow START-HERE-AR.md with accounts 1001, 2001, 1002 and 9001.

- Validate form fields, submit a course case, search by ID, confirm Pending.
- Ask a question, reply, approve, inspect the four event entries.
- Check that password visibility toggles and that the role help text follows account selection.
- Verify read/dismiss behavior: dismiss affects only the chosen read notification, not request history.
- Confirm access from another student or another department is denied.
- Check 390 px and 1440 px widths, keyboard navigation, refresh behaviour and offline error messages manually.
- Restart server and verify the same request persists.

Do not mark browser-only, Docker engine, registry or GitHub Actions checks as passed without running them on the delivered revision.

## Docker and CI checks

Start Docker Desktop in Linux container mode. Stop the native server first.

```powershell
docker compose up --build -d demo
docker compose ps
docker compose logs demo
Invoke-RestMethod http://127.0.0.1:8080/api/health
```

Use the demo accounts from README.md to create and review a request. Restart with `docker compose restart demo`; read the new password from the logs and confirm the same request is still there. Stop with `docker compose down` (keep the data volumes).

For development, use `docker compose --profile dev up --build -d dev` (port 4000). Stop it with `docker compose --profile dev down`. Native and Docker databases are separate.

In [GitHub Actions](https://github.com/mahmoudobeidat563-ops/uni-connect-new/actions), check build, tests, scans, Docker build, health check and publication. The manual workflow verifies without publishing. A verified push to main can publish the image when the Docker Hub secrets are configured. Save the run link and artifact.

After publication succeeds, pull the image using the full commit tag instead of relying only on latest:

```powershell
docker pull mahmoudob04/uniconnect:FULL-COMMIT-SHA
docker run --rm -p 127.0.0.1:8080:8080 -v uc-verified:/data mahmoudob04/uniconnect:FULL-COMMIT-SHA
```

Replace FULL-COMMIT-SHA with the verified commit. Repeat the demo and record the image digest for submission. Do not treat a pending workflow as a successful release.
