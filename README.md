This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Phase 7A — Database foundation

The database foundation uses MySQL with Drizzle ORM and `mysql2`. It does not
replace the frontend mock data or add API routes.

1. Start the local MySQL service (for example, from Laragon).
2. Create the development database:

   ```sql
   CREATE DATABASE stuntedu_db
     CHARACTER SET utf8mb4
     COLLATE utf8mb4_unicode_ci;
   ```

3. Copy `.env.example` to `.env` and set `DATABASE_URL` to the local credentials.
   Do not commit `.env`.
4. Generate migrations after schema changes with `npm run db:generate`.
5. Apply pending migrations to the configured development database with
   `npm run db:migrate`. This command requires MySQL to be running.
6. Check generated migration consistency with `npm run db:check`.

The current schema uses UUID strings for database IDs; existing mock IDs and
email-based `studentId` values will need explicit mapping during a later
integration phase. Lecturer access is represented by unique lecturer–student
assignment pairs, while role validation remains an application responsibility.
Screening reviews are unique per screening and lecturer to match the current
provider's update-in-place behavior. AI context summaries are stored with their
conversation; the child is derived through its screening. Learning-material and
case-study author names are represented by `authorId` references in the
database. The current case-analysis provider stores one analysis by case ID and
uses `studentName`; the database instead models one row per case and student,
using a user foreign key. Case-study publication status and saved-analysis
status are database fields not yet modeled by the frontend. Child and user
records referenced by screenings are protected from deletion; conversations,
messages, and reviews cascade only when their parent screening is deleted.
No seed data or real child records are included.

## Phase 7B.1 — Identity mapping

The identity crosswalk maps known demo accounts and existing mock child,
screening, review, material, and case-study identifiers to stable UUID targets.
The mappings do not insert or assert database rows. Email remains a login lookup
key; only resolved UUIDs are intended for foreign keys. Unmatched student
aliases and author names remain explicitly unresolved rather than being matched
by display name.

Legacy IDs and route slugs remain in use by the frontend. Database types are
inferred from Drizzle schema so UUID columns, nullable author references, and
timestamps remain aligned. Learning materials and case studies use unique
database slugs; display author names are snapshots and do not substitute for
author UUIDs. Case analyses in React state remain scoped by student and case.

The Phase 7B.2 migration adds material slugs and nullable author references
without being applied to MySQL. Existing material slugs are backfilled from
known crosswalk entries or a stable title-and-ID fallback.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
