import Fastify from 'fastify';
import cors from '@fastify/cors';
import fastifyStatic from '@fastify/static';
import path from 'path';
import authPlugin from './plugins/auth';
import { registerDatabase } from './config/database';
import authRoutes from './routes/auth';
import projectRoutes from './routes/projects';
import investmentRoutes from './routes/investments';
import distributionRoutes from './routes/distributions';

const buildApp = async () => {
  const fastify = Fastify({
    logger: true,
  });

  await fastify.register(cors, {
    origin: '*',
  });

  await registerDatabase(fastify);
  await fastify.register(authPlugin);

  // API Routes
  const apiPrefix = '/api';
  await fastify.register(authRoutes, { prefix: `${apiPrefix}/auth` });
  await fastify.register(projectRoutes, { prefix: `${apiPrefix}/projects` });
  await fastify.register(investmentRoutes, { prefix: `${apiPrefix}/investments` });
  await fastify.register(distributionRoutes, { prefix: `${apiPrefix}/distributions` });

  fastify.get(`${apiPrefix}/health`, async () => {
    return { status: 'ok' };
  });

  // Serve static files
  await fastify.register(fastifyStatic, {
    root: path.join(__dirname, '../../frontend/dist'),
    prefix: '/',
    wildcard: false,
  });

  // Handle client-side routing
  fastify.get('/*', async (request, reply) => {
    if (request.url.startsWith('/api')) {
      return reply.status(404).send({ error: 'API route not found' });
    }
    return reply.sendFile('index.html');
  });

  return fastify;
};

export default buildApp;
