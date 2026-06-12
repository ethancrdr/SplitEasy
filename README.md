# SplitEasy

The elegant way to split shared expenses — trips, roommates, couples, events.
Built with Next.js 14 (App Router), Supabase, TypeScript and Tailwind CSS.

## Features

- Create groups and track shared expenses
- Split equally, by percentage, by exact amounts, or by shares — with correct,
  penny-accurate balances and minimal-transaction settle-up
- Real-time updates (Supabase), light/dark mode, EN/ES i18n
- Settle debts and keep a settlement history

## Getting started

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run dev
```

App runs at http://localhost:3000.

## Environment variables

See `.env.example`. Required for core functionality:

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon/public key |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-side privileged operations |
| `NEXT_PUBLIC_APP_URL` | Canonical site URL (metadata, sitemap, robots, invite links) |
| `NEXT_PUBLIC_SENTRY_DSN` | Error monitoring (optional until set) |
| `EXCHANGE_RATES_APP_ID` | Open Exchange Rates API (optional; falls back to static rates) |
| `RESEND_API_KEY` | Transactional email (optional) |

Never commit `.env.local` — it is gitignored.

## Scripts

```bash
npm run dev        # start dev server
npm run build      # production build
npm start          # serve production build
npm run lint       # ESLint
npm run typecheck  # tsc --noEmit
npm test           # Vitest unit tests
```

## Database

Schema and migrations live in `supabase/migrations/`. Apply them to your Supabase
project with the Supabase CLI (`supabase db push`) or the SQL editor.

## Deployment (Vercel)

1. Import the repository into Vercel.
2. Add the environment variables above in the Vercel project settings.
3. Deploy. The default build command (`next build`) is used.

## Testing

Pure business logic (balance math, currency formatting) is covered by Vitest in
`src/lib/*.test.ts`. Run `npm test`.
