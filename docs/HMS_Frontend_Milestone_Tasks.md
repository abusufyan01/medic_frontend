**HMS Frontend**

Phase-wise Milestone and Task Breakdown — hms-frontend

_React 18 · TypeScript · Vite · TanStack Query · Build order for one developer_

| **Property**           | **Detail**                                                                                                                                                               |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **System Name**        | HMS — Hospital Management System (single hospital)                                                                                                                       |
| **This File**          | Frontend milestones and tasks for the hms-frontend folder. Use it together with the HMS Frontend Documentation file in the same folder.                                  |
| **Companion File**     | HMS Backend Milestone and Task Breakdown (hms-backend folder)                                                                                                            |
| **Phases**             | 12 phases (Phase 0 to Phase 11); Phase 10 (Lab) is optional                                                                                                              |
| **Tasks In This File** | 46 tasks: 32 frontend tasks and 14 shared (Both) tasks                                                                                                                   |
| **Effort**             | 102 developer-days of frontend work plus 38 days of shared work (134 days without Lab). Shared tasks appear in both files but belong to the project once.                |
| **Task IDs**           | IDs such as P1-T3 are the same in both milestone files and in Section 26 of both documentation files, so a gap in the numbers is a task that belongs to the other folder |
| **Status**             | Version 1.0 — estimates are planning assumptions; re-estimate at the start of each phase                                                                                 |

**1\. How to Use This File**

Work one phase at a time. Inside a phase follow the build order, finish each task's "Done when" check, and start the next phase only when every item in the phase gate is checked. Because you build alone, the combined order tells you when to switch to the backend folder.

**1.1 Reading the Tables**

| **Item**              | **Meaning**                                                                                                                                                                 |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **#**                 | Global milestone number (M-1 to M-93), the same in both files and in the Milestone Plan.                                                                                    |
| **Task ID**           | P1-T3 means Phase 1, Task 3. Numbers restart in every phase and are shared by both folders.                                                                                 |
| **Layer and Who**     | Backend (Laravel Dev), Frontend (React Dev) or Both. You do all of them; the columns show which folder the work happens in.                                                 |
| **Pairs with**        | "Needs" lists the backend tasks whose endpoints this screen calls. If the endpoint is not merged yet, build against the OpenAPI mock and switch to the real API afterwards. |
| **Est. Days**         | Developer-days for one developer, including tests.                                                                                                                          |
| **Steps / Done when** | The actions that make up the task, in order, and the single check that proves it works.                                                                                     |
| **Build order**       | The order for this folder only, and the combined order across both folders (B = backend, F = frontend, X = shared work).                                                    |

**1.2 Working Rules for This Folder**

- Build each screen against the API contract in the HMS Frontend Documentation (Sections 14 and 20); use the OpenAPI mock until the endpoint exists.
- Show or hide UI with permission names (Section 8) and always handle 401, 403, 409 and 422 responses anyway.
- Every screen needs loading, empty, error and no-permission states; forms validate with Zod and show server field errors.
- Never store tokens or user data in localStorage; keep the user and permissions in memory from /auth/me.
- After each task check it in the browser as every role that can reach the screen.
- Each task ends as one merged pull request with lint, type check, tests and build green.

**1.3 Phase Overview**

| **Phase** | **Focus**                                        | **Tasks** | **Frontend days** | **Shared days** | **Task IDs in this file** | **Depends on**      |
| --------- | ------------------------------------------------ | --------- | ----------------- | --------------- | ------------------------- | ------------------- |
| **P0**    | Setup and Project Baseline                       | 3         | 3                 | 1               | T4, T5, T6                | None                |
| **P1**    | Foundation — Auth, Roles, Settings, Audit        | 5         | 15                | 4               | T8, T9, T10, T11, T12     | Phase 0             |
| **P2**    | Patients                                         | 4         | 7                 | 2               | T4, T5, T6, T7            | Phase 1             |
| **P3**    | Doctors and Schedules                            | 4         | 8                 | 2               | T5, T6, T7, T8            | Phase 1             |
| **P4**    | Billing, Payments and Expenses                   | 5         | 14                | 3               | T8, T9, T10, T11, T12     | Phase 2             |
| **P5**    | Appointments                                     | 5         | 14                | 4               | T6, T7, T8, T9, T10       | Phase 3 and Phase 4 |
| **P6**    | Consultations, Prescriptions and Medical Records | 5         | 14                | 4               | T6, T7, T8, T9, T10       | Phase 5             |
| **P7**    | Admissions, Wards and Beds                       | 4         | 8                 | 3               | T4, T5, T6, T7            | Phase 4             |
| **P8**    | Notifications                                    | 2         | 3                 | 2               | T4, T5                    | Phase 5             |
| **P9**    | Reports and Dashboards                           | 3         | 9                 | 2               | T4, T5, T6                | Phases 4 to 7       |
| **P10**   | Lab Module (Optional)                            | 2         | 4                 | 2               | T2, T3                    | Phases 4 and 6      |
| **P11**   | Hardening, UAT and Release                       | 4         | 3                 | 9               | T4, T5, T6, T7            | All earlier phases  |

_Shared days belong to both folders (integration, QA, release). Phase 10 is optional._

SECTION 2

**Phase-wise Milestones and Tasks**

**2\. Phase-wise Milestones and Tasks**

Each phase shows its goal, the build order, a task list in the Development Order layout, the steps and "Done when" check for every task, and the phase gate.

**Phase 0 — Setup and Project Baseline**

| **Goal**                 | Two repositories, CI and a deployed empty skeleton so every later phase ships the same way. |
| ------------------------ | ------------------------------------------------------------------------------------------- |
| **Covers**               | Documentation Sections 13, 23, 24                                                           |
| **Depends on**           | None                                                                                        |
| **Effort here**          | 3 frontend days + 1 shared days = 4 developer-days · 3 tasks                                |
| **Order (this folder)**  | T4 > T5 > T6                                                                                |
| **Order (both folders)** | B1 > B2 > B3 > F4 > F5 > X6 (B backend, F frontend, X shared)                               |

**Task list**

| **#** | **Task ID** | **Task**                 | **Layer** | **Who**   | **Est. Days** | **Pairs with**    |
| ----- | ----------- | ------------------------ | --------- | --------- | ------------- | ----------------- |
| 4     | P0-T4       | React frontend setup     | Frontend  | React Dev | 2             | Frontend only     |
| 5     | P0-T5       | Frontend CI and staging  | Frontend  | React Dev | 1             | Frontend only     |
| 6     | P0-T6       | Phase 0 integration gate | Both      | Both      | 1             | Both repositories |

**Task details**

