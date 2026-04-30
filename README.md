# StayFund MVP - Crowdfunding for Short-Term Rentals

StayFund is a fintech platform that allows investors to fund the setup of Airbnb-style rental apartments and receive a share of monthly profits.

## Project Structure

- `/backend`: Fastify + TypeScript API with PostgreSQL.
- `/frontend`: React (Vite) + TypeScript + Tailwind CSS + shadcn/ui.
- `ARCHITECTURE.md`: High-level system design.
- `database_schema.sql`: PostgreSQL schema definitions.
- `API_SPEC.md`: Detailed API documentation.

## Credentials (Demo)

| Role | Email | Password |
|------|-------|----------|
| **Admin** | admin@example.com | admin123 |
| **Investor** | investor@example.com | investor123 |
| **Operator** | operator@example.com | operator123 |

## Business Logic
1. **Investment**: `ownership_percentage = (user_investment / total_funding)`
2. **Profit Distribution**:
   - `investor_pool = total_profit * 0.60`
   - `operator_pool = total_profit * 0.30`
   - `platform_fee = total_profit * 0.10`
   - `user_payout = investor_pool * ownership_percentage`

## Setup & Running

### Backend
1. `cd backend`
2. `npm install`
3. Configure PostgreSQL in `src/config/database.ts`
4. `npm run seed` (to populate demo data)
5. `npm run dev` (starts on port 3000)

### Frontend
1. `cd frontend`
2. `npm install`
3. `npm run dev` (starts on port 5173)

## Deployment Plan
- **Frontend**: Vercel
- **Backend**: Railway / Render
- **Database**: Supabase PostgreSQL
