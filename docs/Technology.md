# Technology stack evaluation

Reviewed 30 December 2026. The selected source baseline already implements a single local HTTP service. The revised MVP keeps that design rather than adding a second runtime for the same use cases.

| Layer | Selected | Alternative | Rationale / limitations |
|---|---|---|---|
| UI | HTML, CSS, JavaScript | React or Angular | The scoped dashboard and forms do not require a framework or an npm build chain. Larger front ends may benefit from components and routing frameworks. |
| API | Node.js HTTP, Node.js 26.15.1 tested | Java + Spring Boot; Express | Client and server share JavaScript. No third-party npm packages are needed. Spring Boot provides scalable Java service tooling, but adds a JDK and an extra stack. Native HTTP requires explicit validation, routing, and session controls; Express could reduce boilerplate for a larger system. |
| Persistence | SQLite via node:sqlite | PostgreSQL | Embedded file storage and SQL constraints allow a local repeatable setup. The built-in SQLite API is documented as release candidate; pin and test the runtime. Synchronous database access and single writer behavior are reasonable for this small demo, not proof of production capacity. Multi-instance production should evaluate PostgreSQL. |
| Testing | node:test + node:assert; OpenAPI + Postman collection | Jest / Vitest | No external dependencies. Unit and HTTP integration tests exercise validation, permissions, state changes, persistence and local timing. |
| Delivery | Docker/Compose; GitHub Actions | Manual builds; optional cloud | Reproducible image and separate demo/dev configuration; CI validates before publishing to Docker Hub. Registry deployment remains unverified until secrets and a real workflow run are available. |

Security boundaries: local loopback binding, HTTP-only same-site session cookies, scoped queries, prepared statements, validation, immutable case history and optimistic version checks. Demo credentials are shared and sessions reside in process memory. Do not expose the demo to the public or enter genuine student data. Real institutional SSO, authorization review, TLS, independent security review and privacy approval are future work.

Licensing: native Node and SQLite avoid extra package dependencies. Review Node's distribution notices and the included Lucide license before public distribution. Do not assume permission to publish the university project without the team's review. The project has no ML model or cloud service, so MLflow and cloud evidence are not applicable.

## Sources

1. Node.js SQLite documentation: https://nodejs.org/api/sqlite.html — DatabaseSync, statement APIs and stability.
2. Node.js HTTP documentation: https://nodejs.org/api/http.html
3. Node.js test runner documentation: https://nodejs.org/api/test.html
4. Spring Boot project: https://spring.io/projects/spring-boot/
5. Docker Compose documentation: https://docs.docker.com/compose/
6. GitHub Actions Node.js guide: https://docs.github.com/en/actions/use-cases-and-examples/building-and-testing/building-and-testing-nodejs
7. The provided JUST Application Track Requirements and Preparation Guide, academic year 2026/2027.

These are technology references for the team's report; verify dates/version details and add relevant related-work research before academic submission.
