import pino from 'pino';
import env from 'dotenv';
env.config();
const isDevelopment = process.env.NODE_ENV !== 'production';

const logger = pino({
  level: process.env.LOG_LEVEL || 'info',
  formatters: {
    level: (label) => {
      return { level: label };
    },
  },
  timestamp: pino.stdTimeFunctions.isoTime,
  serializers: {
    err: pino.stdSerializers.err,
    req: pino.stdSerializers.req,
    res: pino.stdSerializers.res,
  },
  // Loki labels for efficient querying
  base: {
    service: 'url-shortener',
    environment: process.env.NODE_ENV || 'development',
  },
}, isDevelopment ? pino.transport({
  target: 'pino-pretty',
  options: {
    colorize: true,
    translateTime: 'HH:MM:ss Z',
    ignore: 'pid,hostname',
  },
}) : pino.transport({
  target: 'pino-loki',
  options: {
    host: process.env.LOKI_HOST || 'http://loki:3100',
    labels: {
      service: 'url-shortener',
      environment: process.env.NODE_ENV || 'production',
    },
    replaceTimestamp: true,
    batching: true,
    interval: 5,
  },
}));

export default logger;
