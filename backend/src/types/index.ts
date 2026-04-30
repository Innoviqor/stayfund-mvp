export type UserRole = 'investor' | 'operator' | 'admin';
export type ProjectStatus = 'draft' | 'pending_approval' | 'live' | 'funded' | 'active' | 'closed';
export type TransactionType = 'deposit' | 'investment' | 'payout';
export type TransactionStatus = 'pending' | 'completed' | 'failed';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  wallet_balance: number;
  created_at: string;
}

export interface Project {
  id: string;
  title: string;
  location: string;
  description?: string;
  monthly_rent: number;
  projected_revenue: number;
  projected_expenses: number;
  projected_profit: number;
  funding_goal: number;
  funding_raised: number;
  operator_id: string;
  status: ProjectStatus;
  created_at: string;
}

export interface Investment {
  id: string;
  user_id: string;
  project_id: string;
  amount: number;
  ownership_percentage: number;
  created_at: string;
}

export interface ProfitDistribution {
  id: string;
  project_id: string;
  total_revenue: number;
  total_expenses: number;
  total_profit: number;
  investor_pool: number;
  operator_pool: number;
  platform_fee: number;
  distribution_date: string;
}

export interface Payout {
  id: string;
  user_id: string;
  project_id: string;
  distribution_id: string;
  amount: number;
  status: TransactionStatus;
}
