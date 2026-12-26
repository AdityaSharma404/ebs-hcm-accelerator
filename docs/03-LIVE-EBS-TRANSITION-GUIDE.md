# Live EBS Transition Guide

## Status: future work only

The current website has no backend, Oracle driver, database credentials, login flow, or live EBS connection. Every result comes from local sample data or browser-side text generation. This guide describes a future design for an approved, read-only integration; it does not claim that the design has been built.

## Plain-language terms

- A **backend** is a service that runs on a trusted server, away from the user's browser.
- An **API endpoint** is a named web address the frontend can call to request one kind of data.
- A **database driver** is a library that lets a program talk to a database; `python-oracledb` is Oracle's driver for Python.
- A **replica** or **standby** is a separate database copy used for reporting. It can lag behind the primary database.
- **Retention** is how long the organization keeps information before deleting it.

## Proposed system shape

```text
User's browser
    |
    | HTTPS, authenticated app session
    v
Next.js website  --->  Python FastAPI service
                              |
                              | approved read-only queries
                              v
                    EBS reporting replica / standby
```

The browser should call the application service, not Oracle directly. The service should own database credentials, check each request, run only approved reads, and return only the small amount of data needed by the page.

### Suggested delivery stages

1. **Agree on access and data.** EBS application owners, database administrators, security, payroll, and privacy stakeholders approve the use case, fields, responsibilities, environment, and retention period.
2. **Build a narrow read-only service.** Use Python FastAPI with Oracle's `python-oracledb` driver. Start with one diagnostic endpoint, a fixed response shape, and a DBA-approved query.
3. **Connect to a reporting copy.** Point the service to an approved read-only reporting replica or Active Data Guard standby service, not the live primary database.
4. **Add one module at a time.** Replace one local fixture at a time, keep the static demo mode available, and compare results with an approved EBS screen or report before relying on them.
5. **Test, monitor, and approve.** Verify access controls, query load, stale-data behavior, data redaction, support ownership, and rollback before production use.

## Oracle and replica safety

**Active Data Guard** is an Oracle option that can keep a standby database open for read-only queries while it receives database updates. It needs correct configuration and licensing; a standby is not automatically safe or current just because it exists.

Before connecting:

- Have the DBA provide and verify a dedicated database service that points to the approved standby/replica. Confirm its database role and read-only state through DBA procedures.
- Confirm Active Data Guard is licensed and configured for the intended use, or use another DBA-approved read-only reporting copy.
- Use a dedicated account with only the read privileges required for approved views or tables. Do not use `SYS`, `SYSTEM`, a broad application owner account, or a general-purpose `APPS` credential for the website service.
- Never direct the service to the production primary as a fallback. If the replica is unavailable or too far behind, return an unavailable/stale-data status; do not silently switch to the primary.
- Agree with the DBA on acceptable replica lag, query windows, timeouts, row limits, and monitoring. Display the data's "as of" time if delay could change the support decision.
- Prefer DBA-approved reporting views. If direct EBS tables are approved, document the table and columns needed for each use case and preserve EBS effective-date rules.

Replica lag means that recent updates may not have reached the reporting copy yet. A test or non-production environment is a separate copy used to check changes without affecting live payroll.

### Query rules

- Keep SQL in the backend, not in browser code.
- Use an explicit list of known queries. Do not accept a SQL statement or table name from a browser request.
- Pass user values separately as bind parameters (placeholders filled by the database driver); never join user-entered text into the SQL query.
- Use a read-only database identity and read-only transaction/session safeguards approved by the DBA. Do not grant write privileges as a substitute for a careful query.
- Do not call EBS packages that change data, execute generated User Hook SQL, or send SQL that changes data or database structure from a diagnostic endpoint.
- Set a short query timeout and a maximum row count. Return long results in small pages and include only the selected columns.
- Record a request ID, query name, duration, row count, and status for support. Do not write employee names, account numbers, raw message text, credentials, or full SQL parameter values to logs.

Read-only access reduces risk but does not remove it. A heavy report can still affect the replica, reveal private data, or return incomplete results. DBAs must review every query and its expected load.