<div class="joplin-table-wrapper"><table><thead><tr><th><p><strong>Task</strong></p></th><th><p><strong>Steps</strong></p></th><th><p><strong>Done when</strong></p></th></tr></thead><tbody><tr><td><p><strong>P0-T4</strong></p><p><strong>React frontend setup</strong></p><p>Frontend · 2 d</p></td><td><ul><li>Create hms-frontend with Vite, React 18 and TypeScript; add Tailwind, React Router, TanStack Query, Axios</li><li>Create folders: app, api, features, components/ui, components/layout, hooks, lib</li><li>Create the Axios client with withCredentials and base URL from VITE_API_BASE_URL</li><li>Configure ESLint, Prettier, Vitest, Playwright; add scripts lint, test, build</li><li>Add .env.example</li></ul></td><td><p>npm run lint, test and build all pass on the empty app.</p></td></tr><tr><td><p><strong>P0-T5</strong></p><p><strong>Frontend CI and staging</strong></p><p>Frontend · 1 d</p></td><td><ul><li>Add a CI workflow running lint, test and build</li><li>Publish the static build to staging on a subdomain of the same parent domain as the API</li><li>Set VITE_API_BASE_URL to the staging API; add the SPA fallback to index.html in Nginx</li></ul></td><td><p>The app loads on the staging URL and a pull request runs the checks.</p></td></tr><tr><td><p><strong>P0-T6</strong></p><p><strong>Phase 0 integration gate</strong></p><p>Both · 1 d</p></td><td><ul><li>Call /api/v1/health from the deployed React app and show the result on a temporary page</li><li>Confirm both repositories pass CI and deploy</li><li>Confirm blueprint and ADRs are committed in hms-backend/docs</li></ul></td><td><p>The frontend on staging reads the API health endpoint through the real domains.</p></td></tr></tbody></table></div>

<div class="joplin-table-wrapper"><table><tbody><tr><th><p><strong>Phase 0 gate — all must be true before Phase 1 starts</strong></p><ul><li>Both repositories pass CI and deploy to staging.</li><li>Frontend can call a health endpoint on the API through the real staging domains.</li><li>Blueprint and ADRs are committed in the backend docs folder.</li><li>All tasks in this file for the phase meet their "Done when" check and CI is green on this repository.</li><li>The phase is deployed to staging and the documentation and OpenAPI file are up to date.</li></ul></th></tr></tbody></table></div>

**Phase 1 — Foundation — Auth, Roles, Settings, Audit**

| **Goal**                 | Secure login, five roles with permissions, hospital settings and an audit trail that every later module relies on. |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------ |
| **Covers**               | FR-AUTH, FR-USR, FR-SET, FR-AUD · Sections 8, 15, 16, 18                                                           |
| **Depends on**           | Phase 0                                                                                                            |
| **Effort here**          | 15 frontend days + 4 shared days = 19 developer-days · 5 tasks                                                     |
| **Order (this folder)**  | T8 > T9 > T10 > T11 > T12                                                                                          |
| **Order (both folders)** | B1 > B2 > F8 > B3 > B4 > F9 > B5 > B6 > F10 > B7 > F11 > X12 (B backend, F frontend, X shared)                     |

**Task list**

| **#** | **Task ID** | **Task**                    | **Layer** | **Who**   | **Est. Days** | **Pairs with**            |
| ----- | ----------- | --------------------------- | --------- | --------- | ------------- | ------------------------- |
| 14    | P1-T8       | Authentication frontend     | Frontend  | React Dev | 4             | Needs P1-T1, P1-T2, P1-T3 |
| 15    | P1-T9       | Layouts and role navigation | Frontend  | React Dev | 4             | Needs P1-T2, P1-T4        |
| 16    | P1-T10      | Admin screens               | Frontend  | React Dev | 5             | Needs P1-T4, P1-T5, P1-T6 |
| 17    | P1-T11      | Role dashboard shells       | Frontend  | React Dev | 2             | Needs P1-T2               |
| 18    | P1-T12      | Phase 1 QA                  | Both      | Both      | 4             | Both repositories         |

**Task details**

<div class="joplin-table-wrapper"><table><thead><tr><th><p><strong>Task</strong></p></th><th><p><strong>Steps</strong></p></th><th><p><strong>Done when</strong></p></th></tr></thead><tbody><tr><td><p><strong>P1-T8</strong></p><p><strong>Authentication frontend</strong></p><p>Frontend · 4 d</p></td><td><ul><li>Auth context holding user, roles and permissions in memory only</li><li>Pages: login, register, forgot password, reset password with Zod validation</li><li>Restore the session with /auth/me on start; handle 401</li><li>ProtectedRoute, PermissionRoute, usePermission hook and Can component</li></ul></td><td><p>Login works against the real API across the two folders; refresh keeps the session; guests go to login.</p></td></tr><tr><td><p><strong>P1-T9</strong></p><p><strong>Layouts and role navigation</strong></p><p>Frontend · 4 d</p></td><td><ul><li>Shared layout: sidebar, top bar, breadcrumbs, content area</li><li>Menu definitions per role driven by permission names</li><li>403 and 404 pages, toast component, Axios interceptor for 401, 403, 409, 422 and 5xx</li><li>Reusable loading, empty and error components</li></ul></td><td><p>Each role sees only its own menu and forbidden routes show the 403 page.</p></td></tr><tr><td><p><strong>P1-T10</strong></p><p><strong>Admin screens</strong></p><p>Frontend · 5 d</p></td><td><ul><li>Users: list with search and filter, create and edit form, activate or deactivate, role assignment</li><li>Roles and permissions: read view</li><li>Settings form: hospital name, currency, time zone, hold minutes, cut-off hours, limits</li><li>Audit log viewer with filters and pagination</li></ul></td><td><p>Admin completes every Phase 1 admin action from the UI.</p></td></tr><tr><td><p><strong>P1-T11</strong></p><p><strong>Role dashboard shells</strong></p><p>Frontend · 2 d</p></td><td><ul><li>Create the landing route for each role</li><li>Add placeholder cards for each dashboard</li><li>Redirect to the right landing page after login</li></ul></td><td><p>Each role lands on its own dashboard after login.</p></td></tr><tr><td><p><strong>P1-T12</strong></p><p><strong>Phase 1 QA</strong></p><p>Both · 4 d</p></td><td><ul><li>Verify cookie authentication across the two staging domains (CORS, cookie domain, CSRF)</li><li>Run the route-coverage and role-matrix tests</li><li>Check audit entries for login, failed login and user creation</li><li>Write ADR-003 (authentication decision) and fix issues</li></ul></td><td><p>All Phase 1 exit criteria pass and ADR-003 is committed.</p></td></tr></tbody></table></div>

