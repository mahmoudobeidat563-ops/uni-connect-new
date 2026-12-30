# GP1 checklist

Based on the JUST Application Track Requirements and Preparation Guide and GP1 report template (2026/2027).

| Item | Status / location |
|---|---|
| Problem, scope and requirements | [Requirements.md](Requirements.md) |
| Working MVP | Student, department head and admin flows implemented |
| REST API | OpenAPI file and [verification guide](Verification.md) |
| Technology comparison | [Technology.md](Technology.md) |
| GitHub repository | Source uploaded |
| GitHub Projects | [Board created](https://github.com/users/mahmoudobeidat563-ops/projects/1); team assignment pending |
| Docker and separate demo/dev modes | Configuration and startup scripts included |
| CI/CD | Workflow configured; passing run and publication still need verification |
| Local testing | 12 tests passed; see [local results](evidence/local.tap) |
| Manual browser and Docker runtime test | Repeat on the final revision |
| Architecture / data / use-case diagrams | [diagrams/](diagrams/) |
| GP1 report, demo video, poster and release | To be completed by the team |

## Before submission

- Review the report template and requirement IDs with the supervisor.
- Run the final Docker container and verify the whole student-to-department workflow.
- Record the actual GitHub Actions result, commit or release link, and Docker image digest.
- Assign team tasks and record genuine contributions and meetings.
- Prepare the report, the 5-10 minute demo video and poster with real project details. Disclose AI assistance according to the course requirements.
- Keep student IDs, signed documents and private credentials out of public files.

## MVP limits

This is a local demo with fictional accounts and shared temporary demo credentials. It is not connected to the university system. The admin is read-only. Real institutional sign-in, production security review and load testing are future work.
