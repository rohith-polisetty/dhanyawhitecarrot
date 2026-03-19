# Careers Page Builder

Production-style multi-tenant SaaS app for recruiters to build branded careers pages and publish them at `/{company_slug}/careers`.

## Folder Structure

```text
.
├─ prisma/
│  ├─ schema.prisma
│  └─ seed.ts
├─ src/
│  ├─ app/
│  │  ├─ api/
│  │  │  ├─ auth/
│  │  │  ├─ public/
│  │  │  └─ recruiter/
│  │  ├─ [companySlug]/careers/page.tsx
│  │  ├─ recruiter/
│  │  ├─ globals.css
│  │  ├─ layout.tsx
│  │  ├─ not-found.tsx
│  │  └─ page.tsx
│  ├─ components/
│  │  ├─ careers/
│  │  ├─ recruiter/
│  │  └─ shared/
│  ├─ lib/
│  │  ├─ data/
│  │  ├─ auth.ts
│  │  ├─ config.ts
│  │  ├─ db.ts
│  │  ├─ http.ts
│  │  ├─ session.ts
│  │  ├─ utils.ts
│  │  └─ validation.ts
│  └─ types/
│     └─ domain.ts
├─ .env.example
├─ next.config.ts
├─ package.json
├─ postcss.config.js
├─ tailwind.config.ts
└─ tsconfig.json
```

## Architecture

- Next.js App Router for SSR, routing, metadata, and API handlers
- Prisma + PostgreSQL for tenant, recruiter, jobs, sections, and analytics data
- Multi-tenancy via unique `company.slug`
- Cookie-based recruiter auth with signed sessions
- Zod validation at the API layer
- Tailwind CSS for a reusable UI system

## Core Flows

- Recruiters sign in at `/recruiter/login`
- Recruiters manage branding, sections, jobs, preview, and publish state at `/recruiter`
- Candidates browse the public careers page at `/{company_slug}/careers`

## Local Setup

1. Copy `.env.example` to `.env`.
2. Create a PostgreSQL database named `careers_builder` or update `DATABASE_URL`.
3. Install dependencies:

```bash
npm install
```

4. Run Prisma migration or push the schema:

```bash
npm run db:migrate
```

5. Seed demo data:

```bash
npm run db:seed
```

6. Start the app:

```bash
npm run dev
```

## Demo Credentials

- Recruiter login: `recruiter@acme.dev`
- Password: `demo1234`
- Demo public page: `/acme/careers`

## Data Model

- `Company`: tenant profile, brand config, publish state
- `Recruiter`: company-scoped login
- `Job`: candidate-facing roles with location and type filters
- `Section`: ordered About/Life/Custom page blocks
- `PageView`: basic analytics for public page visits

## Notes

- Logo and banner uploads support either external URLs or local file upload converted to a data URL for demo convenience.
- For production storage, the upload flow should be swapped to object storage such as S3 or Supabase Storage.