<div class="joplin-table-wrapper"><table><tbody><tr><th><p><strong>Phase 1 gate — all must be true before Phase 2 starts</strong></p><ul><li>Each of the five roles logs in and sees only its own menu.</li><li>Every role gets 403 on endpoints it must not use (automated tests).</li><li>Login, failed login and user creation appear in the audit log.</li><li>Cookie authentication works across the React and API domains on staging.</li><li>All tasks in this file for the phase meet their "Done when" check and CI is green on this repository.</li><li>The phase is deployed to staging and the documentation and OpenAPI file are up to date.</li></ul></th></tr></tbody></table></div>

**Phase 2 — Patients**

| **Goal**                 | Register, find and manage patients with duplicate protection and an optional portal account. |
| ------------------------ | -------------------------------------------------------------------------------------------- |
| **Covers**               | FR-PAT-01 to 07 · BR-PAT-01 to 04                                                            |
| **Depends on**           | Phase 1                                                                                      |
| **Effort here**          | 7 frontend days + 2 shared days = 9 developer-days · 4 tasks                                 |
| **Order (this folder)**  | T4 > T5 > T6 > T7                                                                            |
| **Order (both folders)** | B1 > B2 > F4 > B3 > F5 > F6 > X7 (B backend, F frontend, X shared)                           |

**Task list**

| **#** | **Task ID** | **Task**                           | **Layer** | **Who**   | **Est. Days** | **Pairs with**     |
| ----- | ----------- | ---------------------------------- | --------- | --------- | ------------- | ------------------ |
| 22    | P2-T4       | Patient registration and search UI | Frontend  | React Dev | 3             | Needs P2-T1, P2-T2 |
| 23    | P2-T5       | Patient profile UI                 | Frontend  | React Dev | 3             | Needs P2-T1, P2-T3 |
| 24    | P2-T6       | Patient portal profile             | Frontend  | React Dev | 1             | Needs P2-T1, P2-T3 |
| 25    | P2-T7       | Phase 2 QA                         | Both      | Both      | 2             | Both repositories  |

**Task details**

<div class="joplin-table-wrapper"><table><thead><tr><th><p><strong>Task</strong></p></th><th><p><strong>Steps</strong></p></th><th><p><strong>Done when</strong></p></th></tr></thead><tbody><tr><td><p><strong>P2-T4</strong></p><p><strong>Patient registration and search UI</strong></p><p>Frontend · 3 d</p></td><td><ul><li>Search page with debounce, filters and pagination</li><li>Registration form with Zod validation and the duplicate-warning dialog</li><li>Edit form reusing the same fields</li></ul></td><td><p>A receptionist registers, finds and edits a patient in the browser.</p></td></tr><tr><td><p><strong>P2-T5</strong></p><p><strong>Patient profile UI</strong></p><p>Frontend · 3 d</p></td><td><ul><li>Profile page header: name, number, age, contact, emergency contact</li><li>Tabs for appointments, admissions, invoices, prescriptions and history with empty states</li><li>Deactivate action with confirmation for Admin</li></ul></td><td><p>The profile opens from search and every tab shows an empty state.</p></td></tr><tr><td><p><strong>P2-T6</strong></p><p><strong>Patient portal profile</strong></p><p>Frontend · 1 d</p></td><td><ul><li>My profile page with own data</li><li>Edit permitted contact fields only; show server field errors</li></ul></td><td><p>A patient views and updates only their contact details.</p></td></tr><tr><td><p><strong>P2-T7</strong></p><p><strong>Phase 2 QA</strong></p><p>Both · 2 d</p></td><td><ul><li>Test T-04: a patient cannot read another patient</li><li>Test duplicate scenarios and the under-18 guardian case</li><li>Fix issues and update OpenAPI</li></ul></td><td><p>Phase 2 exit criteria pass.</p></td></tr></tbody></table></div>

<div class="joplin-table-wrapper"><table><tbody><tr><th><p><strong>Phase 2 gate — all must be true before Phase 3 starts</strong></p><ul><li>FR-PAT-01 to 06 pass acceptance tests.</li><li>Duplicate warning works and BR-PAT tests pass.</li><li>A patient can see only their own data (T-04).</li><li>All tasks in this file for the phase meet their "Done when" check and CI is green on this repository.</li><li>The phase is deployed to staging and the documentation and OpenAPI file are up to date.</li></ul></th></tr></tbody></table></div>

**Phase 3 — Doctors and Schedules**

| **Goal**                 | Doctor profiles, departments, weekly availability, leave, and a reliable free-slot calculation. |
| ------------------------ | ----------------------------------------------------------------------------------------------- |
| **Covers**               | FR-DOC-01 to 06 · BR-APT-02                                                                     |
| **Depends on**           | Phase 1 (can run in parallel with Phase 2)                                                      |
| **Effort here**          | 8 frontend days + 2 shared days = 10 developer-days · 4 tasks                                   |
| **Order (this folder)**  | T6 > T7 > T5 > T8                                                                               |
| **Order (both folders)** | B1 > B2 > F6 > B3 > F7 > B4 > F5 > X8 (B backend, F frontend, X shared)                         |

**Task list**

| **#** | **Task ID** | **Task**                | **Layer** | **Who**   | **Est. Days** | **Pairs with**     |
| ----- | ----------- | ----------------------- | --------- | --------- | ------------- | ------------------ |
| 30    | P3-T5       | Doctor directory        | Frontend  | React Dev | 2             | Needs P3-T2, P3-T4 |
| 31    | P3-T6       | Admin doctor screens    | Frontend  | React Dev | 3             | Needs P3-T1, P3-T2 |
| 32    | P3-T7       | Doctor schedule screens | Frontend  | React Dev | 3             | Needs P3-T3        |
| 33    | P3-T8       | Phase 3 QA              | Both      | Both      | 2             | Both repositories  |

**Task details**

<div class="joplin-table-wrapper"><table><thead><tr><th><p><strong>Task</strong></p></th><th><p><strong>Steps</strong></p></th><th><p><strong>Done when</strong></p></th></tr></thead><tbody><tr><td><p><strong>P3-T5</strong></p><p><strong>Doctor directory</strong></p><p>Frontend · 2 d</p></td><td><ul><li>Directory page with specialization filter and search</li><li>Cards showing fee, schedule and next available slot</li><li>Reuse in the portal and the reception area</li></ul></td><td><p>Patients and receptionists browse doctors with the next available slot.</p></td></tr><tr><td><p><strong>P3-T6</strong></p><p><strong>Admin doctor screens</strong></p><p>Frontend · 3 d</p></td><td><ul><li>Doctor list, create and edit forms (user and profile)</li><li>Department and specialization screens</li><li>Deactivate with confirmation and error message</li></ul></td><td><p>Admin completes all doctor and master-data actions.</p></td></tr><tr><td><p><strong>P3-T7</strong></p><p><strong>Doctor schedule screens</strong></p><p>Frontend · 3 d</p></td><td><ul><li>Weekly availability editor: days, start, end, slot length</li><li>Leave list with add and remove</li><li>Admin can open the same screen for any doctor</li></ul></td><td><p>A doctor manages own availability; Admin manages any.</p></td></tr><tr><td><p><strong>P3-T8</strong></p><p><strong>Phase 3 QA</strong></p><p>Both · 2 d</p></td><td><ul><li>Test leave, past times and slot boundaries in the API and the UI</li><li>Verify only Admin creates doctors and Receptionist can view them</li><li>Fix issues and update OpenAPI</li></ul></td><td><p>Phase 3 exit criteria pass.</p></td></tr></tbody></table></div>

