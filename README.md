This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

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

## Database & Authentication

- **Database**: PostgreSQL di [Neon](https://neon.tech), diakses Prisma lewat `DATABASE_URL` (pooled) dan `DIRECT_URL` (direct, untuk `prisma db push`).
- **Auth**: Neon Managed Better Auth (`@neon/auth`). Sesi disimpan di skema `neon_auth` Neon.
- **Storage**: PDF, sampul, dan avatar masih memakai Supabase Storage (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`).

Isi `.env` sesuai `.env.example`, lalu sinkronkan skema:

```bash
bun run db:push     # memakai DIRECT_URL
bunx prisma generate
```

User dengan password Supabase lama tidak dapat dimigrasi otomatis (hash berbeda); mereka perlu daftar ulang, reset password, atau login OAuth.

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
