# Learner support operations

Apply migration 202701010003_support_desk.sql to staging before publishing the Account interface. The desk starts closed. Only an authorized database administrator should add a verified staff account ID to public.support_operators(user_id). Use individual accounts with MFA. Remove that row to revoke access. Require a separate contact channel for people unable to sign in before launch.

Open Account → Help and private support → Load support inbox. Learners see their most recent 25 requests with open requests first. Staff see up to 25 outstanding requests from other accounts, oldest first. A reply closes a request permanently. Refresh to pick up new requests. There are no email notifications. Each account can have three outstanding requests and open six per rolling 24 hours.

Treat submissions as untrusted text. Never request credentials, open submitted links or quote sensitive records in replies. Route security incidents and privacy requests to the named incident or privacy lead through an approved internal channel. Check that channel, staff coverage and response targets before launch. Never use a support ticket as proof of identity for account changes.

Before rollout, test with two learners and a staff account. Confirm cross-account separation, receipt of replies and staff revocation. Verify account deletion in staging. The database retains closed tickets until account deletion unless an operator deletes them under an approved retention schedule. The 25-item display limit does not erase data. Define retention and backup expiry before accepting public submissions.

To pause intake, remove operator grants in a transaction. Learners retain access to their own history. Staff must sign out and close existing tabs to clear already loaded records. Roll back the UI independently and preserve data for outstanding cases.

## Public release configuration

Set COMMERCIAL_RELEASE=true in the release build environment and run node scripts/release-config.mjs --required before promotion. Provide VITE_SUPPORT_URL, VITE_PRIVACY_URL and VITE_TERMS_URL as HTTPS pages without credentials or query parameters. Ordinary demo builds can omit these pages. For the embedded host use matching NEXT_PUBLIC_ names. Confirm each destination loads while signed out, has an accountable owner and matches actual handling of support tickets and backups. A syntactically valid link alone does not pass acceptance.
