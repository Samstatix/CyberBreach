# CyberBreach

CyberBreach is a browser-based cybersecurity learning platform. Learners work through Academy lessons, simulated labs, CTF challenges and investigations. Teams can use company workspaces and faction competitions. Instructors can assess practice reports.

**Start here:** [Set up Supabase and Vercel from scratch](docs/FRESH_SETUP.md) · [Check release readiness](docs/RELEASE_READINESS.md) · [Configure Edge Functions](supabase/functions/README.md)

The main branch includes the application and deployment checks. Passing CI does not certify a hosted environment. Public learning works without a backend. Accounts, synchronized progress, support and verified submissions require Supabase. CYRO is off by default.

## Run locally

Use Node.js 24 and npm 10 or later. Run commands from the repository root. Learners using a hosted site need only a browser.

```sh
git clone https://github.com/Samstatix/CyberBreach.git
cd CyberBreach
npm ci
npm run dev
```

Open the URL printed by Vite. Try `/academy` for the four-week Batch B7 investigation and evidence workbench. Use fictional information only. Saved drafts and exported reports can contain private notes.

For account testing, create an untracked `apps/web/.env.local` with the staging project's public values and restart Vite.

```dotenv
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_PUBLISHABLE_KEY
VITE_CYRO_ENABLED=false
```

Never put an administrator key, database password, private answers or model credentials in browser variables. Keep production and staging separate.

## Validate a change

```sh
npm run typecheck
npm test
npm run security:scan
npm run build
```

The Vite build outputs `apps/web/dist`. GitHub Actions also runs browser checks and disposable PostgreSQL tests. The production build requires a protected approval record matching the release commit and target database. Use a preview for staging.

## Where to work

| Location | Purpose |
| --- | --- |
| [Web application](apps/web) | React, TypeScript, Vite and optional embedding adapter |
| [Migrations](supabase/migrations) | Ordered database changes |
| [Public seed](supabase/seed.sql) | Catalog metadata without private answers |
| [Database verification](supabase/verification) | Review scripts before running against a specific environment |
| [Support operations](docs/SUPPORT_OPERATIONS.md) | Staff privileges, tickets and retention |
| [Review roster](docs/REVIEW_ROSTER.md) | Cohort membership and instructor assignment |
| [CyberRange](services/cyberrange/RELEASE_READINESS.md) | Experimental control plane, separate from the hosted app |

## Scoring and safety

Practice handovers are assessed separately from XP. Personal progression and competitive scoring use different rules. Provision fresh private content before enabling scored challenges. Treat previously published answers as compromised. Never run disposable CI fixtures or experimental range SQL against a hosted Supabase project. Only practice in authorized environments.

## Project history and license

CyberBreach is independently developed. [Earlier phase notes and contributor documentation](https://github.com/Samstatix/CyberBreach/blob/5207b5120ca661d6e98d0c3373bffb2759e96372/README.md) are archived in Git. Use the current setup guide for deployment.

No repository-wide open-source license is declared. Public visibility does not grant redistribution rights.
