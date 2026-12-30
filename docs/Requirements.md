# UniConnect requirements and traceability

A student needs to know which department is handling a course problem and who should act next. GP1 routes and records requests for six fictional department queues. No official registration changes are made. A shared demo password limits use to a trusted local machine.

## Objectives

1. Preserve the same case ID through all four steps of a clarification and approval.
2. Deny every unauthorized case and attachment read in the access tests.
3. Recover a committed request and its full history after reopening the database.
4. Complete 30 sequential local reads in under two seconds each.
5. Complete the same browser workflow at 390 and 1440 px.

## Baseline

FR means functional. NFR means non-functional. Method names refer to server/store.js, domain.js, http.js and public/app.js. A test link covers the stated scenario, not every possible boundary. The upload check uses signatures, not malware detection.

| ID | Requirement | Priority | Stage | Status | Acceptance criterion | Implementation | Checks |
| --- | --- | --- | --- | --- | --- | --- | --- |
| FR-01 | Sign in and sign out | High | GP1 | Implemented | A fictional ID and valid demo password issue a session. Logout invalidates it. | session | T02 |
| FR-02 | Select department | High | GP1 | Implemented | Offer six destinations and retain the selected department. | catalog, create | T03 |
| FR-03 | Choose request type | High | GP1 | Implemented | Offer five categories with hints. Refuse unknown IDs. | catalog, create | T03 T05 |
| FR-04 | Validate details and evidence | High | GP1 | Implemented | Trim description to 20–2,000 characters, allow a course up to 80 and one matching PDF, PNG or JPEG up to 1 MiB. | field, evidence | T01 T04 T05 |
| FR-05 | Route a numbered case | High | GP1 | Implemented | Create a Pending case with a stable ID, initial event and head alert in one transaction. | create, record | T03 T07 |
| FR-06 | Search and filter queues | High | GP1 | Implemented | Show scoped counts. Find a case by ID or course and filter by status. | dashboard, results | T04 B01 |
| FR-07 | Enforce access scope | High | GP1 | Implemented | Hide cases and files from other students and unrelated departments. | detail, dashboard | T04 |
| FR-08 | Decide a pending case | High | GP1 | Implemented | The assigned head may approve or reject. Rejecting requires a reason. | transition | T03 T06 |
| FR-09 | Exchange clarification | High | GP1 | Implemented | A question changes Pending to Needs info. The owner’s reply restores Pending under the same ID. | update | T03 B01 |
| FR-10 | Show progress | High | GP1 | Implemented | Display status, timestamps, department and role-appropriate actions on the detail page. | view, detail | T03 B01 |
| FR-11 | Notify participants | Medium | GP1 | Implemented | Submission and reply alert the head. Review alerts the student. Only the recipient may mark a notification read. | record, mark | T03 |
| FR-12 | Keep review history | High | GP1 | Implemented | Allow a comment without a status change and reopen a decision with a reason. Preserve actor and time. | record, transition | T06 T07 |
| FR-13 | Inspect all departments | Medium | GP1 | Implemented | Administrator sees all cases and workload totals but cannot submit or decide. | dashboard, home | T04 |
| FR-14 | Manage assignments | Medium | GP2 | Planned | Authorized admin can replace a reviewer and audit the old and new assignments. | Planned | P01 |
| FR-15 | Connect institutional identity | High | GP2 | Planned | Map a test identity to a verified role and deny revoked accounts. | Planned | P02 |
| FR-16 | Dismiss read notifications | Low | MVP revision | Implemented | Only the recipient may dismiss a read notification. Unread and foreign notifications are refused; case history remains intact. | dismiss | T11 |
| NFR-01 | Restrict the session | High | GP1 | Implemented | Expire the cookie session at eight hours. Recheck scope on every download. | application | T02 T04 |
| NFR-02 | Ensure atomic history | High | GP1 | Implemented | A failed alert rolls back the event and case. Block history edits and deletions. | atomic, triggers | T07 |
| NFR-03 | Preserve data | High | GP1 | Implemented | Reopen the file and recover the same case and events with no invalid foreign keys. | Store | T08 |
| NFR-04 | Measure response time | Medium | GP1 | Implemented | Each of 30 sequential local dashboard reads with the seed data completes within 2 seconds. | dashboard | T09 |
| NFR-05 | Support two widths | Medium | GP1 | Implemented | Complete the core workflow at 390 and 1440 CSS pixels without horizontal scrolling on checked views. | style.css | B01 |
| NFR-06 | Reject stale writes | High | GP1 | Implemented | A second reviewer using the old version receives 409 without changing the decision. | update | T06 |
| NFR-07 | Refresh active views | Medium | GP1 | Implemented | Schedule refresh every 15 seconds when visible, outside entry and pending edits. | app.js | P03 |
| NFR-08 | Validate concurrent use | Medium | GP2 | Planned | At 25 simulated users, p95 below two seconds and no lost updates on a staging dataset. | Planned | P04 |

## Representative local results

| ID | Requirements | Input | Expected | Observed | Result |
| --- | --- | --- | --- | --- | --- |
| T01 | FR-04,08 | Trim 20 chars, try blank rejection | Trim passes, refusal blocked | 20 retained, error raised | Pass |
| T02 | FR-01, NFR-01 | Invalid login, logout, advance clock 8 h | Refuse all three invalid sessions | 401 in all three | Pass |
| T03 | FR-02,03,05,08–11 | Submit, ask, reply, approve | Four events, alert read | Four states in order, seen=1 | Pass |
| T04 | FR-07,13 | Read foreign file, admin decision | Hide file and block decision | 404 and 403 | Pass |
| T05 | FR-03,04 | Invalid fields, file and JSON | Reject, no new case | 422 or 400, six remain | Pass |
| T06 | FR-08,12, NFR-06 | Stale action, reopen, comment | Conflict, then Pending | 409, four events | Pass |
| T07 | NFR-02 | Abort alert insert, edit event | Rollback, no mutation | Case unchanged, edit blocked | Pass |
| T08 | NFR-03 | Close and reopen database | Same case and events | Equal, no FK errors | Pass |
| T09 | NFR-04 | 30 local reads | Each under 2 s | Measured in current local.tap | See local.tap |
| B01 | FR-06,09,10, NFR-05 | Submit through approval at two widths | Find case and see decision | Prior baseline reported both widths passing; repeat on this revision | Pending recheck |
| T11 | FR-16 | Dismiss another recipient's or unread alert, mark own notification read, dismiss | 404, 409, then success with case history preserved | See current local.tap | See local.tap |
| T12 | NFR-05, FR-10 | Fetch HTML, CSS, JavaScript and check key UI markers | HTTP 200; expected assets and UI markers present | See current local.tap | See local.tap |

The short IDs after a comma share the preceding prefix. T10 also checks the OpenAPI routes and sample account count. See evidence/local.tap for the current native test execution. B01 is a browser-only acceptance check and must be repeated after UI changes. No physical handset or load test was used.

## Outstanding verification

- P01 reassign a reviewer and inspect the audit entry after implementing FR-14.
- P02 revoke a staging identity and verify denial after FR-15.
- P03 observe recurring requests and suppression during edits over several poll cycles. The timer exists. This timing test remains manual.
- P04 run a concurrent workload against an isolated GP2 environment, reporting hardware, data volume and p95.
- Before assessment check all five categories, individual field boundaries, file size, filter combinations, icon labels, keyboard navigation and refresh with a real reviewer. A passed example is not exhaustive coverage.
