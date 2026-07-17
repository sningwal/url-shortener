import client from 'prom-client';

// Enable default metrics (CPU, memory, HTTP, etc.)
const collectDefaultMetrics = client.collectDefaultMetrics;
collectDefaultMetrics({ register: client.register });

// Custom business metrics
export const urlShortenCounter = new client.Counter({
  name: 'url_shorten_total',
  help: 'Total number of URL shorten operations',
  labelNames: ['status'] // success, error, duplicate
});

export const urlRedirectCounter = new client.Counter({
  name: 'url_redirect_total',
  help: 'Total number of URL redirect operations',
  labelNames: ['status'] // success, not_found, inactive
});

export const httpRequestDuration = new client.Histogram({
  name: 'http_request_duration_seconds',
  help: 'HTTP request duration in seconds',
  labelNames: ['method', 'route', 'status_code'],
  buckets: [0.001, 0.005, 0.01, 0.05, 0.1, 0.5, 1, 5]
});


export const activeConnections = new client.Gauge({
  name: 'active_connections',
  help: 'Number of active connections'
});


export { client };
