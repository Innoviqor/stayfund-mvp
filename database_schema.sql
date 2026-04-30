-- StayFund Database Schema

-- Enums
CREATE TYPE user_role AS ENUM ('investor', 'operator', 'admin');
CREATE TYPE project_status AS ENUM ('draft', 'pending_approval', 'live', 'funded', 'active', 'closed');
CREATE TYPE transaction_type AS ENUM ('deposit', 'investment', 'payout');
CREATE TYPE transaction_status AS ENUM ('pending', 'completed', 'failed');

-- Users
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    role user_role DEFAULT 'investor',
    wallet_balance DECIMAL(12, 2) DEFAULT 0.00,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Projects
CREATE TABLE projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    location TEXT NOT NULL,
    description TEXT,
    monthly_rent DECIMAL(12, 2),
    projected_revenue DECIMAL(12, 2),
    projected_expenses DECIMAL(12, 2),
    projected_profit DECIMAL(12, 2),
    funding_goal DECIMAL(12, 2) NOT NULL,
    funding_raised DECIMAL(12, 2) DEFAULT 0.00,
    operator_id UUID REFERENCES users(id),
    status project_status DEFAULT 'draft',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Investments
CREATE TABLE investments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    project_id UUID REFERENCES projects(id),
    amount DECIMAL(12, 2) NOT NULL,
    ownership_percentage DECIMAL(5, 4) NOT NULL, -- e.g., 0.1234 for 12.34%
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Profit Distributions
CREATE TABLE profit_distributions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID REFERENCES projects(id),
    total_revenue DECIMAL(12, 2) NOT NULL,
    total_expenses DECIMAL(12, 2) NOT NULL,
    total_profit DECIMAL(12, 2) NOT NULL,
    investor_pool DECIMAL(12, 2) NOT NULL,
    operator_pool DECIMAL(12, 2) NOT NULL,
    platform_fee DECIMAL(12, 2) NOT NULL,
    distribution_date TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Payouts
CREATE TABLE payouts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    project_id UUID REFERENCES projects(id),
    distribution_id UUID REFERENCES profit_distributions(id),
    amount DECIMAL(12, 2) NOT NULL,
    status transaction_status DEFAULT 'completed'
);

-- Transactions
CREATE TABLE transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    amount DECIMAL(12, 2) NOT NULL,
    type transaction_type NOT NULL,
    status transaction_status DEFAULT 'completed',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
