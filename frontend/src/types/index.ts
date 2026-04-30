export type UserRole = 'investor' | 'operator' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  wallet_balance: number;
  created_at: string;
}

export type ProjectStatus = 'draft' | 'pending_approval' | 'live' | 'funded' | 'active' | 'closed';

export interface Project {
  id: string;
  title: string;
  location: string;
  description: string;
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
  project?: Project;
}

export interface Payout {
  id: string;
  user_id: string;
  project_id: string;
  distribution_id: string;
  amount: number;
  status: string;
  created_at: string;
  project?: Project;
}
