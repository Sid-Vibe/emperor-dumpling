# Emperor Dumpling — Official Website & Content Management System

Production-ready Next.js (App Router, TypeScript, Tailwind CSS) website and persistent server-backed CMS for **Emperor Dumpling** (Manhattan, NYC).

## Quick Start (Local Development)

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy environment configuration:
   ```bash
   cp .env.example .env.local
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
4. Open:
   - Public website: `http://localhost:3000`
   - Website Manager CMS: `http://localhost:3000/admin` (local fallback password `emperor-admin-local` until `ADMIN_PASSWORD` is configured in `.env.local`)

See [`docs/OPERATIONS_AND_LAUNCH_GUIDE.md`](docs/OPERATIONS_AND_LAUNCH_GUIDE.md) for deployment, GoDaddy DNS cutover, backup/restore, SEO setup, and maintenance instructions.
