# Frontend (Next.js)

This app is deployable as an independent service.

## Local run

1. Install dependencies:
   - `npm install`
2. Create local env file:
   - `cp .env.local.example .env.local`
3. Set backend base URL:
   - `NEXT_PUBLIC_API_BASE_URL=http://localhost:5000/api`
4. Start:
   - `npm run dev`

## Required environment variable

- `NEXT_PUBLIC_API_BASE_URL` - public base URL of backend API, for example:
  - local: `http://localhost:5000/api`
  - production: `https://your-backend-domain.com/api`

## Deploy independently

Deploy this folder (`frontend`) as its own project/app.

- Build command: `npm run build`
- Start command: `npm run start`
- Node version: 18+ recommended
