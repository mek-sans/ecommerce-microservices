import { createApp } from './app.js';
import { initDb } from './db.js';
import { logger } from './logger.js';
import { startMetricsPush } from './metrics.js';

const port = Number(process.env.PORT || 8002);

async function startWithRetry(retries = 10, delayMs = 2000) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      await initDb();
      const app = createApp();
      app.listen(port, () => {
        logger.info({ port }, 'product-service listening');
        startMetricsPush();
      });
      return;
    } catch (err) {
      logger.warn({ attempt, err: err.message }, 'Waiting for PostgreSQL...');
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
  logger.error('Failed to initialize product-service database after retries');
  process.exit(1);
}

startWithRetry();
