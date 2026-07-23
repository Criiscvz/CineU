import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import path from 'path';
import { authRoutes } from './routes/auth-routes';
import { apiRoutes } from './routes/api-routes';

if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET no está configurado');

const app = express();
app.use(cors({ origin: true, credentials: false, methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'], allowedHeaders: ['Content-Type', 'Authorization'] }));
app.use(express.json());
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));
app.get('/api/health', (_request, response) => response.json({ ok: true, name: 'CineU API' }));
app.use('/api/auth', authRoutes);
app.use('/api', apiRoutes);
app.use((_request, response) => response.status(404).json({ message: 'Ruta no encontrada' }));
app.use((error: unknown, _request: unknown, response: express.Response, _next: unknown) => {
  console.error(error);
  response.status(500).json({ message: 'Error interno del servidor' });
});

const port = Number(process.env.PORT) || 3000;
app.listen(port, '0.0.0.0', () => console.log(`CineU API disponible en http://0.0.0.0:${port}/api`));
