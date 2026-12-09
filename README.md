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

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Render

This project includes a Render Blueprint in `render.yaml`. Configure `DATABASE_URL` in Render with a PostgreSQL connection string before deploying. The Blueprint runs Prisma schema synchronization at startup.

## Deploy on Vercel

This app uses PostgreSQL through Prisma; SQLite files are not suitable for persistent storage on Vercel functions. Set the Vercel `DATABASE_URL` environment variable to the connection string for the populated Neon database, replacing any `file:` value. Keep the connection string secret and do not commit it. The local `.env` used for development must also provide a PostgreSQL `DATABASE_URL`.

For more details, see the [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying).
