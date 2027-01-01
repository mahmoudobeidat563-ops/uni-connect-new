# Local verification — 30 December 2026

Runtime: Node.js 26.15.1 on Windows. This section records the native checks from 30 December. Remote CI was verified later.

| Check | Result |
|---|---|
| Native build | Passed |
| Native automated unit / HTTP integration checks | 12 passed, 0 failed (local.tap) |
| Sequential dashboard reads | 30 reads; maximum 3.30 ms in this run, on small demo data |
| Frontend routes and assets | Passed HTTP static-file sanity tests (not a rendered-browser test) |
| Local source guard | Passed (not a comprehensive vulnerability audit) |
| Docker Compose config | Validated with local Docker CLI |
| Docker Engine image build / container run | Not executed: engine API access denied in this session |
| GitHub Actions and Docker Hub | See later result below |
| Postman | Collection and API JSON checked; collection not executed in the Postman client |
| Browser | Local in-app preview timed out; complete the manual browser acceptance checks on your machine |

No formal security or load assessment, official university identity integration or production deployment was performed. Only fictional seed data are included; no generated database or credentials are shipped.

## Remote verification — 31 December 2026 (Jordan time)

- [GitHub Actions run #8](https://github.com/mahmoudobeidat563-ops/uni-connect-new/actions/runs/52861782189): success, 12 tests passed, 0 failed.
- Tested commit: `5fa8da52236f83c4a1f15594358ffdad98203f07`.
- Docker image built, health check passed, and source/image scans completed.
- Docker Hub published `mahmoudob04/uniconnect:5fa8da52236f83c4a1f15594358ffdad98203f07` and `mahmoudob04/uniconnect:latest` with the same digest:
  `sha256:7e202fed8d2e13dd1c4ba87c3711fc1e2529561b8b7d43cdea83a7cf0b65b1c3`.

The remote smoke test is not the same as a full local browser or Postman rehearsal. Repeat those checks on the presentation computer.
