# UniConnect · JUST GP1 · 2026–2027

**MVP handoff (2026-12-30).** Start with [the Arabic quick-start guide](START-HERE-AR.md). This revision preserves the working student-to-department prototype, adds dismissible read notifications and improves sign-in/navigation. Use `Test.cmd` for native verification.

Local registration support prototype. A student opens a case, the assigned head asks a question, the student replies and the head decides. An administrator inspects workload without decision rights. The app does not modify university records. **Use only fictional data.** All profiles share a local demo password. Anyone with it can switch roles.

## Windows quick start without Docker

1. Extract the ZIP completely. Open the UniConnect folder containing Start.cmd, server and public.
2. In PowerShell run `node -v`. Use [Node.js 26 LTS](https://nodejs.org/en/download) (26.15.1 tested). After installation open a new terminal. No database installer or npm downloads are needed.
3. Double-click **Start.cmd** or run `.\Start.cmd`. Keep the terminal open. Copy the temporary password printed there. It changes on restart. Never publish it or record the terminal.
4. Open [the demo](http://127.0.0.1:8080) and choose student 1001. Enter the password. Stop with Ctrl+C. If port 8080 is busy, stop the other instance or run `$env:APP_MODE="demo"; $env:PORT="8090"; node server/main.js` and open http://127.0.0.1:8090.
5. For development use a fresh PowerShell window in the same folder. Run `npm.cmd run dev` and visit http://127.0.0.1:4000. Start.cmd reads an optional .env copied from .env.example. Process variables take priority. Leave DEMO_PASSWORD unset for a generated value. Never commit .env.

### Rehearsal

- As 1001 submit **Computer Science → Schedule conflict** for CS 365. Enter “My Sunday lab overlaps the morning lecture.” Save the UC number. An optional PDF/JPEG/PNG may be up to 1 MiB. Use a synthetic file.
- Sign out. Select head 2001 and search for the number under Requests. Choose **Ask for info**, enter “Which sections overlap?” and save.
- As 1001 open Notifications, mark the alert read and open that case. Reply “Lecture 2 and lab 4.” Check that Pending returns.
- As 2001 approve with a note. As 1001 read the decision and the four history entries. For a rejection give a reason. Reopen a decided request with a reason. A comment alone keeps the status.
- As 1002 or head 2002, check that this Computer Science case is absent. As 9001 review all queues and observe that decision controls are absent. Heads 2001–2006 follow the order returned by GET /api/accounts.
- Refresh is scheduled every 15 s. Active typing and new submissions are protected from background refresh. If a version conflict occurs, copy unsaved text, reload the page, review the new event and retry only if appropriate.

## Local checks

From a clean project root on Windows run these commands individually.

```powershell
npm.cmd ci --ignore-scripts --offline --no-audit
npm.cmd run build
npm.cmd test
npm.cmd run scan
docker compose --profile dev config --quiet
```

The build syntax-checks JS, parses the API contract and assembles dist/. Tests create ephemeral databases. The local scan checks the dependency list and selected risky source patterns. CI adds Trivy scans. For optional browser regression see [the browser instructions](docs/Verification.md).

## Docker Desktop for Windows

1. Start Docker Desktop in Linux container mode. If its setup requests WSL 2, complete that setup and restart. Wait for the engine to run. Check `docker version` for both Client and Server. If the named pipe is missing, the engine is unavailable. Use Start.cmd while resolving the local Docker installation.
2. Stop any existing 8080 demo. In the folder containing docker-compose.yml run `docker compose --profile dev config --quiet`, then `docker compose up --build -d demo`.
3. Run `docker compose logs demo` privately for the temporary password. Check `docker compose ps` and `Invoke-RestMethod http://127.0.0.1:8080/api/health`. Open the demo and follow the rehearsal.
4. Verify persistence by creating a case, running `docker compose restart demo`, reading the new password and reopening the case. Stop with `docker compose down`. Keep the named volumes. Removing a volume deletes its cases.
5. For development use `docker compose --profile dev up --build -d dev`, then `docker compose logs dev`. Visit port 4000. Stop with `docker compose --profile dev down`. The dev service mounts source and reloads it. The demo runs the image copy.
6. For a standalone build use `docker build -t uniconnect:gp1 .` then `docker run --rm -p 127.0.0.1:8080:8080 -v uc-demo:/data uniconnect:gp1`. Do not run two instances on the same port.

| Mode | Address | Storage |
|---|---|---|
| Native development | 127.0.0.1:4000 | data/dev/cases.sqlite |
| Native demo | 127.0.0.1:8080 | data/demo/cases.sqlite |
| Compose development | 127.0.0.1:4000 | dev-data, /data/dev |
| Compose demo | 127.0.0.1:8080 | demo-data, /data/demo |

The seed runs once per empty database. A restart clears sessions, not cases. Native and container databases are independent. The default Compose file does not forward a host password. Keep the published port bound to loopback. Never deploy the demo login publicly.

## GitHub, Docker Hub and Actions

1. Install [Git for Windows](https://git-scm.com/download/win) or [GitHub Desktop](https://desktop.github.com/). Review all files for student IDs, signatures, personal data and credentials. Keep the signed report private. The packaged draft uses blanks. Use the team-approved account and repository visibility.
2. Create an empty repository named uniconnect on GitHub without a README. The assessment calls for a public link to a fixed revision. Review university publication rules before publishing. From the extracted folder use the commands below, replacing YOUR-ACCOUNT. If using the original workspace repository, skip init and preserve its existing commits.

```powershell
git init -b main
git status
git add .
git diff --cached --stat
git commit -m "Import reviewed UniConnect GP1 baseline and disclose AI assistance"
git remote add origin https://github.com/YOUR-ACCOUNT/uniconnect.git
git push -u origin main
```

3. Open **Actions → Verify and publish UniConnect**. Inspect checkout, offline npm install, build, tests, local checks, Trivy, image build, health probe and artifact. Download verification plus the commit SHA. Missing credentials skip only publication. A manual dispatch verifies without publishing. Fix failed checks before tagging.
4. Create a Docker Hub repository named **uniconnect** in the matching personal namespace. Generate a personal access token with Read and Write for publishing. Keep it out of source, screenshots and shell history. In GitHub open **Settings → Secrets and variables → Actions → New repository secret**. Add DOCKERHUB_USERNAME and DOCKERHUB_TOKEN. Do not use a GitHub token for Docker Hub.
5. Merge a reviewed change into the default branch. The workflow derives the branch from GitHub metadata. Pull requests and non-default branches never push images. Verify the publish step, compare Docker Hub tags latest and the full commit SHA, and pull the SHA image. Replace both placeholders below. Private repositories require an interactive docker login first.

```powershell
docker pull YOUR-DOCKER-ID/uniconnect:FULL-COMMIT-SHA
docker run --rm -p 127.0.0.1:8080:8080 -v uc-verified:/data YOUR-DOCKER-ID/uniconnect:FULL-COMMIT-SHA
```

6. Rehearse the pulled image. Save the run URL, artifact and digest. Create a release at the tested SHA, record its link in report §4.2 and submit a reviewed copy. If the report or code changes after the freeze, test and identify the new revision. Use the board instructions in docs/Project.md.

## Repository map

- server/ contains HTTP handlers, use-case rules, SQLite repository, schema and seed. public/ contains the dashboard, forms, styles, icons, original campus illustration and [OpenAPI](public/openapi.json).
- [API and tests](docs/Verification.md) · [requirements](docs/Requirements.md) · [technology comparison](docs/Technology.md) · [project board](docs/Project.md) · [submission checklist](docs/Checklist.md).
- docs/diagrams contains editable SVG and PNG. This handoff does not include a new academic report (requested scope is application and usage/testing documentation). Current native test output is under docs/evidence. No cloud, official identity provider, live registrar or trained model is involved.
- See LUCIDE-LICENSE.txt for icon notices. Project ownership and publication remain subject to JUST requirements. No open-source license for student work has been assumed.