<div class="joplin-table-wrapper"><table><tbody><tr><th><p><strong>Phase 3 gate — all must be true before Phase 4 starts</strong></p><ul><li>Available slots are correct for schedules, leave days and slot boundaries.</li><li>Slot generator unit tests pass.</li><li>Only Admin can create doctors; receptionist can view them.</li><li>All tasks in this file for the phase meet their "Done when" check and CI is green on this repository.</li><li>The phase is deployed to staging and the documentation and OpenAPI file are up to date.</li></ul></th></tr></tbody></table></div>

**Phase 4 — Billing, Payments and Expenses**

| **Goal**                 | Price list, invoices, payments, refunds with approval, a payment gateway interface and expense tracking — built before appointments because booking creates an invoice. |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Covers**               | FR-BIL-01 to 09 · BR-BIL-01 to 10                                                                                                                                       |
| **Depends on**           | Phase 2                                                                                                                                                                 |
| **Effort here**          | 14 frontend days + 3 shared days = 17 developer-days · 5 tasks                                                                                                          |
| **Order (this folder)**  | T8 > T9 > T10 > T11 > T12                                                                                                                                               |
| **Order (both folders)** | B1 > F8 > B2 > F9 > B3 > B4 > B5 > F10 > B6 > B7 > F11 > X12 (B backend, F frontend, X shared)                                                                          |

**Task list**

| **#** | **Task ID** | **Task**                            | **Layer** | **Who**   | **Est. Days** | **Pairs with**            |
| ----- | ----------- | ----------------------------------- | --------- | --------- | ------------- | ------------------------- |
| 41    | P4-T8       | Price list UI                       | Frontend  | React Dev | 1             | Needs P4-T1               |
| 42    | P4-T9       | Invoice UI                          | Frontend  | React Dev | 4             | Needs P4-T2               |
| 43    | P4-T10      | Payments and refunds UI             | Frontend  | React Dev | 5             | Needs P4-T3, P4-T4, P4-T5 |
| 44    | P4-T11      | Expense UI and Accountant dashboard | Frontend  | React Dev | 4             | Needs P4-T2, P4-T3, P4-T6 |
| 45    | P4-T12      | Phase 4 financial QA                | Both      | Both      | 3             | Both repositories         |

**Task details**

<div class="joplin-table-wrapper"><table><thead><tr><th><p><strong>Task</strong></p></th><th><p><strong>Steps</strong></p></th><th><p><strong>Done when</strong></p></th></tr></thead><tbody><tr><td><p><strong>P4-T8</strong></p><p><strong>Price list UI</strong></p><p>Frontend · 1 d</p></td><td><ul><li>Price list table with search, create and edit dialog</li><li>Show category and status</li></ul></td><td><p>Admin and Accountant manage the price list in the browser.</p></td></tr><tr><td><p><strong>P4-T9</strong></p><p><strong>Invoice UI</strong></p><p>Frontend · 4 d</p></td><td><ul><li>Invoice list with filters: status, patient, date</li><li>Create and edit form with item rows, tax, discount and live totals</li><li>Detail page with status, items, payments and actions: issue, cancel, PDF</li></ul></td><td><p>Invoices are created, issued and cancelled from the UI; locked invoices are read-only.</p></td></tr><tr><td><p><strong>P4-T10</strong></p><p><strong>Payments and refunds UI</strong></p><p>Frontend · 5 d</p></td><td><ul><li>Payment dialog with method and amount; send an Idempotency-Key</li><li>Receipt view and download</li><li>Refund request dialog and Admin approval screen</li><li>Online payment initiation and return page</li></ul></td><td><p>Payments and refunds work end to end including approval.</p></td></tr><tr><td><p><strong>P4-T11</strong></p><p><strong>Expense UI and Accountant dashboard</strong></p><p>Frontend · 4 d</p></td><td><ul><li>Expense list, create form with attachment, void dialog</li><li>Dashboard: total revenue, today's collections, pending bills, expenses</li><li>Link dashboard cards to filtered lists</li></ul></td><td><p>Dashboard figures match the underlying records.</p></td></tr><tr><td><p><strong>P4-T12</strong></p><p><strong>Phase 4 financial QA</strong></p><p>Both · 3 d</p></td><td><ul><li>Run T-06, T-07, T-08 and T-13</li><li>Reconcile a sample: invoice totals, payments, refunds and the dashboard</li><li>Fix issues and update OpenAPI</li></ul></td><td><p>Phase 4 exit criteria pass.</p></td></tr></tbody></table></div>

<div class="joplin-table-wrapper"><table><tbody><tr><th><p><strong>Phase 4 gate — all must be true before Phase 5 starts</strong></p><ul><li>Issued invoice cannot be edited (T-06); overpayment and duplicate payment are blocked (T-07).</li><li>Webhook with bad signature is rejected and a valid one is applied once (T-08).</li><li>Large refund waits for Admin and requester cannot approve (T-13).</li><li>Accountant dashboard numbers match the data.</li><li>All tasks in this file for the phase meet their "Done when" check and CI is green on this repository.</li><li>The phase is deployed to staging and the documentation and OpenAPI file are up to date.</li></ul></th></tr></tbody></table></div>

**Phase 5 — Appointments**

| **Goal**                 | Slot-safe booking with fee payment, cancellation and refunds, check-in with token numbers, for patients and receptionists. |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------- |
| **Covers**               | FR-APT-01 to 10 · BR-APT-01 to 10                                                                                          |
| **Depends on**           | Phase 3 and Phase 4                                                                                                        |
| **Effort here**          | 14 frontend days + 4 shared days = 18 developer-days · 5 tasks                                                             |
| **Order (this folder)**  | T6 > T7 > T8 > T9 > T10                                                                                                    |
| **Order (both folders)** | B1 > B4 > B2 > B3 > B5 > F6 > F7 > F8 > F9 > X10 (B backend, F frontend, X shared)                                         |

**Task list**

