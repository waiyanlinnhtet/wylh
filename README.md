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

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.


prisma/
├── schema.prisma
prisma.config.ts

src/
├── app/
│   ├── (auth)/
│   │   ├── layout.tsx
│   │   └── authentication/
│   │       └── page.tsx              # custom form, no catch-all needed
│   │
│   ├── (main)/                       # signed-in shell: Navbar, sidebar, mobile nav
│   │   ├── layout.tsx
│   │   ├── page.tsx                  # home feed
│   │   ├── explore/page.tsx
│   │   ├── messages/page.tsx
│   │   ├── notifications/page.tsx
│   │   ├── search/page.tsx
│   │   ├── settings/page.tsx
│   │   └── [username]/
│   │       ├── page.tsx              # profile
│   │       └── loading.tsx
│   │
│   ├── (public)/                     # allowed when signed out
│   │   ├── p/[postId]/page.tsx       # public posts only
│   │   ├── terms/page.tsx
│   │   └── privacy/page.tsx
│   │
│   ├── api/
│   │   ├── webhooks/clerk/route.ts
│   │   ├── feed/route.ts             # only if you build infinite scroll
│   │   └── upload/route.ts
│   │
│   ├── layout.tsx
│   ├── globals.css
│   ├── error.tsx
│   └── not-found.tsx
│
├── components/
│   ├── ui/                           # shadcn only
│   ├── layout/                       # Navbar, Sidebar, MobileNavigation
│   └── providers/ThemeProvider.tsx
│
├── features/
│   ├── auth/
│   │   ├── components/AuthForm.tsx
│   │   └── actions/auth.action.ts
│   ├── posts/
│   │   ├── components/               # PostCard, PostOption, PostComments,
│   │   │                             # CreatePost, MobileCreatePostButton
│   │   ├── actions/post.action.ts
│   │   ├── lib/visibility.ts
│   │   └── schemas/post.schema.ts
│   ├── follows/actions/follow.action.ts   # needed for followers-only posts
│   ├── feed/                         # Feed, FeedSkeleton, useFeed (if infinite scroll)
│   ├── profile/
│   ├── messaging/
│   ├── notifications/
│   └── explore/
│
├── lib/
│   ├── db/prisma.ts
│   ├── auth/
│   │   ├── auth.ts                   # syncUser, getDbUserId
│   │   └── user-sync.ts              # shared upsert (webhook + syncUser)
│   ├── cloudinary/cloudinary.ts
│   ├── utils.ts
│   └── constants.ts                  # limits, reserved usernames
│
├── generated/prisma/                 # Prisma client, add to .gitignore
└── proxy.ts