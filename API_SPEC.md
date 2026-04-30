# StayFund API Specification

This document details the API endpoints, authentication, and data structures for the StayFund backend.

## Base URL
`http://localhost:3000` (Local/Sandbox)

## Authentication
StayFund uses JWT (JSON Web Token) for authentication.
- For protected endpoints, include the token in the `Authorization` header:
  `Authorization: Bearer <your_jwt_token>`

---

## Auth Endpoints

### Register User
`POST /auth/register`

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepassword",
  "role": "investor" // Options: "investor", "operator", "admin". Defaults to "investor".
}
```

**Response (200 OK):**
```json
{
  "message": "User registered"
}
```

### Login
`POST /auth/login`

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "securepassword"
}
```

**Response (200 OK):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5...",
  "user": {
    "id": "uuid",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "investor"
  }
}
```

### Get Current User (Protected)
`GET /auth/me`

**Response (200 OK):**
```json
{
  "id": "uuid",
  "name": "John Doe",
  "email": "john@example.com",
  "role": "investor",
  "wallet_balance": "10000.00",
  "created_at": "timestamp"
}
```

---

## Projects Endpoints

### List Projects
`GET /projects`
Returns all projects that are not in "draft" status.

**Response (200 OK):**
```json
[
  {
    "id": "uuid",
    "title": "Glyfada Riviera",
    "location": "Athens, Greece",
    "description": "...",
    "monthly_rent": "1200.00",
    "projected_revenue": "2500.00",
    "projected_expenses": "1500.00",
    "projected_profit": "1000.00",
    "funding_goal": "15000.00",
    "funding_raised": "5000.00",
    "operator_id": "uuid",
    "status": "live",
    "created_at": "timestamp"
  }
]
```

### Get Project Details
`GET /projects/:id`

**Response (200 OK):**
```json
{
  "id": "uuid",
  "title": "Glyfada Riviera",
  ...
}
```

### Create Project (Protected - Operator/Admin)
`POST /projects`

**Request Body:**
```json
{
  "title": "New Apartment",
  "location": "Location",
  "description": "...",
  "monthly_rent": 1000,
  "projected_revenue": 2000,
  "projected_expenses": 1200,
  "funding_goal": 10000
}
```

**Response (200 OK):**
Returns the created project object.

### Approve/Reject Project (Protected - Admin)
`POST /projects/:id/approve`

**Request Body:**
```json
{
  "status": "live" // Or "closed"
}
```

---

## Investments Endpoints

### Invest in Project (Protected)
`POST /investments`

**Request Body:**
```json
{
  "project_id": "uuid",
  "amount": 500
}
```

**Response (200 OK):**
```json
{
  "message": "Investment successful",
  "ownership_percentage": 0.05
}
```

### Get My Investments (Protected)
`GET /investments/my-investments`

**Response (200 OK):**
```json
[
  {
    "id": "uuid",
    "user_id": "uuid",
    "project_id": "uuid",
    "amount": "500.00",
    "ownership_percentage": "0.0500",
    "created_at": "timestamp",
    "project_title": "Glyfada Riviera",
    "project_location": "Athens, Greece"
  }
]
```

---

## Distributions Endpoints

### Trigger Profit Distribution (Protected - Admin)
`POST /distributions/:project_id`
Calculates and distributes profits to investors and operator.

**Request Body:**
```json
{
  "total_revenue": 2500,
  "total_expenses": 1500
}
```

**Response (200 OK):**
```json
{
  "message": "Distribution successful",
  "distribution_id": "uuid"
}
```

### Get My Payouts (Protected)
`GET /distributions/my-payouts`

**Response (200 OK):**
```json
[
  {
    "id": "uuid",
    "user_id": "uuid",
    "project_id": "uuid",
    "distribution_id": "uuid",
    "amount": "199.98",
    "status": "completed",
    "project_title": "Glyfada Riviera"
  }
]
```

---

## Data Models (PostgreSQL)

### Users
- `id`: UUID (Primary Key)
- `name`: TEXT
- `email`: TEXT (Unique)
- `password`: TEXT (Hashed)
- `role`: user_role ('investor', 'operator', 'admin')
- `wallet_balance`: DECIMAL(12, 2)
- `created_at`: TIMESTAMP

### Projects
- `id`: UUID (Primary Key)
- `title`: TEXT
- `location`: TEXT
- `description`: TEXT
- `monthly_rent`: DECIMAL
- `projected_revenue`: DECIMAL
- `projected_expenses`: DECIMAL
- `projected_profit`: DECIMAL
- `funding_goal`: DECIMAL
- `funding_raised`: DECIMAL
- `operator_id`: UUID (References users.id)
- `status`: project_status ('draft', 'pending_approval', 'live', 'funded', 'active', 'closed')
- `created_at`: TIMESTAMP

### Investments
- `id`: UUID (Primary Key)
- `user_id`: UUID (References users.id)
- `project_id`: UUID (References projects.id)
- `amount`: DECIMAL
- `ownership_percentage`: DECIMAL(5, 4)
- `created_at`: TIMESTAMP

### Profit Distributions
- `id`: UUID (Primary Key)
- `project_id`: UUID (References projects.id)
- `total_revenue`: DECIMAL
- `total_expenses`: DECIMAL
- `total_profit`: DECIMAL
- `investor_pool`: DECIMAL
- `operator_pool`: DECIMAL
- `platform_fee`: DECIMAL
- `distribution_date`: TIMESTAMP

### Payouts
- `id`: UUID (Primary Key)
- `user_id`: UUID (References users.id)
- `project_id`: UUID (References projects.id)
- `distribution_id`: UUID (References profit_distributions.id)
- `amount`: DECIMAL
- `status`: transaction_status ('pending', 'completed', 'failed')

### Transactions
- `id`: UUID (Primary Key)
- `user_id`: UUID (References users.id)
- `amount`: DECIMAL
- `type`: transaction_type ('deposit', 'investment', 'payout')
- `status`: transaction_status
- `created_at`: TIMESTAMP
