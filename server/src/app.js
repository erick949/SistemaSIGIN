import Fastify from 'fastify';
import cors from '@fastify/cors';
import jwt from '@fastify/jwt';
import fp from 'fastify-plugin';

import db from './db/index.js';
import authPlugin from './plugins/auth.js';
import usuariosRoutes from './routes/usuarios.routes.js';
import productosRoutes from './routes/productos.routes.js';
import ventasRoutes from './routes/ventas.routes.js';
import reportesRoutes from './routes/reportes.routes.js';

export async function buildApp() {
  const app = Fastify({ logger: true });

  // Expone la conexión a la base de datos como fastify.db en todas las rutas.
  app.register(fp(async (instance) => instance.decorate('db', db)));

  await app.register(cors, {
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    credentials: true
  });

  // El cliente distingue access/refresh por el campo `type` del payload, así
  // que ambos se firman/verifican con el mismo secreto de @fastify/jwt.
  await app.register(jwt, {
    secret: process.env.JWT_ACCESS_SECRET || 'dev-secret-access'
  });

  await app.register(authPlugin);

  // Todas las rutas del cliente cuelgan de /api (ver VITE_API_URL en .env.example).
  await app.register(
    async (api) => {
      await api.register(usuariosRoutes);
      await api.register(productosRoutes);
      await api.register(ventasRoutes);
      await api.register(reportesRoutes);
    },
    { prefix: '/api' }
  );

  app.get('/health', async () => ({ status: 'ok' }));

  app.setErrorHandler((error, request, reply) => {
    request.log.error(error);
    const status = error.statusCode || 500;
    reply.code(status).send({ detail: error.message || 'Error interno del servidor.' });
  });

  return app;
}

export default buildApp;
