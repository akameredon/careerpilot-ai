# CareerPilot AI

**One profile. A world of opportunities.**

CareerPilot AI is a career and opportunity intelligence SaaS for discovering relevant jobs, contracts, grants, fellowships and tenders; preparing evidence-aware applications; and managing the entire opportunity pipeline.

## Stack
- Next.js App Router + TypeScript
- Supabase Auth, PostgreSQL and Storage
- Vercel hosting
- Paystack billing (to be added after subscription design and test-mode setup)

## Local development
1. Copy `.env.example` to `.env.local`.
2. Add the existing Supabase project URL and anon/publishable key.
3. Run `npm install` and `npm run dev`.

## Environment
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` (or the project's publishable key)

Never place a Supabase service-role key in a browser bundle or a `NEXT_PUBLIC_*` variable.

## Product safety
- Demo opportunity records are labelled as sample data.
- An opportunity is not represented as open until its official source is rechecked.
- Applications are never submitted and documents are never shared without explicit user approval.
- Private career profile and evidence records remain protected by server-side authorization and database access controls.

## Existing backend
The application is intended to connect to the existing Supabase project `bdnkahalbsqvfjllfzoh`. Do not create a replacement project or expose the private schema to browser roles.
