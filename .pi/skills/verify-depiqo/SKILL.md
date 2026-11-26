---
name: verify-depiqo
description: Verify Depiqo behavior through the running local applications using browser and database inspection tools.
---

# Verify Depiqo

Follow `principle-prove-it-works` for general verification requirements.

This skill defines the procedure for verifying behavior through Depiqo's running applications. For static checks and automated tests, follow `docs/verification.md`.

## Environment

The developer starts the local development environment before verification.

Expected services:

- Backoffice: `http://app.localhost:3001`
- Storefront: `http://<tenant-slug>.localhost:3002`
- Backend: `http://localhost:3000`

Do not start, restart, or stop developer-owned services unless explicitly asked.

### Verification baseline

Known verification tenant:

- Tenant: `Guarida Rental`
- Tenant ID: `e545d3d3-c6bb-43fb-afa6-cdf734cbdf0a`
- Storefront slug: `guarida-rental`
- Storefront: `http://guarida-rental.localhost:3002`
- Branch: `Madrid Centro - Lavapies`
- Branch ID: `8db6f1d8-eccb-4a3b-bb4a-ffc982f97c24`

Known verification accounts:

- Backoffice: administrator with full permissions.
- Storefront: approved customer.
- Customer ID: `b234ab88-5bc5-4628-b86e-4a8fa86a7f70`

The developer provisions the repository-root `.env.verify.local` (Git-ignored) with the verification credentials. Restrict the file to your user (`chmod 600 .env.verify.local`). The helpers read these dotenv keys:

- `VERIFY_BACKOFFICE_EMAIL` and `VERIFY_BACKOFFICE_PASSWORD`
- `VERIFY_STOREFRONT_EMAIL`, `VERIFY_STOREFRONT_PASSWORD`, and `VERIFY_STOREFRONT_CUSTOMER_ID` (the baseline customer ID above)

Do not read, print, or pass credential values on the command line. If local configuration is missing, ask the developer to provision it.

Use this baseline unless the scenario requires a different tenant, branch, account, or permission state.

Do not rediscover the baseline unless runtime evidence indicates it is no longer valid.

## Doctor

Establish that the required application and verification tools are usable.

For authenticated scenarios, run the appropriate helper:

```bash
bin/verify login backoffice
bin/verify login storefront
```

The helper selects a browser page, reuses the expected account or submits the real login UI once, and confirms readiness at the Backoffice dashboard or Storefront rental page.

Reuse the selected page for subsequent interactions. If another account is signed in, the helper fails without signing it out. Inspect the selected page before rerunning a failed login.

For unauthenticated scenarios, open the required application through `bin/browser` and confirm readiness before interacting with it.

When database inspection is necessary, check connectivity:

```bash
bin/db query "SELECT 1 AS ok"
```

If readiness cannot be established, follow the failure recovery procedure.

## Feature Map

Consult `references/features/README.md` to identify the relevant feature. Read only the corresponding feature file.

Use the Feature Map to understand navigation, direct routes, prerequisites, important actions, and non-obvious behavior.

Follow the documented user path when navigation is part of the behavior under test. Otherwise, prefer a documented direct route.

The Feature Map provides product knowledge, not runtime truth. If it conflicts with the running application, the running application wins.

## Drive

Use `bin/browser` for browser interaction and `bin/verify` for supported application-specific operations.

Do not invoke `chrome-devtools-axi` directly or manage its session environment variables manually.

Exercise the feature through the real UI. Do not bypass the behavior under test by calling internal APIs directly.

For scenarios requiring an account other than the verification baseline, authenticate through the real login UI. Do not expose credentials in commands, URLs, or diagnostic output.

### Control targeting

Prefer stable semantic controls:

- Visible labels and accessible names.
- Roles.
- Routes.
- Stable identifiers exposed by the UI.

Avoid relying on element position or incidental markup.

Snapshot references are transient. After navigation or UI state changes, obtain fresh references when necessary. Do not guess stale references.

### Waiting

Wait for observable application state rather than arbitrary delays.

Establish the feature's prerequisites before waiting for its content. Use the Feature Map and known baseline to avoid waiting for a state that requires an additional user action.

When visible text represents the expected state:

```bash
bin/browser wait "Expected text"
```

Use numeric waits only when no meaningful observable state is available and a short settling delay is necessary.

### Grouped interactions

Use `bin/browser run` to group known, deterministic interaction sequences.

Use `page.wait(...)` inside grouped interactions when necessary.

Group actions when:

