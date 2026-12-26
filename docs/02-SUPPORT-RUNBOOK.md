# Support Runbook

This guide is for a support engineer who needs to run the sample app, update example data, or make a small, safe UI change.

## 1. Run the app locally

### Requirements

- Windows, macOS, or Linux.
- Node.js 20.9 or newer and npm.
- Access to the project folder.

Check the installed versions:

```powershell
node --version
npm --version
```

From the project root, install the locked dependencies and start the development server:

```powershell
npm ci
npm run dev
```

Open <http://localhost:3000>. The terminal prints the actual address if port 3000 is already in use. Stop the server with `Ctrl+C`.

Before handing off a change, run:

```powershell
npm run lint
npm run build
```

The build also checks TypeScript. The current `package.json` has no automated test script.

## 2. Update the sample data

Most visible examples live in `src/data/ebsMockData.ts`. This file is a TypeScript object organized by module and ends with `as const`, which tells TypeScript to treat these sample values as fixed and check that screens use the expected fields.

### Safe update steps

1. Make a small, synthetic example. Never copy a real employee row, account number, login, or database result into this file.
2. Find the module object: `fastFormula`, `userHookGenerator`, `prePayroll`, or `dateTrack`.
3. Keep each row's field names consistent with its neighbors. Preserve each row's `id` when the screen uses it to tell list items apart.
4. If you add a new field or change a field's shape, update the component that reads it and any TypeScript types or helper data it depends on.
5. Keep counts and related examples consistent. For example, a payroll KPI count should agree with the sample summary you intend it to represent.
6. Run `npm run lint` and `npm run build`, then check the affected screen in a browser.

### Module-specific data

- **FastFormula X-Ray:** Add a formula to `fastFormula.samples` with an `id`, `label`, `name`, `formulaType`, `businessLogic`, `formulaCode`, and `plSqlCode`. If it calls an `XX_` function, add the matching name, argument count, signature, package, and sample metadata to `fastFormula.functionRegistry` when appropriate. These values help the local analyzer describe the sample; they do not populate an EBS table.
- **User Hook Generator:** API labels and callback input examples live in `src/data/user-hook-apis.ts`. Bundle text and the limited Grade/Location translation live in `src/lib/user-hook-bundle.ts`. A new API or rule needs deliberate review of its EBS support and generated output; do not add an assumed signature.
- **Pre-Payroll Cockpit:** Edit `prePayroll.kpis`, `messages`, and `errorTranslations` together when a sample message or explanation changes. Keep the message `code` identical in its row and translator entry. Treat `HR_6881_HRPROC_ORA_ERR` as a wrapper unless the sample includes the actual underlying ORA message.
- **DateTrack Auditor:** Add `healthFindings` for the button's example results and `slices` for the timeline table. Health statuses are exactly `Red`, `Amber`, or `Green`; the button displays sample findings rather than calculating a database result.
- **Hook table examples:** `userHookGenerator.hooks` contains static example rows. Do not describe them as current registrations from an EBS instance.

Do not move business rules into fixture text as if they were executable. Keep any calculation in the appropriate `src/lib/` helper or module component and clearly label static examples as such.

## 3. Safely extend a screen with Copilot

The project-level rules are in `.github/copilot-instructions.md`. They require the existing Next.js App Router, TypeScript, Tailwind, and Lucide stack; the dark-navy header and green PII badge; authentic EBS names; local anonymized sample data; and a successful production build after major changes.

`AGENTS.md` contains a generated Next.js reminder: this project uses a particular Next.js version, so read the relevant installed Next.js guide under `node_modules/next/dist/docs/` before making framework-level changes.

Use a scoped request such as:

> Update only `src/components/modules/<module>.tsx` and the matching section in `src/data/ebsMockData.ts`. Reuse the current card and status styles, keep all values synthetic, preserve the local-only behavior, and do not add a database or new dependency. Run lint and build.

Then:

1. Read the existing component and its data before accepting a proposed change.
2. Review the complete diff; reject unrelated edits, real-looking secrets, or claims that the app connects to EBS.
3. Check that user-facing findings say they are samples and do not promise a result the code does not compute.
4. Run lint and build. Open the affected screen and try the relevant button or drawer.
5. Keep API passwords, database connection strings, wallets, and employee data out of prompts, source files, browser text, and logs.

For new pages, follow the current module pattern: keep the screen in its own file under `src/components/modules/`, share the common shell and `StatusBadge`, and add a new sidebar entry only when the product scope calls for another module.

## 4. Troubleshooting

| Symptom | What to check | Safe next step |
| --- | --- | --- |
| `node` or `npm` is not recognized | Node.js is not installed or is missing from this terminal's `PATH`. | Install Node.js 20.9 or newer, open a new terminal, and rerun the version commands. |
| Dependency or module-not-found errors after checkout | Dependencies may not be installed, or the lock file may be out of sync. | Run `npm ci` from the project root. Do not hand-edit `node_modules`. |
| Port 3000 is busy | Another app may be using it. | Use the address printed by `npm run dev`, or stop only the known process using that port. |
| TypeScript/build error after editing data | A field name, status value, or fixture shape may not match the component's type. | Compare the changed object with a neighboring sample and update the matching consumer. Run `npm run build` again. |
| A screen still shows the old sample | The development server or browser may be showing stale content. | Save the file, wait for the terminal rebuild, then refresh the browser. Restart `npm run dev` if it reports a failure. |
| Tailwind styles appear missing | The source file may be outside the configured source tree or the class may be misspelled. | Keep app code under `src/`, inspect existing class patterns, and check the build output. |
| A copied value or generated result disappears after refresh | Interactive module state is held in browser memory only. | Re-enter or regenerate it. Persistence is not implemented. |
| Build fails in a previously working checkout | The build cache may be stale. | Stop the server, verify the project root, then remove only the generated `.next` directory and rerun `npm run build`. |

The generated `.next` directory is disposable build output. Only after confirming the terminal is in the project root and stopping the development server, you can clear that cache with:

```powershell
Remove-Item -LiteralPath .next -Recurse -Force
```

Do not remove the source folders, `package-lock.json`, or user-created files as a troubleshooting shortcut.

## 5. What support cannot do in the current version

- Sign in to an EBS instance or read live employee, formula, payroll, or timecard data.
- Apply genuine PII masking or persist user-entered source.
- Run SQL, install an API hook, compile generated PL/SQL, or run an EBS pre-processor.
- Guarantee that the sample rules, message explanations, counts, or menu paths match a particular EBS patch, responsibility, localization, or organization setup.

Use the separate [Live EBS Transition Guide](03-LIVE-EBS-TRANSITION-GUIDE.md) for a future integration plan.
