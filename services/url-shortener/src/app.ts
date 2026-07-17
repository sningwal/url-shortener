import express, {request} from "express";
import cors from "cors";
import dotenv from "dotenv";
import { globalErrorHandler } from "./middlewares/error.middleware";
import { client } from "./observability/metrics/metrics";
import { metricsMiddleware } from "./middlewares/metrics.middleware";
import routes from "./routes/index";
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

app.get("/", (_, res) => {
    res.json({
        message: "Welcome to URL Shortener API",
    });
});

// Metrics endpoint for Prometheus
app.get('/metrics', async (req, res) => {
    res.set('Content-Type', client.register.contentType);
    res.end(await client.register.metrics());
});


// Shorten URL endpoint
app.use('/',routes);

// Global error handler
app.use(globalErrorHandler);

export default app;