| **#** | **Task ID** | **Task**                       | **Layer** | **Who**   | **Est. Days** | **Pairs with**     |
| ----- | ----------- | ------------------------------ | --------- | --------- | ------------- | ------------------ |
| 51    | P5-T6       | Patient booking UI             | Frontend  | React Dev | 5             | Needs P5-T1, P5-T5 |
| 52    | P5-T7       | Reception booking UI           | Frontend  | React Dev | 3             | Needs P5-T1, P5-T5 |
| 53    | P5-T8       | Appointment list and change UI | Frontend  | React Dev | 3             | Needs P5-T2, P5-T5 |
| 54    | P5-T9       | Queue and doctor list UI       | Frontend  | React Dev | 3             | Needs P5-T3, P5-T5 |
| 55    | P5-T10      | Phase 5 QA                     | Both      | Both      | 4             | Both repositories  |

**Task details**

<div class="joplin-table-wrapper"><table><thead><tr><th><p><strong>Task</strong></p></th><th><p><strong>Steps</strong></p></th><th><p><strong>Done when</strong></p></th></tr></thead><tbody><tr><td><p><strong>P5-T6</strong></p><p><strong>Patient booking UI</strong></p><p>Frontend · 5 d</p></td><td><ul><li>Step flow: choose doctor, date, free slot, reason</li><li>Review and pay online; handle pending, success and failure</li><li>Handle 409 SLOT_TAKEN by refreshing the slots</li><li>Show the hold countdown</li></ul></td><td><p>A patient books and pays in the browser.</p></td></tr><tr><td><p><strong>P5-T7</strong></p><p><strong>Reception booking UI</strong></p><p>Frontend · 3 d</p></td><td><ul><li>Select patient (search), doctor, slot, reason</li><li>Take payment: cash (records a payment row) or online</li><li>Walk-in shortcut for same-day booking</li></ul></td><td><p>A receptionist books a walk-in with cash end to end.</p></td></tr><tr><td><p><strong>P5-T8</strong></p><p><strong>Appointment list and change UI</strong></p><p>Frontend · 3 d</p></td><td><ul><li>Lists for patient, reception and Admin with filters</li><li>Cancel dialog with refund preview and reason</li><li>Reschedule dialog using the slot picker</li></ul></td><td><p>Cancel and reschedule work with the correct refund shown.</p></td></tr><tr><td><p><strong>P5-T9</strong></p><p><strong>Queue and doctor list UI</strong></p><p>Frontend · 3 d</p></td><td><ul><li>Reception queue: today's appointments, check-in button, token display</li><li>Doctor list: today, upcoming, history, patient and payment status</li></ul></td><td><p>Reception checks patients in; the doctor sees their own list.</p></td></tr><tr><td><p><strong>P5-T10</strong></p><p><strong>Phase 5 QA</strong></p><p>Both · 4 d</p></td><td><ul><li>Run T-01, T-02 and T-03</li><li>Browser journeys: patient books and pays; walk-in with cash</li><li>Fix issues and update OpenAPI</li></ul></td><td><p>Phase 5 exit criteria pass.</p></td></tr></tbody></table></div>

<div class="joplin-table-wrapper"><table><tbody><tr><th><p><strong>Phase 5 gate — all must be true before Phase 6 starts</strong></p><ul><li>Two users booking the same slot: one succeeds, one gets 409 (T-01).</li><li>Unpaid holds expire and free the slot (T-02); refunds follow the tiers (T-03).</li><li>End-to-end journeys 1 (patient books) and 2 (walk-in) pass in a browser.</li><li>All tasks in this file for the phase meet their "Done when" check and CI is green on this repository.</li><li>The phase is deployed to staging and the documentation and OpenAPI file are up to date.</li></ul></th></tr></tbody></table></div>

**Phase 6 — Consultations, Prescriptions and Medical Records**

| **Goal**                 | The doctor workspace: vitals, diagnoses, prescriptions and the patient record, with strict privacy rules. |
| ------------------------ | --------------------------------------------------------------------------------------------------------- |
| **Covers**               | FR-CON-01 to 09 · BR-CON-01 to 07 · AR-02, AR-03                                                          |
| **Depends on**           | Phase 5                                                                                                   |
| **Effort here**          | 14 frontend days + 4 shared days = 18 developer-days · 5 tasks                                            |
| **Order (this folder)**  | T7 > T6 > T8 > T9 > T10                                                                                   |
| **Order (both folders)** | B1 > B4 > B3 > B2 > B5 > F7 > F6 > F8 > F9 > X10 (B backend, F frontend, X shared)                        |

**Task list**

| **#** | **Task ID** | **Task**                       | **Layer** | **Who**   | **Est. Days** | **Pairs with**            |
| ----- | ----------- | ------------------------------ | --------- | --------- | ------------- | ------------------------- |
| 61    | P6-T6       | Doctor consultation workspace  | Frontend  | React Dev | 6             | Needs P6-T1, P6-T2, P6-T3 |
| 62    | P6-T7       | Patient header and record UI   | Frontend  | React Dev | 3             | Needs P6-T3, P6-T4        |
| 63    | P6-T8       | Prescription UI and print view | Frontend  | React Dev | 3             | Needs P6-T2               |
| 64    | P6-T9       | Patient portal timeline        | Frontend  | React Dev | 2             | Needs P6-T5               |
| 65    | P6-T10      | Phase 6 QA                     | Both      | Both      | 4             | Both repositories         |

**Task details**

<div class="joplin-table-wrapper"><table><thead><tr><th><p><strong>Task</strong></p></th><th><p><strong>Steps</strong></p></th><th><p><strong>Done when</strong></p></th></tr></thead><tbody><tr><td><p><strong>P6-T6</strong></p><p><strong>Doctor consultation workspace</strong></p><p>Frontend · 6 d</p></td><td><ul><li>Open from the appointment with patient header and allergy banner</li><li>Forms: vitals, symptoms, diagnoses (search), plan, follow-up; draft autosave</li><li>Prescription builder with medicine search and allergy warning</li><li>Complete with confirmation; addendum after completion</li></ul></td><td><p>A doctor completes a consultation from start to finish in the browser.</p></td></tr><tr><td><p><strong>P6-T7</strong></p><p><strong>Patient header and record UI</strong></p><p>Frontend · 3 d</p></td><td><ul><li>Reusable patient header with allergies</li><li>Medical record screen with entries and attachments</li><li>Break-glass reason dialog</li></ul></td><td><p>Records are viewable and addable, with the reason dialog where required.</p></td></tr><tr><td><p><strong>P6-T8</strong></p><p><strong>Prescription UI and print view</strong></p><p>Frontend · 3 d</p></td><td><ul><li>Doctor prescription list and detail</li><li>Print-friendly view and PDF download</li><li>Cancel with reason</li></ul></td><td><p>Prescriptions print correctly.</p></td></tr><tr><td><p><strong>P6-T9</strong></p><p><strong>Patient portal timeline</strong></p><p>Frontend · 2 d</p></td><td><ul><li>My prescriptions page</li><li>My medical record timeline: date, doctor, diagnosis</li></ul></td><td><p>A patient sees only their own completed records.</p></td></tr><tr><td><p><strong>P6-T10</strong></p><p><strong>Phase 6 QA</strong></p><p>Both · 4 d</p></td><td><ul><li>Run T-04, T-05 and T-09</li><li>Browser journey 3: check-in to prescription</li><li>Fix issues and update OpenAPI</li></ul></td><td><p>Phase 6 exit criteria pass.</p></td></tr></tbody></table></div>

