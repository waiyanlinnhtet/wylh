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


src/
├── app/
│   ├── (auth)/
│   │   ├── authentication/
│   │   │   └── [[...authentication]]
│   │   │       └── page.tsx
│   │   └── layout.tsx
│   │
│   ├── (main)/
│   │   ├── layout.tsx
│   │   └── page.tsx                  # Home feed
│   │
│   ├── [username]/
│   │   ├── page.tsx                  # User profile
│   │   └── loading.tsx
│   │
│   ├── p/
│   │   └── [postId]/
│   │       └── page.tsx              # Individual post / SEO
│   │
│   ├── explore/
│   │   └── page.tsx
│   │
│   ├── messages/
│   │   └── page.tsx
│   │
│   ├── notifications/
│   │   └── page.tsx
│   │
│   ├── search/
│   │   └── page.tsx
│   │
│   ├── settings/
│   │   └── page.tsx
│   │
│   ├── api/
│   │   ├── webhooks/   
│   │   │   └── clerk/
│   │   │       └── route.ts
│   │   ├── feed/
│   │   │   └── route.ts
│   │   ├── upload/
│   │   │   └── route.ts
│   │   ├── posts/
│   │   │   └── route.ts
│   │   └── users/
│   │       └── route.ts
│   │
│   ├── layout.tsx
│   ├── globals.css
│   └── not-found.tsx
│
├── components/
│   ├── ui/                           # Reusable UI primitives
│   ├── layout/
│   │   ├── Navbar.tsx
│   │   ├── Sidebar.tsx
│   │   └── MobileNavigation.tsx
│   └── providers/
│       └── ThemeProviders.tsx
│
├── features/
│   ├── auth/
│   │   ├── components/
│   │   └── actions/
│   │       └── auth.action.ts 
│   │
│   ├── feed/
│   │   ├── components/
│   │   │   ├── Feed.tsx
│   │   │   └── FeedSkeleton.tsx
│   │   └── hooks/
│   │       └── useFeed.ts
│   │
│   ├── posts/
│   │   ├── components/
│   │   │   ├── PostCard.tsx
│   │   │   ├── PostActions.tsx
│   │   │   ├── CreatePost.tsx
│   │   │   └── PostComments.tsx
│   │   ├── hooks/
│   │   ├── actions/
│   │   │   └── post.acrion.ts
│   │   └── schemas/
│   │
│   ├── profile/
│   │   ├── components/
│   │   ├── hooks/
│   │   └── actions/
│   │
│   ├── messaging/
│   │   ├── components/
│   │   ├── hooks/
│   │   └── socket/
│   │
│   ├── notifications/
│   │   ├── components/
│   │   └── hooks/
│   │
│   └── explore/
│       ├── components/
│       └── hooks/
│
├── lib/
│   ├── db/
│   │   └── prisma.ts
│   ├── auth/
│   │   └── auth.ts
│   ├── cloudinary/
│   │   └── cloudinary.ts
│   ├── socket/
│   ├── validations/
│   ├── utils.ts
│   └── constants.ts
│
├── hooks/
├── types/
├── config/
└── proxy.ts