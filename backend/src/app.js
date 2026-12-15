import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';

import authRoutes from './routes/auth.routes.js';
import tutoriasRoutes from './routes/tutorias.routes.js';
import { logger } from './middleware/logger.js';
import { notFound } from './middleware/notFound.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();

// Orígenes permitidos (separados por coma en .env)
const origenes = (process.env.CORS_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

app.use(logger);
app.use(express.json({ limit: '100kb' }));
app.use(cors({
    origin: origenes,
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.get('/api/health', (_req, res) => {
    const estados = ['desconectado', 'conectado', 'conectando', 'desconectando'];
    res.json({
        ok: true,
        servicio: 'tutorias-laguna',
        mongo: estados[mongoose.connection.readyState] ?? 'desconocido',
        uptime: Math.round(process.uptime()),
    });
});

app.use('/api/auth', authRoutes);
app.use('/api/tutorias', tutoriasRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
