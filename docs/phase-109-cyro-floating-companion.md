# Phase 109 — Floating CYRO Companion

## Objective

Make CYRO discoverable and easy to reach from the CyberBreach workspace without navigating away from the current learning activity.

## Root cause

The existing `CyroAssistant` already implemented a floating launcher and a chat panel, but `AppShell` mounted it only when `user` was present. Signed-out visitors therefore had no floating CYRO control anywhere in the workspace. The existing public landing page had a separate, static CYRO briefing, but it was not the persistent in-app assistant.

## Interaction

- A floating **ASK CYRO** launcher is mounted once at the application root and displayed at the lower-right corner across public and workspace routes, including for signed-out visitors. The public landing page's existing no-account briefing remains available; its full-screen dialog naturally layers above the launcher.
- Selecting the launcher opens the assistant panel without changing the route.
- The header has separate expand/restore and minimize controls.
- The launcher remains available while the panel is minimized.
- Pressing Escape minimizes the panel.
- The panel focuses the prompt when an authenticated learner opens it.
- The conversation state remains in component memory when minimized and while navigating between routes, including transitions between the public landing page and the workspace.
- The expanded panel uses a wider desktop layout and adapts to mobile viewport dimensions.
- The launcher and controls have accessible labels, dialog semantics, keyboard support and visible focus styling. Its stacking order keeps it above ordinary workspace content but below full-screen dialogs.
- The launcher uses a high fixed stacking order so it remains visible above workspace content and common overlays.

## Access and privacy

The CYRO Edge Function authenticates the current Supabase user and applies the existing per-user rate limit. Phase 109 does not weaken that requirement or expose the authenticated learning-progress context to anonymous requests.

- Signed-out visitors can open the panel and read the introductory message.
- Signed-out visitors see a sign-in action instead of a nonfunctional chat composer.
- Authenticated learners retain the existing message, teaching-mode, diagnostic and preference features.
- Teaching level and preferred-language preferences remain tied to the signed-in account.
- The conversation is held in React component state only; it is not written to browser local storage.
- When the active account changes or signs out, the in-memory conversation is reset to the welcome message to avoid showing one account's conversation to another.

## Scope

- No Supabase migration.
- No changes to Edge Function authorization, model endpoint configuration, usage limits or AI prompts.
- No changes to the public landing page's existing no-account CYRO briefing.
- No changes to Academy, CTF or lab scoring.
- No Vercel configuration or production deployment changes.

## Validation

The pull request CI must pass the existing TypeScript typecheck, curriculum and application tests, public-source security scan, Supabase Edge Function checks, SIEM/EDR normalizer tests, dependency audit and production build.
