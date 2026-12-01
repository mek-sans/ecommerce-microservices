import crypto from 'node:crypto';
import pino from 'pino';
import pinoHttp from 'pino-http';

const serviceName = process.env.SERVICE_NAME || 'payment-service';

export const logger = pino({
  level: process.env.LOG_LEVEL || 'info',
  base: { service: serviceName },
  timestamp: pino.stdTimeFunctions.isoTime
});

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