<div class="joplin-table-wrapper"><table><tbody><tr><th><p><strong>Phase 6 gate — all must be true before Phase 7 starts</strong></p><ul><li>Doctor cannot open a patient without a care relationship unless break-glass reason is given, and it is logged (T-05).</li><li>Completed consultation cannot be edited, only addenda (T-09).</li><li>End-to-end journey 3 (consultation to prescription) passes.</li><li>All tasks in this file for the phase meet their "Done when" check and CI is green on this repository.</li><li>The phase is deployed to staging and the documentation and OpenAPI file are up to date.</li></ul></th></tr></tbody></table></div>

**Phase 7 — Admissions, Wards and Beds**

| **Goal**                 | Admit, transfer and discharge patients with correct bed occupancy and automatic bed charges. |
| ------------------------ | -------------------------------------------------------------------------------------------- |
| **Covers**               | FR-ADM-01 to 07 · BR-ADM-01 to 06                                                            |
| **Depends on**           | Phase 4 (can run in parallel with Phase 6)                                                   |
| **Effort here**          | 8 frontend days + 3 shared days = 11 developer-days · 4 tasks                                |
| **Order (this folder)**  | T4 > T5 > T6 > T7                                                                            |
| **Order (both folders)** | B1 > F4 > B2 > F5 > B3 > F6 > X7 (B backend, F frontend, X shared)                           |

**Task list**

| **#** | **Task ID** | **Task**                          | **Layer** | **Who**   | **Est. Days** | **Pairs with**     |
| ----- | ----------- | --------------------------------- | --------- | --------- | ------------- | ------------------ |
| 69    | P7-T4       | Ward and bed administration UI    | Frontend  | React Dev | 2             | Needs P7-T1        |
| 70    | P7-T5       | Bed board and admission UI        | Frontend  | React Dev | 3             | Needs P7-T1, P7-T2 |
| 71    | P7-T6       | Admission detail and discharge UI | Frontend  | React Dev | 3             | Needs P7-T2, P7-T3 |
| 72    | P7-T7       | Phase 7 QA                        | Both      | Both      | 3             | Both repositories  |

**Task details**

<div class="joplin-table-wrapper"><table><thead><tr><th><p><strong>Task</strong></p></th><th><p><strong>Steps</strong></p></th><th><p><strong>Done when</strong></p></th></tr></thead><tbody><tr><td><p><strong>P7-T4</strong></p><p><strong>Ward and bed administration UI</strong></p><p>Frontend · 2 d</p></td><td><ul><li>Ward and bed management screens</li><li>Bed status change, for example maintenance</li></ul></td><td><p>Admin manages wards and beds.</p></td></tr><tr><td><p><strong>P7-T5</strong></p><p><strong>Bed board and admission UI</strong></p><p>Frontend · 3 d</p></td><td><ul><li>Bed board by ward with status shown in colour and text</li><li>Admit form: patient, doctor, ward, bed, diagnosis</li><li>Handle 409 errors</li></ul></td><td><p>A receptionist admits a patient from the board.</p></td></tr><tr><td><p><strong>P7-T6</strong></p><p><strong>Admission detail and discharge UI</strong></p><p>Frontend · 3 d</p></td><td><ul><li>Admission detail with timeline and invoice link</li><li>Transfer dialog</li><li>Discharge flow with summary form and balance warning</li></ul></td><td><p>The full admit, transfer and discharge cycle works in the browser.</p></td></tr><tr><td><p><strong>P7-T7</strong></p><p><strong>Phase 7 QA</strong></p><p>Both · 3 d</p></td><td><ul><li>Run T-10 and T-11</li><li>Browser journey 5</li><li>Fix issues and update OpenAPI</li></ul></td><td><p>Phase 7 exit criteria pass.</p></td></tr></tbody></table></div>

<div class="joplin-table-wrapper"><table><tbody><tr><th><p><strong>Phase 7 gate — all must be true before Phase 8 starts</strong></p><ul><li>One bed cannot hold two patients and one patient cannot be admitted twice (T-10).</li><li>Discharge adds correct bed charges and frees the bed (T-11).</li><li>End-to-end journey 5 passes.</li><li>All tasks in this file for the phase meet their "Done when" check and CI is green on this repository.</li><li>The phase is deployed to staging and the documentation and OpenAPI file are up to date.</li></ul></th></tr></tbody></table></div>

**Phase 8 — Notifications**

| **Goal**                 | Reliable email (and optional SMS) plus in-app notifications driven by domain events. |
| ------------------------ | ------------------------------------------------------------------------------------ |
| **Covers**               | FR-NOT-01, FR-NOT-02 · Section 17                                                    |
| **Depends on**           | Phase 5                                                                              |
| **Effort here**          | 3 frontend days + 2 shared days = 5 developer-days · 2 tasks                         |
| **Order (this folder)**  | T4 > T5                                                                              |
| **Order (both folders)** | B1 > B2 > B3 > F4 > X5 (B backend, F frontend, X shared)                             |

**Task list**

| **#** | **Task ID** | **Task**        | **Layer** | **Who**   | **Est. Days** | **Pairs with**    |
| ----- | ----------- | --------------- | --------- | --------- | ------------- | ----------------- |
| 76    | P8-T4       | Notification UI | Frontend  | React Dev | 3             | Needs P8-T3       |
| 77    | P8-T5       | Phase 8 QA      | Both      | Both      | 2             | Both repositories |

**Task details**

<div class="joplin-table-wrapper"><table><thead><tr><th><p><strong>Task</strong></p></th><th><p><strong>Steps</strong></p></th><th><p><strong>Done when</strong></p></th></tr></thead><tbody><tr><td><p><strong>P8-T4</strong></p><p><strong>Notification UI</strong></p><p>Frontend · 3 d</p></td><td><ul><li>Bell with unread badge in the top bar</li><li>Notification list page with mark as read</li></ul></td><td><p>The bell updates and read state persists.</p></td></tr><tr><td><p><strong>P8-T5</strong></p><p><strong>Phase 8 QA</strong></p><p>Both · 2 d</p></td><td><ul><li>Check retries and failed-job display</li><li>Confirm no diagnosis or medicine appears in message bodies</li><li>Fix issues</li></ul></td><td><p>Phase 8 exit criteria pass.</p></td></tr></tbody></table></div>

