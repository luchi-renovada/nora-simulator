import express, { Application } from 'express';
import dotenv from 'dotenv';
import { requestLogger } from './middleware/request-logger';
import { errorHandler } from './middleware/error-handler';
import routes from './routes';
import { logger } from './utils/logger';

// Cargar variables de entorno
dotenv.config();

import cors from 'cors';

const app: Application = express();
const PORT = process.env.PORT || 3000;

// Middlewares globales
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use(requestLogger);

// Rutas
app.use('/api', routes);

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Manejo de errores (debe ir al final)
app.use(errorHandler);

// Start Scheduler
import { startScheduler } from './cron/scheduler';
startScheduler();

// Iniciar servidor
app.listen(PORT, () => {
    logger.info(`Servidor NORA iniciado en puerto ${PORT}`);
    logger.info(`Ambiente: ${process.env.NODE_ENV || 'development'}`);
});
