# Oracle EBS HCM Accelerator

A modular, browser-based sample workspace for Oracle E-Business Suite (EBS) R12.2 Human Capital Management (HCM) support tasks. It currently uses anonymized local sample data; it does not connect to an EBS instance.

## Quick start

Requires Node.js 20.9 or later and npm.

```powershell
npm ci
npm run dev
```

Open <http://localhost:3000>. Stop the development server with `Ctrl+C`.

To check the project before sharing changes:

```powershell
npm run lint
npm run build
```

## Host the sample app on GitHub Pages

The repository is configured to publish a static version through the GitHub Actions workflow in `.github/workflows/deploy-pages.yml`. The static build serves the same sample-only app; it does not add a backend or EBS connection.

After the source is pushed to the repository's `main` branch:

1. Open the repository's **Settings → Pages**.
2. Set **Build and deployment → Source** to **GitHub Actions**.
3. Open the **Actions** tab and wait for **Deploy static site to GitHub Pages** to finish successfully.
4. Open the URL shown in the completed deployment. For this project repository, it will normally be `https://adityasharma404.github.io/ebs-hcm-accelerator/`.

The app and its source are public. Use only the bundled synthetic data; never publish employee information, credentials, production formulas, or confidential code. GitHub Pages hosts static files only. A future EBS connection needs a separately hosted, approved backend; see the [Live EBS Transition Guide](docs/03-LIVE-EBS-TRANSITION-GUIDE.md).

## The four modules

- **FastFormula X-Ray** — summarize sample or pasted formula source, map recognized function and value-set references, and flag common PL/SQL payroll risks.
- **User Hook Generator** — create a local PL/SQL package, API hook registration block, and documented pre-processor steps for supported EBS APIs.
- **Pre-Payroll Cockpit** — show sample payroll-risk counts and open plain-English help for selected `PAY_MESSAGE_LINES` codes.
- **DateTrack Auditor** — display sample Red/Amber/Green supervisor and assignment-date findings and timeline examples.

All people, counts, error details, and health-check results are sample data for demonstration. The visible **PII Masking: ON** badge is not a data-redaction feature. Do not paste real employee data, credentials, or confidential code into the sample app.

## Solution and support documentation

1. [Architecture, UI standards, data sources, and module walkthrough](docs/01-ARCHITECTURE-AND-MODULES.md)
2. [Local setup, mock-data updates, troubleshooting, and safe Copilot changes](docs/02-SUPPORT-RUNBOOK.md)
3. [Future read-only FastAPI and Oracle EBS transition roadmap](docs/03-LIVE-EBS-TRANSITION-GUIDE.md)

See the [project Copilot instructions](.github/copilot-instructions.md) for the codebase's standing design and verification rules.