<div class="joplin-table-wrapper"><table><tbody><tr><th><p><strong>Phase 8 gate — all must be true before Phase 9 starts</strong></p><ul><li>Every event in Section 17 fires exactly once after commit.</li><li>Failed sends are retried 3 times and visible to Admin.</li><li>No diagnosis or medicine names appear in emails.</li><li>All tasks in this file for the phase meet their "Done when" check and CI is green on this repository.</li><li>The phase is deployed to staging and the documentation and OpenAPI file are up to date.</li></ul></th></tr></tbody></table></div>

**Phase 9 — Reports and Dashboards**

| **Goal**                 | Role dashboards and the operational, clinical and financial reports with CSV export. |
| ------------------------ | ------------------------------------------------------------------------------------ |
| **Covers**               | FR-REP-01 · Section 21                                                               |
| **Depends on**           | Phases 4 to 7                                                                        |
| **Effort here**          | 9 frontend days + 2 shared days = 11 developer-days · 3 tasks                        |
| **Order (this folder)**  | T4 > T5 > T6                                                                         |
| **Order (both folders)** | B1 > F4 > B2 > B3 > F5 > X6 (B backend, F frontend, X shared)                        |

**Task list**

| **#** | **Task ID** | **Task**           | **Layer** | **Who**   | **Est. Days** | **Pairs with**     |
| ----- | ----------- | ------------------ | --------- | --------- | ------------- | ------------------ |
| 81    | P9-T4       | Dashboard frontend | Frontend  | React Dev | 5             | Needs P9-T1        |
| 82    | P9-T5       | Reports frontend   | Frontend  | React Dev | 4             | Needs P9-T2, P9-T3 |
| 83    | P9-T6       | Phase 9 QA         | Both      | Both      | 2             | Both repositories  |

**Task details**

<div class="joplin-table-wrapper"><table><thead><tr><th><p><strong>Task</strong></p></th><th><p><strong>Steps</strong></p></th><th><p><strong>Done when</strong></p></th></tr></thead><tbody><tr><td><p><strong>P9-T4</strong></p><p><strong>Dashboard frontend</strong></p><p>Frontend · 5 d</p></td><td><ul><li>Dashboards for the five roles with cards and charts</li><li>Loading, empty and error states</li></ul></td><td><p>Dashboards render correct data for each role.</p></td></tr><tr><td><p><strong>P9-T5</strong></p><p><strong>Reports frontend</strong></p><p>Frontend · 4 d</p></td><td><ul><li>Report pages with filters and tables</li><li>Export buttons and status</li></ul></td><td><p>Users run and export only the reports they are allowed.</p></td></tr><tr><td><p><strong>P9-T6</strong></p><p><strong>Phase 9 QA</strong></p><p>Both · 2 d</p></td><td><ul><li>Reconcile figures with source records</li><li>Performance check with realistic data volume</li><li>Fix issues</li></ul></td><td><p>Phase 9 exit criteria pass.</p></td></tr></tbody></table></div>

<div class="joplin-table-wrapper"><table><tbody><tr><th><p><strong>Phase 9 gate — all must be true before Phase 10 starts</strong></p><ul><li>Report totals reconcile with invoices, payments and appointments.</li><li>Heavy reports meet the performance target with realistic data.</li><li>Each role sees only the reports its permissions allow.</li><li>All tasks in this file for the phase meet their "Done when" check and CI is green on this repository.</li><li>The phase is deployed to staging and the documentation and OpenAPI file are up to date.</li></ul></th></tr></tbody></table></div>

**Phase 10 — Lab Module (Optional)**

| **Goal**                 | Doctors order lab tests, results are recorded, and tests flow into billing. |
| ------------------------ | --------------------------------------------------------------------------- |
| **Covers**               | FR-CON-10 · lab tables in Section 12                                        |
| **Depends on**           | Phases 4 and 6                                                              |
| **Effort here**          | 4 frontend days + 2 shared days = 6 developer-days · 2 tasks                |
| **Order (this folder)**  | T2 > T3                                                                     |
| **Order (both folders)** | B1 > F2 > X3 (B backend, F frontend, X shared)                              |

**Task list**

| **#** | **Task ID** | **Task**    | **Layer** | **Who**   | **Est. Days** | **Pairs with**    |
| ----- | ----------- | ----------- | --------- | --------- | ------------- | ----------------- |
| 85    | P10-T2      | Lab screens | Frontend  | React Dev | 4             | Needs P10-T1      |
| 86    | P10-T3      | Phase 10 QA | Both      | Both      | 2             | Both repositories |

**Task details**

<div class="joplin-table-wrapper"><table><thead><tr><th><p><strong>Task</strong></p></th><th><p><strong>Steps</strong></p></th><th><p><strong>Done when</strong></p></th></tr></thead><tbody><tr><td><p><strong>P10-T2</strong></p><p><strong>Lab screens</strong></p><p>Frontend · 4 d</p></td><td><ul><li>Order screen inside the consultation workspace</li><li>Result entry and result view; patient view of published results</li></ul></td><td><p>A doctor orders and views results in the browser.</p></td></tr><tr><td><p><strong>P10-T3</strong></p><p><strong>Phase 10 QA</strong></p><p>Both · 2 d</p></td><td><ul><li>Test permissions and the invoice link</li><li>Fix issues</li></ul></td><td><p>Phase 10 exit criteria pass.</p></td></tr></tbody></table></div>

<div class="joplin-table-wrapper"><table><tbody><tr><th><p><strong>Phase 10 gate — all must be true before Phase 11 starts</strong></p><ul><li>Lab orders appear on invoices.</li><li>Only permitted roles can order or enter results.</li><li>Patients see only their own published results.</li><li>All tasks in this file for the phase meet their "Done when" check and CI is green on this repository.</li><li>The phase is deployed to staging and the documentation and OpenAPI file are up to date.</li></ul></th></tr></tbody></table></div>

**Phase 11 — Hardening, UAT and Release**

| **Goal**                 | Security, performance, backups, user acceptance testing and the production launch. |
| ------------------------ | ---------------------------------------------------------------------------------- |
| **Covers**               | Sections 16, 22, 24                                                                |
| **Depends on**           | All earlier phases                                                                 |
| **Effort here**          | 3 frontend days + 9 shared days = 12 developer-days · 4 tasks                      |
| **Order (this folder)**  | T4 > T5 > T6 > T7                                                                  |
| **Order (both folders)** | B1 > B2 > B3 > F4 > X5 > X6 > X7 (B backend, F frontend, X shared)                 |

**Task list**