- The relevant UI structure is known.
- Intermediate decisions do not require model reasoning.
- Intermediate evidence is not necessary.

After the sequence, observe the expected result.

Use `JSON.stringify(...)` when logging structured results from `bin/browser run` to avoid uninformative `[object Object]` output.

Do not hide exploratory interactions or important intermediate verification states inside grouped commands.

### Focused observation

Inspect the smallest surface that can establish the expected state.

Use:

- Filtered snapshots for controls and nearby UI context.
- `eval` for specific DOM properties or visible state.
- Network inspection for relevant requests and responses.
- `bin/db` for persisted state.
- Screenshots for visual evidence.
- Full snapshots when the UI structure is unknown or focused evidence is insufficient.

For example:

```bash
bin/browser snapshot | grep -E 'Mostrar en tienda|Guardar cambios'
```

Reuse discovered controls and interaction sequences throughout the verification.

Do not repeatedly rediscover known menus, forms, dialogs, or navigation paths.

### Command discovery

When a command or option is unclear, inspect its help:

```bash
bin/browser --help
bin/browser <command> --help
```

Use the installed CLI help as the source of truth for supported commands and options.

### Failure recovery

When a browser command fails:

1. Determine whether the failure concerns the browser session, selected page, application readiness, or the feature itself.
2. Recover once when the cause is understood and recovery is safe.
3. Confirm the resulting state before continuing.

Do not blindly retry mutations or form submissions. A failed browser command does not necessarily mean the application action failed.

If an infrastructure failure persists, stop the affected verification and report the blocker.

Do not rebuild the underlying browser, MCP, Docker, or PostgreSQL infrastructure.

### Additional sessions

Use additional isolated browser sessions only when the scenario requires independent browser or authentication state.

Stop secondary sessions as soon as they are no longer needed.

## Database verification

Use `bin/db` for local database inspection.

```bash
bin/db search <pattern>
bin/db table <table>
bin/db query "<sql>"
```

Use the known baseline identifiers when relevant.

Do not reconstruct Docker or PostgreSQL connection commands.

The database is primarily an observation tool during browser verification. Do not modify persisted state directly merely to make a browser scenario pass.

## Evidence collection

Use the observation method appropriate for the behavior under test.

- UI state: snapshots and DOM inspection.
- Visual appearance: screenshots and viewport inspection.
- HTTP behavior: network inspection.
- Runtime errors: console inspection.
- Persistence: database inspection.

Prefer focused evidence over large unfiltered output.

### Visual verification

Use explicit viewport emulation for responsive verification.

Desktop:

```bash
bin/browser emulate --viewport '1440x900x1'
```

Mobile:

```bash
bin/browser emulate --viewport '390x844x3,mobile,touch'
```

Use standalone commands for viewport changes and screenshots.

Wait for the relevant application content before capturing a screenshot.

```bash
bin/browser screenshot /tmp/<descriptive-name>.png
```

Inspect the captured screenshot. Capturing a screenshot alone does not establish visual correctness.

When returning to desktop, use explicit desktop emulation:

```bash
bin/browser emulate --viewport '1440x900x1'
```

Do not rely on `resize` to override an emulated viewport.

When viewport behavior is uncertain, inspect the actual viewport:

```bash
bin/browser eval 'JSON.stringify({ width: innerWidth, height: innerHeight, dpr: devicePixelRatio, touch: navigator.maxTouchPoints })'
```

Mobile viewport emulation verifies responsive layout and touch behavior. Do not treat it as verification of mobile user-agent behavior.

### Console and network

Useful starting points:

```bash
bin/browser console --type error --limit 50
bin/browser network --type fetch --limit 50
bin/browser network-get <id>
```

Adjust filters and limits according to the behavior being verified.

## Test data

Prefer the known verification baseline and existing suitable data.

When dedicated data is necessary, use an identifiable prefix:

```text
BROWSER-VALIDATION-<unique-suffix>
```

Create and modify verification data through the application itself whenever practical.

Do not create replacement fixtures merely because existing data was not checked first.

## Cleanup

Stop every browser session created by the verification run.

```bash
bin/browser stop
```

Do not use broad process termination commands that could affect other agents or developer-owned processes.

Report any session that could not be stopped cleanly.

Do not perform unauthorized destructive database cleanup.

## Helpers

Use the repository's supported verification interface:

- `bin/verify`: deterministic application-specific operations.
- `bin/browser`: browser interaction and session isolation.
- `bin/db`: local PostgreSQL discovery and inspection.

Use these helpers instead of rebuilding their underlying infrastructure.
