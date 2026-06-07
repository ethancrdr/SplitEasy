# SplitEasy — Agent context

Same as CLAUDE.md. Read that file first.

## For subagents

When exploring, the codebase is a Next.js 14 App Router project.
- Protected routes live under `src/app/(protected)/`
- API routes under `src/app/api/`
- Shared lib under `src/lib/`
- All user-facing text is in `src/lib/i18n/dictionaries/` — never hardcode strings in components

## Do not rename
- `/trips` route segment
- `trips` Supabase table
- Any `trip_id` foreign key

These are internal identifiers. The user sees "group/grupo" (from i18n), not "trip".
