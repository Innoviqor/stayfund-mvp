# StayFund Backend

StayFund is a crowdfunding marketplace for short-term rental investment projects.

## Tech Stack
- **Framework**: Fastify
- **Language**: TypeScript
- **Database**: PostgreSQL
- **Validation**: Zod
- **Auth**: JWT (@fastify/jwt)

## Getting Started

### Prerequisites
- Node.js
- PostgreSQL

### Installation
1. Clone the repository.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure environment variables (optional, defaults provided):
   - `DATABASE_URL`: PostgreSQL connection string
   - `JWT_SECRET`: Secret for JWT signing
   - `PORT`: Port to listen on (default: 3000)

### Database Setup
Ensure you have a PostgreSQL database named `stayfund`.
Run the schema (located in `/home/team/shared/stayfund/database_schema.sql`).

### Seeding
Populate the database with demo projects and users:
```bash
npm run seed
```

### Running the server
```bash
# Development mode
npm run dev

# Production mode
npm run build
npm start
```

## API Endpoints

### Auth
- `POST /auth/register`: Register a new user
- `POST /auth/login`: Login and receive JWT
- `GET /auth/me`: Get current user info (protected)

### Projects
- `GET /projects`: List all live projects
- `GET /projects/:id`: Get project details
- `POST /projects`: Create a new project (Operators/Admins)
- `POST /projects/:id/approve`: Approve/Reject a project (Admins)

### Investments
- `POST /investments`: Invest in a project (Investors)
- `GET /investments/my-investments`: List user's investments

### Distributions
- `POST /distributions/:project_id`: Trigger monthly profit distribution (Admins)
- `GET /distributions/my-payouts`: List user's payouts

## Business Logic
- **Investment**: Users invest from their `wallet_balance`. Ownership is calculated as `amount / funding_goal`.
- **Distribution**: 60% of profit goes to the investor pool, 30% to the operator, and 10% to the platform. Payouts are distributed to investors based on their ownership percentage.
