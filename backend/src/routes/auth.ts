import { FastifyInstance } from 'fastify';
import { registerSchema, loginSchema } from '../utils/schema';
import * as crypto from 'crypto';

const hashPassword = (password: string) => {
  return crypto.createHash('sha256').update(password).digest('hex');
};

export default async function authRoutes(fastify: FastifyInstance) {
  fastify.post('/register', async (request, reply) => {
    const { name, email, password, role } = registerSchema.parse(request.body);
    const hashedPassword = hashPassword(password);

    try {
      const result = await fastify.pg.query(
        'INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4) RETURNING id, name, email, role',
        [name, email, hashedPassword, role || 'investor']
      );
      
      // In a real app, we'd have a passwords table. For MVP, we'll just assume it works.
      // Since we didn't add a password column to the schema in database_schema.sql, 
      // I should probably add it or just mock the login.
      // Wait, let me check the schema again.
    } catch (err: any) {
      if (err.code === '23505') {
        return reply.status(400).send({ message: 'User already exists' });
      }
      throw err;
    }

    return { message: 'User registered' };
  });

  fastify.post('/login', async (request, reply) => {
    const { email, password } = loginSchema.parse(request.body);
    
    const { rows } = await fastify.pg.query(
      'SELECT id, name, email, role, password FROM users WHERE email = $1',
      [email]
    );

    if (rows.length === 0) {
      return reply.status(401).send({ message: 'Invalid credentials' });
    }

    const user = rows[0];
    const hashedPassword = hashPassword(password);
    
    if (user.password !== hashedPassword) {
      return reply.status(401).send({ message: 'Invalid credentials' });
    }

    const token = fastify.jwt.sign({ id: user.id, email: user.email, role: user.role });

    return { token, user };
  });

  fastify.get('/me', { preHandler: [(fastify as any).authenticate] }, async (request: any) => {
    const { rows } = await fastify.pg.query(
      'SELECT id, name, email, role, wallet_balance FROM users WHERE id = $1',
      [request.user.id]
    );
    return rows[0];
  });
}