## FastAPI service design

These are design examples, not existing routes:

| Example route | Possible use |
| --- | --- |
| `GET /api/v1/pre-payroll/summary` | Return approved, limited KPI counts for a selected payroll run. |
| `GET /api/v1/pre-payroll/messages` | Return paged, redacted payroll message summaries. |
| `GET /api/v1/datetrack/health` | Return reviewed supervisor and assignment-date findings with a data timestamp. |
| `GET /api/v1/health` | Report service readiness without exposing database details or secrets. |

For each route, define the allowed request and response fields, filters, maximum date range, maximum rows, access rules, and a plain error response. Check inputs before querying. Give each screen only the fields it needs. Do not expose an endpoint that accepts arbitrary SQL or returns arbitrary EBS rows.

Use corporate sign-in (such as the organization's approved single sign-on), HTTPS, allow requests only from approved website addresses, and check user roles. A logged-in user should see only data allowed for that user's support role. Keep database credentials and encryption wallets in an approved secret store; never put them in Next.js public variables, source control, browser storage, or error messages. Rotate credentials and audit their use.

## PII: hash or remove data before it leaves the service

The existing **PII Masking: ON** badge is only a display label. A future service must implement and test data handling before sending a response to the browser.

1. **Select only required fields.** Do not fetch a sensitive field just to remove it later if the query can avoid it.
2. **Remove direct identifiers.** Unless a separately approved workflow requires them, strip names, addresses, email addresses, phone numbers, birth dates, tax/national identifiers, bank account and routing details, free-text comments, and raw file or formula contents.
3. **Pseudonymize identifiers when records must be linked.** Use keyed HMAC-SHA-256 with a secret held in a managed vault to replace person, assignment, and request identifiers. Use a key scoped to this service and environment; define key rotation and access. Never use a plain hash of a predictable employee number.
4. **Keep raw values out of logs and errors.** Apply the same removal rules to application logs, traces, analytics, exception reports, exports, and support screenshots.
5. **Test the boundary.** Use synthetic values that look like names, emails, account numbers, and free text; assert that neither API responses nor logs contain them.

A keyed HMAC is **pseudonymization**, not guaranteed anonymity: someone with the key or access to matching records may still link the value to a person. Treat pseudonymized records as sensitive, limit access, and follow the organization's retention and privacy rules.

If user-supplied FastFormula or PL/SQL source is ever sent to the service, treat it as confidential content: restrict the feature, remove comments and embedded identifiers before storage or logging, set a short retention period, and get approval for the exact use. The safest default is not to send or store source code.

## Frontend transition

- Keep the current module components and visual standards, but move data retrieval behind a small typed API client.
- Add explicit loading, empty, stale-data, and service-error states; never show sample counts as a fallback when a live request fails.
- Keep the mock mode visibly distinct and label each data source. Avoid caching payroll data in browser storage.
- Send the user's approved filters and a request ID only. Do not include credentials or unmasked employee identifiers in client telemetry.
- Show the data timestamp and replica delay where the diagnosis depends on effective dates or payroll timing.
- Keep the PII badge only if real masking is implemented and verified. Otherwise rename it to avoid suggesting protection that is not present.

## Release and safety checklist

- [ ] Security, privacy, payroll, EBS application, and DBA owners have approved the use case and fields.
- [ ] The service uses an approved read-only account and the verified replica service.
- [ ] Queries are allowlisted, bind variables are used, result sizes and execution time are bounded, and there are no write-capable calls.
- [ ] Authentication, role checks, HTTPS, secret storage, and access auditing are in place.
- [ ] Responses and all logs are tested for PII removal; pseudonymization keys are managed outside the application.
- [ ] Replica lag, database outage, timeout, and partial-result behavior fail safely and never fall back to the primary.
- [ ] Results are compared with the target EBS instance in a non-production environment and reviewed by functional consultants.
- [ ] Monitoring, incident ownership, retention, backup, and rollback procedures are documented.

Until every item is approved and verified, use the app only with synthetic local fixtures.
