import express from 'express';
import swaggerUi from 'swagger-ui-express';
import { checkDb } from './db.js';
import { httpLogger, logger } from './logger.js';
import { metricsHandler, metricsMiddleware } from './metrics.js';
import paymentsRouter from './routes/payments.js';
import { swaggerSpec } from './swagger.js';

export function createApp() {
  const app = express();
  app.use(express.json());
  app.use(httpLogger);
  app.use(metricsMiddleware);

  app.get('/health', async (_req, res) => {
    try {
      await checkDb();
      return res.status(200).json({ status: 'ok', service: 'payment-service', db: 'connected' });
    } catch (err) {
      logger.error({ err }, 'Health check failed');
      return res.status(503).json({ status: 'error', service: 'payment-service', db: 'disconnected' });
    }
  });

  app.get('/metrics', metricsHandler);
  app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
  app.use('/payments', paymentsRouter);

  app.use((err, req, res, _next) => {
    const log = req.log || logger;
    log.error({ err, request_id: req.id }, 'Unhandled error in payment-service');
    res.status(500).json({ error: 'Internal server error' });
  });

  return app;
}
