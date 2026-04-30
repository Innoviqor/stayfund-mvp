import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string(),
  email: z.string().email(),
  password: z.string().min(6),
  role: z.enum(['investor', 'operator', 'admin']).optional(),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

export const projectSchema = z.object({
  title: z.string(),
  location: z.string(),
  description: z.string().optional(),
  monthly_rent: z.number(),
  projected_revenue: z.number(),
  projected_expenses: z.number(),
  funding_goal: z.number(),
});

export const investSchema = z.object({
  project_id: z.string().uuid(),
  amount: z.number().positive(),
});

export const distributeSchema = z.object({
  total_revenue: z.number(),
  total_expenses: z.number(),
});
