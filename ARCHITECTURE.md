# StayFund Architecture

## Tech Stack
- **Frontend**: React (Vite), TypeScript, Tailwind CSS, shadcn/ui, Recharts.
- **Backend**: Node.js, Fastify, TypeScript.
- **Database**: PostgreSQL (Supabase).
- **Auth**: Supabase Auth.

## Core Logic
1. **Investment**: `ownership_percentage = (user_investment / total_funding)`.
2. **Distribution**: 
   - `investor_pool = total_profit * 0.60`
   - `user_payout = investor_pool * ownership_percentage`

## Roles
- `investor`: Browse and invest.
- `operator`: Create and manage projects.
- `admin`: Approve projects and trigger distributions.

## Schema
See database_schema.sql for details.
