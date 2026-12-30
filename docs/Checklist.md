# JUST GP1/MVP requirements checklist

Source: Application Track Requirements and Preparation Guide and the 2026–2027 GP1 report template provided for this project.

| Requirement | Delivered / status | Supporting file or next step |
|---|---|---|
| Problem definition and measurable objectives | Documented | Requirements.md |
| Functional early MVP / application workflow | Implemented | Student submission, review, reply, decision, tracking, history |
| REST API using GET/POST/PUT/DELETE and JSON | Implemented | public/openapi.json, Verification.md, Postman collection |
| Identity / cloud | Optional, not integrated | Demo login is local only. |
| Model experiment tracking | Not applicable | No trained ML model. |
| Docker containerization | Dockerfile/Compose included | Build/run locally when Docker Engine is accessible; keep real output. |
| Development vs final-demo environment | Configured | README, docker-compose.yml, separate storage and ports |
| CI/CD | Workflow included | .github/workflows/main.yml; upload and verify actual GitHub Actions run |
| Version control | Repo-ready source | Create/use approved team GitHub repository; retain real commit IDs and issues |
| Technology stack research | Draft documented | Technology.md; review and cite in academic report |
| Testing | Native test suite and acceptance scripts | docs/evidence/local.tap, test/workflow.test.js, Test.cmd |
| Project management | Task and issue plan | Project.md; create real GitHub Project and assign real members |
| Architecture, stack, use-case, data/class and sequence figures | Existing editable diagrams preserved | docs/diagrams; review them against the submitted revision |
| GP1 report, video, poster and fixed release | Not created in this handoff | User selected application and operation/testing guide only. Team must submit authentic material. |

## Do before grading

1. Confirm scope and terms with the supervisor. Review the original formal report template, including FR/NFR IDs, architecture and technology stack figures, use case, schema, class and sequence diagrams.
2. Create the GitHub repository/board using team-approved accounts and evidence of real individual contributions. Keep secrets, real student data and signed documents private.
3. Run GitHub Actions with Docker Hub secrets if publication is needed; record run URL, fixed commit or release link and image digest. Build, pull and run the release container.
4. Record a genuine 5–10 minute demonstration and prepare the poster. Include your real names, student IDs, supervisor, Project ID, contribution records, meeting minutes and AI-use disclosure in the report.
5. Write conclusions against actual test evidence, explicit known limitations and plans for GP2. Do not use example names, fabricated meetings, or placeholder links as final submission evidence.

## Known scope limitations

- Local demo uses shared temporary credentials, fictional data and one process. Not connected to the actual JUST registration system.
- Admin can monitor but cannot change assignments; institutional identity is deferred.
- No claims of cloud deployment, real-world load performance, formal security assurance or completed reviewer evaluation.
