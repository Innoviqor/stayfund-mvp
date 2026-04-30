import { FastifyInstance } from 'fastify';
import fastifyPostgres from '@fastify/postgres';

export const registerDatabase = async (fastify: FastifyInstance) => {
  fastify.register(fastifyPostgres, {
    connectionString: process.env.DATABASE_URL || 'postgres://stayfund:stayfund@localhost:5432/stayfund',
  });
};
