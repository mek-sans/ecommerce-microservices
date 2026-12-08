import crypto from 'node:crypto';
import pino from 'pino';
import pinoHttp from 'pino-http';

const serviceName = process.env.SERVICE_NAME || 'payment-service';
const logLevel = process.env.LOG_LEVEL || 'info';
const lokiHost = process.env.LOKI_HOST;

function buildLogger() {
  const baseConfig = {
    level: logLevel,
    base: { service: serviceName },
    timestamp: pino.stdTimeFunctions.isoTime
  };

  if (!lokiHost) {
    return pino(baseConfig);
  }

  return pino({
    ...baseConfig,
    transport: {
      targets: [
        { target: 'pino/file', options: { destination: 1 }, level: logLevel },
        {
          target: 'pino-loki',
          level: logLevel,
          options: {
            batching: true,
            interval: 5,
            host: lokiHost,
            labels: { service: serviceName },
            ...(process.env.LOKI_USER && process.env.LOKI_TOKEN
              ? {
                  basicAuth: {
                    username: process.env.LOKI_USER,
                    password: process.env.LOKI_TOKEN
                  }
                }
              : {})
          }
        }
      ]
    }
  });
}

export const logger = buildLogger();

export const httpLogger = pinoHttp({
  logger,
  genReqId: (req, res) => {
    const existing = req.headers['x-request-id'];
    const id = existing && typeof existing === 'string' ? existing : crypto.randomUUID();
    res.setHeader('x-request-id', id);
    return id;
  },
  customProps: (req) => ({
    request_id: req.id
  })
});
