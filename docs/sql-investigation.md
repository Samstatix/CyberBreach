# SQL incident investigation

Open Cyber Labs → Audit the export trail. Start with the sample query to inspect the events, then filter for denied logins. Work through the eight missions or choose a topic. Results must contain the requested columns in order. Row order does not matter. Duplicate rows and value types do matter.

The offline download contains three tables of fictional evidence. Open it in [DB Browser for SQLite](https://sqlitebrowser.org/) and select Execute SQL, or use the [SQLite CLI](https://sqlite.org/cli.html). Changes in your own copy stay local. Return to the web editor with a SELECT query for verification against fresh records.

## Trust and scope

The Vite worker loads the pinned MIT-licensed sql.js package and its WebAssembly asset locally. Each run gets a new in-memory SQLite database. The grader uses a second fixture to detect hard-coded answers. Feedback and completed mission indexes are client-side practice only. Never use these records for ranked credit, certificates or authorization. Local progress is shared by anyone using the same browser profile and origin.

Only fictional records belong here. Query limits, read-only mode and an eight-second worker timeout are availability safeguards. They do not make this a server-side SQL sandbox. Keep production credentials and account data out of this worker.

## Regression procedure

Use Node 24, run npm ci, npm run build, then set CHROMIUM_PATH to your Chromium or Chrome executable and run npm run test:browser. The smoke test launches a local preview with external requests blocked. It covers navigation, all eight queries, rejection of multiple statements, SQLite download integrity, both SOC shifts, browser persistence and reset at two viewport widths.

For staging, check the direct /labs/sql route after refresh, the JavaScript worker, the WASM response type, the static /last-share.html route, its script and the license file. Verify the hosting policy permits local workers and WebAssembly. Keep the deployment gates in RELEASE_READINESS.md separate from local browser results.

## Offline acceptance checks

Open the exported file in an independent SQLite client. Check that PRAGMA integrity_check returns ok and that the accounts, events and permits tables contain 4, 12 and 3 rows respectively. The alternate grading fixture must stay out of this export. Repeat after a failed query to confirm that a fresh database is generated.