| **#** | **Task ID** | **Task**                                 | **Layer** | **Who**   | **Est. Days** | **Pairs with**    |
| ----- | ----------- | ---------------------------------------- | --------- | --------- | ------------- | ----------------- |
| 90    | P11-T4      | Frontend accessibility and release build | Frontend  | React Dev | 3             | Frontend only     |
| 91    | P11-T5      | Load test                                | Both      | Both      | 2             | Both repositories |
| 92    | P11-T6      | User acceptance testing                  | Both      | Both      | 5             | Both repositories |
| 93    | P11-T7      | Release rehearsal and launch             | Both      | Both      | 2             | Both repositories |

**Task details**

<div class="joplin-table-wrapper"><table><thead><tr><th><p><strong>Task</strong></p></th><th><p><strong>Steps</strong></p></th><th><p><strong>Done when</strong></p></th></tr></thead><tbody><tr><td><p><strong>P11-T4</strong></p><p><strong>Frontend accessibility and release build</strong></p><p>Frontend · 3 d</p></td><td><ul><li>Keyboard, labels, contrast and focus checks</li><li>Cross-browser test on current Chrome, Edge, Firefox and Safari</li><li>Production build, caching headers, CDN if used</li></ul></td><td><p>Accessibility and browser issues are fixed; the production build is verified.</p></td></tr><tr><td><p><strong>P11-T5</strong></p><p><strong>Load test</strong></p><p>Both · 2 d</p></td><td><ul><li>k6 scripts for login, patient search, booking and a report</li><li>Run with realistic data at 50 concurrent users</li><li>Fix bottlenecks</li></ul></td><td><p>Targets from the non-functional requirements are met.</p></td></tr><tr><td><p><strong>P11-T6</strong></p><p><strong>User acceptance testing</strong></p><p>Both · 5 d</p></td><td><ul><li>Write UAT scripts per role</li><li>Run with real staff and a few patients on staging</li><li>Log, prioritise and fix defects; retest</li></ul></td><td><p>UAT is signed off by the owner.</p></td></tr><tr><td><p><strong>P11-T7</strong></p><p><strong>Release rehearsal and launch</strong></p><p>Both · 2 d</p></td><td><ul><li>Rehearse the release routine on staging, including rollback</li><li>Back up, deploy to production and run smoke tests</li><li>Watch errors for 30 minutes and hold a retrospective</li></ul></td><td><p>Production is live and stable.</p></td></tr></tbody></table></div>

<div class="joplin-table-wrapper"><table><tbody><tr><th><p><strong>Phase 11 gate — all must be true before launch</strong></p><ul><li>UAT is signed off and all critical tests T-01 to T-14 pass.</li><li>Security checklist is fully ticked and a backup restore has been tested.</li><li>Runbook exists and the release routine has been rehearsed on staging.</li><li>All tasks in this file for the phase meet their "Done when" check and CI is green on this repository.</li><li>The phase is deployed to staging and the documentation and OpenAPI file are up to date.</li></ul></th></tr></tbody></table></div>

SECTION 3

**Journeys, Notes and Checklists**

**3\. Journeys, Notes and Checklists**

**3.1 End-to-End Journeys by Phase**

Write these six Playwright journeys as the phases that make them possible are finished. Each runs against staging or a seeded local stack with the real API.

| **Journey** | **Scenario**                                                                                | **Phase** | **Task** |
| ----------- | ------------------------------------------------------------------------------------------- | --------- | -------- |
| **J-1**     | Patient registers, logs in, books a slot and pays online                                    | P5        | P5-T10   |
| **J-2**     | Receptionist registers a walk-in patient, books, takes cash and checks in                   | P5        | P5-T10   |
| **J-3**     | Doctor runs the consultation, writes a prescription and completes it                        | P6        | P6-T10   |
| **J-4**     | Receptionist creates a bill; Accountant records a payment and a refund                      | P4        | P4-T12   |
| **J-5**     | Receptionist admits a patient; Doctor writes the discharge summary; Receptionist discharges | P7        | P7-T7    |
| **J-6**     | Admin creates a user and a doctor, changes a role and finds the actions in the audit log    | P3        | P3-T8    |

**3.2 Component and Guard Tests**

| **When**       | **What to test**                                                                                                                 |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| **Phase 1**    | ProtectedRoute and PermissionRoute guards for every role; login form validation and server errors; 401 redirect and 403 page     |
| **Every form** | Zod validation messages, server field errors under inputs, disabled submit while saving, confirm dialogs for destructive actions |
| **Every list** | Loading, empty, error and no-permission states; filters and pagination kept in the URL                                           |
| **Phase 4**    | Money formatting, invoice totals shown from the API, refund approval screens hidden from the requester                           |
| **Phase 5**    | Slot picker handles 409 SLOT_TAKEN by refreshing; hold countdown; refund preview matches the API                                 |
| **Phase 6**    | Allergy banner shown on every clinical screen; break-glass dialog requires a reason                                              |

**3.3 Questions to Settle Before Dependent Tasks**

| **ID**    | **Question**                                                                          | **Needed before** | **Default assumed**             |
| --------- | ------------------------------------------------------------------------------------- | ----------------- | ------------------------------- |
| **OQ-04** | May patients self-register, or only through the receptionist?                         | P1-T8             | Both, with verification         |
| **OQ-03** | Currency, tax rate and date format to display                                         | P4-T9             | From Settings                   |
| **OQ-02** | Which online payment gateway (redirect or embedded checkout)?                         | P4-T10            | Redirect with a return page     |
| **OQ-11** | Confirm cancellation refund percentages and cut-off hours shown in the refund preview | P5-T8             | 100% / 50% / 0% at 24 h and 2 h |
| **OQ-05** | May a doctor see a patient treated by another doctor (break-glass dialog)?            | P6-T7             | No, except with a reason        |
| **OQ-10** | Must bills be cleared before discharge (warning wording)?                             | P7-T6             | Yes; Admin can override         |

**3.4 Implementation Notes**

- Stack: React 18, TypeScript (strict), Vite, React Router, TanStack Query, React Hook Form + Zod, Tailwind CSS, Axios. Confirm versions against what you install.
- Never put secrets in the frontend; only VITE_API_BASE_URL and VITE_APP_NAME are configured.
- Branching: short-lived feature branch per task, pull request to main, CI (lint, type check, tests, build) must pass before merge. Tag a release at the end of each phase.
- Serve the app on a subdomain of the same parent domain as the API so cookie login works; confirm it on staging in Phase 1.

**3.5 Per-Task Checklist**

<div class="joplin-table-wrapper"><table><tbody><tr><th><p><strong>Before you mark any task done</strong></p><ul><li>The "Done when" check passes in the browser.</li><li>The screen works as every role that can reach it, and forbidden roles see the 403 page.</li><li>Loading, empty, error and no-permission states exist.</li><li>Forms validate and show server field errors; money and dates use the shared formatters.</li><li>Lint, type check, tests and build are green; the change is merged.</li></ul></th></tr></tbody></table></div>