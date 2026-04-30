import { FastifyInstance } from 'fastify';
import { distributeSchema } from '../utils/schema';

export default async function distributionRoutes(fastify: FastifyInstance) {
  fastify.post('/:project_id', { preHandler: [(fastify as any).authenticate] }, async (request: any, reply) => {
    if (request.user.role !== 'admin') {
      return reply.status(403).send({ message: 'Only admins can trigger distributions' });
    }

    const { project_id } = request.params;
    const { total_revenue, total_expenses } = distributeSchema.parse(request.body);
    const total_profit = total_revenue - total_expenses;

    if (total_profit <= 0) {
      return reply.status(400).send({ message: 'Profit must be positive for distribution' });
    }

    const investor_pool = total_profit * 0.60;
    const operator_pool = total_profit * 0.30;
    const platform_fee = total_profit * 0.10;

    const client = await fastify.pg.connect();
    try {
      await client.query('BEGIN');

      // 1. Create distribution record
      const { rows: distRows } = await client.query(
        `INSERT INTO profit_distributions (
          project_id, total_revenue, total_expenses, total_profit, 
          investor_pool, operator_pool, platform_fee
        ) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
        [project_id, total_revenue, total_expenses, total_profit, investor_pool, operator_pool, platform_fee]
      );
      const distribution_id = distRows[0].id;

      // 2. Get all investments for this project
      const { rows: investments } = await client.query(
        'SELECT user_id, ownership_percentage FROM investments WHERE project_id = $1',
        [project_id]
      );

      // 3. Create payouts for each investor
      for (const investment of investments) {
        const amount = investor_pool * Number(investment.ownership_percentage);
        
        await client.query(
          'INSERT INTO payouts (user_id, project_id, distribution_id, amount, status) VALUES ($1, $2, $3, $4, $5)',
          [investment.user_id, project_id, distribution_id, amount, 'completed']
        );

        await client.query(
          'UPDATE users SET wallet_balance = wallet_balance + $1 WHERE id = $2',
          [amount, investment.user_id]
        );

        await client.query(
          'INSERT INTO transactions (user_id, amount, type, status) VALUES ($1, $2, $3, $4)',
          [investment.user_id, amount, 'payout', 'completed']
        );
      }

      // 4. Payout to operator
      const { rows: projectRows } = await client.query('SELECT operator_id FROM projects WHERE id = $1', [project_id]);
      const operator_id = projectRows[0].operator_id;

      await client.query(
        'UPDATE users SET wallet_balance = wallet_balance + $1 WHERE id = $2',
        [operator_pool, operator_id]
      );

      await client.query(
        'INSERT INTO transactions (user_id, amount, type, status) VALUES ($1, $2, $3, $4)',
        [operator_id, operator_pool, 'payout', 'completed']
      );

      await client.query('COMMIT');
      return { message: 'Distribution successful', distribution_id };
    } catch (err: any) {
      await client.query('ROLLBACK');
      return reply.status(500).send({ message: err.message });
    } finally {
      client.release();
    }
  });

  fastify.get('/my-payouts', { preHandler: [(fastify as any).authenticate] }, async (request: any) => {
    const { rows } = await fastify.pg.query(
      `SELECT p.*, pr.title as project_title 
       FROM payouts p 
       JOIN projects pr ON p.project_id = pr.id 
       WHERE p.user_id = $1 
       ORDER BY p.id DESC`,
      [request.user.id]
    );
    return rows;
  });
}
