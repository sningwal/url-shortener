import { Request, Response, NextFunction } from 'express';
import { httpRequestDuration,activeConnections } from '../observability/metrics/metrics';

export const metricsMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const start = Date.now();
    activeConnections.inc();
  res.on('finish', () => {
    const duration = Date.now() - start;
    const route = req.route ? req.route.path : req.path;
    httpRequestDuration.observe(
      {
        method: req.method,
        route: route,
        status_code: res.statusCode
      },
      duration / 1000 // Convert to seconds
    );
    activeConnections.dec();
  });
  
  next();
};
