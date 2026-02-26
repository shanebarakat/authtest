# Project Summary

## What is this?

**authtest** is a Next.js 14 web application that demonstrates secure authentication using [Supabase](https://supabase.com/) with GitHub OAuth. It provides a complete sign-in/sign-up flow with protected routes and session management.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14 (App Router) |
| Auth | Supabase Auth (GitHub OAuth) |
| Styling | Tailwind CSS 4 |
| Language | TypeScript |
| Testing | Jest + React Testing Library |

## File Listing

```
authtest/
├── app/
│   ├── globals.css                    # Global styles
│   ├── layout.tsx                     # Root layout
│   ├── page.tsx                       # Landing page (sign in / sign up links)
│   ├── (auth)/
│   │   ├── login/page.tsx             # Login page with GitHub OAuth button
│   │   ├── signup/page.tsx            # Signup page
│   │   └── callback/route.ts          # OAuth callback handler (code → session)
│   └── (protected)/
│       ├── layout.tsx                 # Auth guard — redirects unauthenticated users
│       └── dashboard/page.tsx         # User profile dashboard
├── components/
│   ├── auth/
│   │   ├── github-button.tsx          # GitHub OAuth sign-in button
│   │   └── logout-button.tsx          # Sign-out button
│   └── ui/
│       ├── button.tsx                 # Reusable Button component
│       ├── card.tsx                   # Reusable Card component
│       └── input.tsx                  # Reusable Input component
├── lib/
│   └── supabase/
│       ├── client.ts                  # Browser Supabase client
│       ├── server.ts                  # Server-side Supabase client (cookies)
│       └── middleware.ts              # Session refresh + route protection logic
├── __tests__/
│   ├── app/
│   │   └── callback.test.ts           # OAuth callback route tests
│   ├── lib/supabase/
│   │   ├── client.test.ts             # Browser client tests
│   │   ├── middleware.test.ts          # Middleware logic tests
│   │   └── server.test.ts             # Server client tests
│   └── components/
│       ├── auth/
│       │   ├── github-button.test.tsx  # GitHub button tests
│       │   └── logout-button.test.tsx  # Logout button tests
│       └── ui/
│           ├── button.test.tsx         # Button component tests
│           ├── card.test.tsx           # Card component tests
│           └── input.test.tsx          # Input component tests
├── middleware.ts                       # Next.js middleware entry point
├── .env.example                       # Required env vars template
├── jest.config.js                     # Jest configuration
├── jest.setup.js                      # Jest setup (Testing Library matchers)
├── next.config.js                     # Next.js configuration
├── tsconfig.json                      # TypeScript configuration
├── postcss.config.mjs                 # PostCSS / Tailwind config
├── package.json                       # Dependencies and scripts
└── .gitignore                         # Git ignore rules
```

## How It Works

1. **Landing page** (`/`) presents Sign In and Sign Up links.
2. **Login/Signup pages** offer GitHub OAuth via a `GitHubButton` component that calls `supabase.auth.signInWithOAuth`.
3. **OAuth callback** (`/callback`) exchanges the authorization code for a session and redirects to `/dashboard`.
4. **Middleware** runs on every request to refresh the Supabase session cookie. It also:
   - Redirects unauthenticated users away from `/dashboard` → `/login`
   - Redirects authenticated users away from `/login` and `/signup` → `/dashboard`
5. **Protected layout** (`(protected)/layout.tsx`) adds a server-side auth guard as a second layer of defense.
6. **Dashboard** displays user profile info (avatar, name, email, provider, last sign-in).

## Getting Started

```bash
# Install dependencies
npm install

# Copy env template and fill in your Supabase credentials
cp .env.example .env.local

# Run dev server
npm run dev

# Run tests
npm test
```
