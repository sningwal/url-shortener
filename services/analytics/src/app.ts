import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { globalErrorHandler } from "./middlewares/error.middleware";
import { client } from "./utils/metrics";
import { metricsMiddleware } from "./middlewares/metrics.middleware";
dotenv.config();

const app = express();

app.use(
  cors({
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
  })
);
app.use(express.json());
app.use(metricsMiddleware);


// Metrics endpoint for Prometheus (must be before /:slug)
app.get('/metrics', async (req, res) => {
  res.set('Content-Type', client.register.contentType);
  res.end(await client.register.metrics());
});


app.get("/", (_, res) => {
    res.json({
        message: "Welcome to URL Shortener Analytics API",
    });
});

// Global error handler (MUST be after all routes)

// Global error handler
app.use(globalErrorHandler);

export default app;
