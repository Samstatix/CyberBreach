# Cohort assignments

Apply the practice review migrations through 202701010004 to staging. An authorized administrator enrolls verified accounts in public.review_roster with account (auth UUID), cohort (one UUID per cohort), designation (coordinator, instructor or learner) and a distinct non-sensitive label. Leave member_key to the database. Do not assign role permissions from browser metadata. Each account has one cohort and role.

Before migrating existing learners, finish pending work with the existing instructor and remove legacy pairings. Never move pending work to a different cohort. Avoid direct assignment edits after onboarding. Provision a separate coordinator account for staff who also teach.

In Account, open Instructor assignments and load the roster. Filter by label or unassigned status. Select an instructor and save. Changing an assignment transfers pending reports immediately. Removing it preserves pending reports and pauses submissions. On conflicting edits reload before retrying. Completed reports remain with the learner.

To revoke instructor access remove their membership. Reassign affected learners. Clear pending reports through normal assessment before removing a learner from a cohort. Deleting the auth account cascades to the learner's reports. Assignment events store opaque membership keys and timestamps for administrator review. Set an institutional retention schedule for these events.

Before production verify with separate staging accounts that coordinators see only their cohort, pending reports transfer, and former reviewers cannot retrieve or grade them. Already rendered pages and downloaded files cannot be remotely erased. Require staff to close sessions on shared machines.
