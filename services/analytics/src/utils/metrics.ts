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

export const dbOperationDuration = new client.Histogram({
  name: 'db_operation_duration_seconds',
  help: 'Database operation duration in seconds',
  labelNames: ['operation', 'collection'],
  buckets: [0.001, 0.005, 0.01, 0.05, 0.1, 0.5, 1, 5]
});

export const activeConnections = new client.Gauge({
  name: 'active_connections',
  help: 'Number of active connections'
});

export const clickAnalyticsCounter = new client.Counter({
  name: 'click_analytics_total',
  help: 'Total number of click analytics saved',
  labelNames: ['status'] // success, error
});

export const duplicateMessageCounter = new client.Counter({
  name: 'kafka_duplicate_messages_total',
  help: 'Total number of duplicate Kafka messages detected',
  labelNames: ['topic']
});

export { client };
