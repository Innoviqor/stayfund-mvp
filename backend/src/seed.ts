import { Client } from 'pg';
import * as crypto from 'crypto';

const hashPassword = (password: string) => {
  return crypto.createHash('sha256').update(password).digest('hex');
};

const seed = async () => {
  const client = new Client({
    connectionString: 'postgres://stayfund:stayfund@localhost:5432/stayfund',
  });

  await client.connect();

  try {
    console.log('Cleaning up database...');
    await client.query('TRUNCATE transactions, payouts, profit_distributions, investments, projects, users CASCADE');

    console.log('Seeding users...');
    const investorPass = hashPassword('investor123');
    const operatorPass = hashPassword('operator123');
    const adminPass = hashPassword('admin123');

    const { rows: users } = await client.query(`
      INSERT INTO users (name, email, password, role, wallet_balance) VALUES
      ('Alice Investor', 'investor@example.com', $1, 'investor', 10000.00),
      ('Bob Operator', 'operator@example.com', $2, 'operator', 0.00),
      ('Charlie Admin', 'admin@example.com', $3, 'admin', 0.00)
      RETURNING id, name, role
    `, [investorPass, operatorPass, adminPass]);

    const investor = users.find(u => u.role === 'investor');
    const operator = users.find(u => u.role === 'operator');

    console.log('Seeding projects...');
    await client.query(`
      INSERT INTO projects (title, location, description, monthly_rent, projected_revenue, projected_expenses, projected_profit, funding_goal, operator_id, status) VALUES
      ('Glyfada Riviera', 'Athens, Greece', 'Stunning seaside apartment in the heart of Glyfada.', 1200, 2500, 1500, 1000, 15000, $1, 'live'),
      ('Santorini Sunset', 'Oia, Santorini', 'Traditional cave house with caldera views.', 2000, 4500, 2500, 2000, 25000, $1, 'live'),
      ('Plaka Boutique', 'Athens, Greece', 'Charming loft in the historic Plaka district.', 900, 1800, 1000, 800, 10000, $1, 'pending_approval')
    `, [operator.id]);

    console.log('Seeding initial investment...');
    const { rows: projects } = await client.query('SELECT id FROM projects WHERE title = \'Glyfada Riviera\'');
    const project = projects[0];

    const amount = 5000;
    const ownership = 5000 / 15000;

    await client.query(`
      INSERT INTO investments (user_id, project_id, amount, ownership_percentage)
      VALUES ($1, $2, $3, $4)
    `, [investor.id, project.id, amount, ownership]);

    await client.query(`
      UPDATE projects SET funding_raised = $1 WHERE id = $2
    `, [amount, project.id]);

    await client.query(`
      UPDATE users SET wallet_balance = wallet_balance - $1 WHERE id = $2
    `, [amount, investor.id]);

    console.log('Seed completed successfully!');
  } catch (err) {
    console.error('Error seeding database:', err);
  } finally {
    await client.end();
  }
};

seed();
