import { FastifyInstance } from 'fastify';
import { projectSchema } from '../utils/schema';

export default async function projectRoutes(fastify: FastifyInstance) {
  // Public: browse projects
  fastify.get('/', async (request, reply) => {
    const { rows } = await fastify.pg.query(
      'SELECT * FROM projects WHERE status != \'draft\' ORDER BY created_at DESC'
    );
    return rows;
  });

  // Public: project detail
  fastify.get('/:id', async (request: any, reply) => {
    const { id } = request.params;
    const { rows } = await fastify.pg.query(
      'SELECT * FROM projects WHERE id = $1',
      [id]
    );
    if (rows.length === 0) {
      return reply.status(404).send({ message: 'Project not found' });
    }
    return rows[0];
  });

  // Operator: create project
  fastify.post('/', { preHandler: [(fastify as any).authenticate] }, async (request: any, reply) => {
    if (request.user.role !== 'operator' && request.user.role !== 'admin') {
      return reply.status(403).send({ message: 'Only operators can create projects' });
    }

    const data = projectSchema.parse(request.body);
    const projected_profit = data.projected_revenue - data.projected_expenses;

    const { rows } = await fastify.pg.query(
      `INSERT INTO projects (
        title, location, description, monthly_rent, 
        projected_revenue, projected_expenses, projected_profit, 
        funding_goal, operator_id, status
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING *`,
      [
        data.title, data.location, data.description, data.monthly_rent,
        data.projected_revenue, data.projected_expenses, projected_profit,
        data.funding_goal, request.user.id, 'pending_approval'
      ]
    );

    return rows[0];
  });

  // Admin: approve/reject project
  fastify.post('/:id/approve', { preHandler: [(fastify as any).authenticate] }, async (request: any, reply) => {
    if (request.user.role !== 'admin') {
      return reply.status(403).send({ message: 'Only admins can approve projects' });
    }

    const { id } = request.params;
    const { status } = request.body as { status: 'live' | 'closed' };

    const { rows } = await fastify.pg.query(
      'UPDATE projects SET status = $1 WHERE id = $2 RETURNING *',
      [status || 'live', id]
    );

    if (rows.length === 0) {
      return reply.status(404).send({ message: 'Project not found' });
    }

    return rows[0];
  });
}
