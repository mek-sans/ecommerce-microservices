import client from 'prom-client';
import { pushTimeseries } from 'prometheus-remote-write';
import { logger } from './logger.js';

const serviceName = process.env.SERVICE_NAME || 'payment-service';
const register = new client.Registry();
register.setDefaultLabels({ service: serviceName });
client.collectDefaultMetrics({ register });

const httpRequestsTotal = new client.Counter({
  name: 'http_requests_total',
  help: 'Total number of HTTP requests',
  labelNames: ['method', 'route', 'status_code'],
  registers: [register]
});

const httpRequestDuration = new client.Histogram({
  name: 'http_request_duration_seconds',
  help: 'HTTP request duration in seconds',
  labelNames: ['method', 'route', 'status_code'],
  buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5],
  registers: [register]
});

export function metricsMiddleware(req, res, next) {
  if (req.path === '/metrics') return next();
  const start = process.hrtime.bigint();
  res.on('finish', () => {
    const durationSec = Number(process.hrtime.bigint() - start) / 1e9;
    const route = req.route?.path ? `${req.baseUrl || ''}${req.route.path}` : req.path;
    const labels = {
      method: req.method,
      route,
      status_code: String(res.statusCode)
    };
    httpRequestsTotal.inc(labels);
    httpRequestDuration.observe(labels, durationSec);
  });
  return next();
}

export async function metricsHandler(_req, res) {
  res.set('Content-Type', register.contentType);
  res.end(await register.metrics());
}

export function startMetricsPush(intervalMs = 15000) {
  const url = process.env.PROM_URL;
  if (!url) return null;

  const push = async () => {
    try {
      const now = Date.now();
      const metrics = await register.getMetricsAsJSON();
      const timeseries = [{ labels: { __name__: 'up' }, samples: [{ value: 1, timestamp: now }] }];

      for (const m of metrics) {
        for (const v of m.values || []) {
          if (typeof v.value !== 'number' || !Number.isFinite(v.value)) continue;
          const labels = { __name__: v.metricName || m.name };
          for (const [k, val] of Object.entries(v.labels || {})) {
            labels[k] = String(val);
          }
          timeseries.push({ labels, samples: [{ value: v.value, timestamp: now }] });
        }
      }

      const result = await pushTimeseries(timeseries, {
        url,
        fetch: globalThis.fetch,
        labels: { service: serviceName, job: serviceName },
        auth:
          process.env.PROM_USER && process.env.PROM_TOKEN
            ? { username: process.env.PROM_USER, password: process.env.PROM_TOKEN }
            : undefined
      });
      if (result.status >= 400) {
        logger.warn({ status: result.status, err: result.errorMessage }, 'Prometheus remote_write failed');
      }
    } catch (err) {
      logger.warn({ err: err.message }, 'Prometheus remote_write error');
    }
  };

  push();
  return setInterval(push, intervalMs).unref();
}
