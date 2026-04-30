import { FastifyInstance } from 'fastify';
import { investSchema } from '../utils/schema';

export default async function investmentRoutes(fastify: FastifyInstance) {
  fastify.post('/', { preHandler: [(fastify as any).authenticate] }, async (request: any, reply) => {
    const { project_id, amount } = investSchema.parse(request.body);
    const user_id = request.user.id;

    const client = await fastify.pg.connect();
    try {
      await client.query('BEGIN');

      // 1. Get project and user
      const { rows: projectRows } = await client.query(
        'SELECT * FROM projects WHERE id = $1 FOR UPDATE',
        [project_id]
      );
      const project = projectRows[0];

      if (!project) throw new Error('Project not found');
      if (project.status !== 'live') throw new Error('Project is not open for investment');

      const { rows: userRows } = await client.query(
        'SELECT wallet_balance FROM users WHERE id = $1 FOR UPDATE',
        [user_id]
      );
      const user = userRows[0];

      if (user.wallet_balance < amount) throw new Error('Insufficient wallet balance');

      // 2. Check if funding goal is exceeded
      const remaining = project.funding_goal - project.funding_raised;
      if (amount > remaining) throw new Error(`Investment exceeds remaining goal. Max allowed: ${remaining}`);

      // 3. Calculate ownership
      const ownership_percentage = amount / project.funding_goal;

      // 4. Create investment
      await client.query(
        'INSERT INTO investments (user_id, project_id, amount, ownership_percentage) VALUES ($1, $2, $3, $4)',
        [user_id, project_id, amount, ownership_percentage]
      );

      // 5. Update project
      const new_funding_raised = Number(project.funding_raised) + amount;
      const new_status = new_funding_raised >= project.funding_goal ? 'funded' : 'live';
      
      await client.query(
        'UPDATE projects SET funding_raised = $1, status = $2 WHERE id = $3',
        [new_funding_raised, new_status, project_id]
      );

      // 6. Update user balance
      await client.query(
        'UPDATE users SET wallet_balance = wallet_balance - $1 WHERE id = $2',
        [amount, user_id]
      );

      // 7. Record transaction
      await client.query(
        'INSERT INTO transactions (user_id, amount, type, status) VALUES ($1, $2, $3, $4)',
        [user_id, amount, 'investment', 'completed']
      );

      await client.query('COMMIT');
      return { message: 'Investment successful', ownership_percentage };
    } catch (err: any) {
      await client.query('ROLLBACK');
      return reply.status(400).send({ message: err.message });
    } finally {
      client.release();
    }
  });

  fastify.get('/my-investments', { preHandler: [(fastify as any).authenticate] }, async (request: any) => {
    const { rows } = await fastify.pg.query(
      `SELECT i.*, p.title as project_title, p.location as project_location 
       FROM investments i 
       JOIN projects p ON i.project_id = p.id 
       WHERE i.user_id = $1`,
      [request.user.id]
    );
    return rows;
  });
}
