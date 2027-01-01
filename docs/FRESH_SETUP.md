# Clean Supabase and Vercel setup

This procedure starts a parallel staging environment. Keep the current projects, domains and data intact. A fresh project contains no existing accounts, progress, uploads or private answers. If you need those records, plan and test a separate migration before switching traffic.

## 1. Prepare a clean checkout

Use PowerShell with Git, Node.js 24, npm and Docker Desktop running for the local database rehearsal. Choose a new folder. Run these commands from the repository root after cloning.

```powershell
git clone https://github.com/Samstatix/CyberBreach.git CyberBreach-staging
cd CyberBreach-staging
npm ci
npm run build
if (!(Test-Path supabase/config.toml)) { npx supabase init }
npx supabase start
```

Check the generated config enables the public seed at `./seed.sql`. The CLI applies migrations and seeds on a fresh local start. If any migration fails, stop and record the first error and filename. Do not mark unexecuted migrations as applied. Never run a linked reset. The CI database tests cover selected contracts and do not prove the entire migration history applies to a blank project.

## 2. Create a new staging database

In [Supabase](https://supabase.com/dashboard) create a separate project such as CyberBreach Staging. Save its database password privately. Copy the project reference from project settings, the project URL and the **publishable** key from Connect or API Keys. The app uses the older variable name VITE_SUPABASE_ANON_KEY for a publishable key.

```powershell
npx supabase login
npx supabase projects list
$ref = Read-Host "New staging project reference"
npx supabase link --project-ref $ref
npx supabase migration list
npx supabase db push --dry-run --include-seed
```

Check that the linked project is the new, empty staging project. Inspect the planned migrations and public seed. If the project already has user data or unexpected history, stop. When the plan matches, run:

```powershell
npx supabase db push --include-seed
npx supabase migration list
```

Confirm local and remote versions match. Inspect the intended verification scripts in [supabase/verification](../supabase/verification). Never point scripts under supabase/tests or services/cyberrange at this database.

## 3. Create a Vercel preview

Import Samstatix/CyberBreach into a **new** [Vercel project](https://vercel.com/new). Leave the root at the repository root, not apps/web. Use Node 24. Keep [vercel.json](../vercel.json) in control of the Vite build, install command, output directory and SPA rewrites. Keep main as the production branch. A first production import without approval is expected to fail. Do not disable the check.

In Settings → Environment Variables set these for **Preview only**, then deploy a non-production branch. Limit preview access to trusted branches and testers. Keep your production credentials out of previews.

| Name | Value |
| --- | --- |
| VITE_SUPABASE_URL | New staging project URL |
| VITE_SUPABASE_ANON_KEY | New public publishable key |
| VITE_CYRO_ENABLED | false |
| VITE_SUPPORT_URL, VITE_PRIVACY_URL, VITE_TERMS_URL | Optional in preview. Set individually to real public HTTPS pages without credentials or query strings |

Leave COMMERCIAL_RELEASE unset for previews. For a new branch, after setting the preview variables:

```powershell
git switch -c staging/clean-setup
git push -u origin staging/clean-setup
```

If no preview starts, create a deployment from that branch in Vercel. Use its stable branch URL, not the changing per-commit URL. Redeploy after changing build variables. A protected preview may require testers to sign into Vercel before opening email links.

## 4. Connect authentication and account deletion

In Supabase Authentication → URL Configuration, set Site URL to the exact preview origin, such as https://your-branch.example.org. Add these redirect URLs using the actual host:

- https://your-branch.example.org/account
- https://your-branch.example.org/account?mode=sign-up

Enable email sign-in, confirmation and password recovery. Configure reliable SMTP before external testing. For local development allow the same two paths on the actual Vite origin. The deletion function accepts one configured browser origin per project.

```powershell
$origin = (Read-Host "Exact preview HTTPS origin without trailing slash").TrimEnd('/')
npx supabase secrets set "CYBERBREACH_ALLOWED_ORIGIN=$origin" "CYRO_ENABLED=false" --project-ref $ref
npx supabase functions deploy delete-account --project-ref $ref
```

Check [function setup](../supabase/functions/README.md) before enabling any optional services. Never pass a database password or privileged key to Vercel's browser environment.

## 5. Prove the setup works

1. Load and refresh /academy on desktop and mobile. Check that /account offers sign-in.
2. Create two disposable learners. Confirm email, reset a password and confirm each link returns to the preview.
3. Complete a lesson as A. Sign out and verify B cannot see A's private progress or notes. Sign back in as A to verify persistence.
4. Test [staff support](SUPPORT_OPERATIONS.md) and [instructor assignments](REVIEW_ROSTER.md) with separately provisioned accounts.
5. Delete only the disposable A account through the UI and verify B remains intact. Check function logs for failures without sharing tokens.
6. Keep scored challenges closed until fresh private answers are provisioned using trusted administrator tooling. See the [private content workflow](https://github.com/Samstatix/CyberBreach/blob/5207b5120ca661d6e98d0c3373bffb2759e96372/README.md#private-challenge-and-lab-content).

## 6. Production is separate

Prepare a separate production project, review backups and restore procedures, use the final production origin for auth and function settings, and repeat verification. Review the [production controls](RELEASE_READINESS.md#6-release-decision). Supply the three public page URLs and the private CYBERBREACH_RELEASE_RECORD only after actual review. Vercel production validates the commit and Supabase origin even if COMMERCIAL_RELEASE is unset. Keep system environment variables available to the build. Do not directly promote a staging artifact carrying staging keys.

If a cutover fails, route back to the last verified deployment with its original backend. Changing frontend deployments does not undo database changes.

[Supabase CLI](https://supabase.com/docs/guides/local-development/cli/getting-started) · [Migrations](https://supabase.com/docs/guides/deployment/database-migrations) · [Auth redirects](https://supabase.com/docs/guides/auth/redirect-urls) · [Vercel environments](https://vercel.com/docs/deployments/environments)
