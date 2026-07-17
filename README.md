# URL Shortener Service

A production-grade distributed URL shortening service with real-time analytics, built with TypeScript, Express.js, and event-driven architecture. Features Redis caching for high-performance redirects, MongoDB for persistence, Apache Kafka for event streaming, and comprehensive observability with Prometheus, Grafana, and Loki — entire stack runs with a single `docker-compose up`.

## Architecture Overview

```
[Client Request]
        │
        ▼
[URL Shortener Service :9000]
        │
    ┌───┴──────────────────────────┐
    │                              │
[Redis Cache]              [MongoDB URLs]
│                              │
│ - Fast lookups              │ - URL persistence
│ - TTL-based expiry         │ - Outbox pattern
│ - Cache-aside strategy      │
│                              │
    └──────────────────────────┘
                │
                ▼
        [Kafka Producer]
                │
                ▼
        [Apache Kafka]
                │
                ▼
        [Analytics Service :9001]
                │
    ┌───────────┴───────────┐
    │                       │
[Click Processing]    [GeoIP Lookup]
│                       │
│ - Event consumption    │ - MaxMind DB
│ - Analytics storage    │ - Location data
│ - DLQ handling         │
│                       │
    └───────────────────┘
                │
                ▼
        [MongoDB Analytics]
                │
                ▼
        [Grafana Dashboard]
```

### Cache Flow (Redis + MongoDB)

```
URL REDIRECTION FLOW:
─────────────────────

Client → API → Redis [HIT] → Response ✅ (Fast path)
   │
   └─→ Redis [MISS] → MongoDB → Redis Cache → Response

URL CREATION FLOW:
──────────────────

Client → API → MongoDB (Create URL) → Redis Cache → Response
         │
         └─→ Kafka Producer → Kafka → Analytics Service
```

## Tech Stack

| Layer | Technology | Purpose |
|-------|------------|---------|
| **Runtime** | Node.js 18+ + TypeScript | Type-safe JavaScript execution |
| **Web Framework** | Express.js 5.1.0 | REST API, middleware |
| **Database** | MongoDB | URL persistence, analytics storage |
| **Cache** | Redis 7 (Alpine) | High-performance URL lookups |
| **Message Broker** | Apache Kafka 7.5.0 | Event streaming, decoupling |
| **Observability** | Pino + pino-loki | Structured logging |
| **Metrics** | prom-client | Prometheus metrics |
| **Monitoring** | Prometheus | Time-series database |
| **Visualization** | Grafana | Real-time dashboards |
| **GeoIP** | MaxMind | Location analytics |
| **Validation** | Zod +
| **Containerization** | Docker + Docker Compose | One-command setup |

## Project Structure

```
url-shortner-js/
├── docker-compose.yml                    # Infrastructure services
├── prometheus.yml                        # Prometheus configuration
├── loki-config.yaml                     # Loki configuration
├── grafana-dashboard.json               # Grafana dashboard
├── grafana-datasources.yml              # Grafana datasources
├── grafana-dashboard-provisioning.yml   # Dashboard provisioning
└── services/
    ├── url-shortener/                   # URL shortening service
    │   ├── src/
    │   │   ├── config/                  # Configuration files
    │   │   │   ├── env.ts
    │   │   │   └── mongodb.ts
    │   │   ├── controllers/             # Route controllers
    │   │   │   ├── urlController.ts
    │   │   │   └── healthController.ts
    │   │   ├── kafka/                   # Kafka producer
    │   │   │   └── kafkaProducer.ts
    │   │   ├── middlewares/             # Express middlewares
    │   │   │   ├── errorHandler.ts
    │   │   │   ├── requestLogger.ts
    │   │   │   └── rateLimiter.ts
    │   │   ├── models/                  # MongoDB models
    │   │   │   ├── Url.ts
    │   │   │   └── Outbox.ts
    │   │   ├── observability/           # Logging & metrics
    │   │   │   ├── logging/
    │   │   │   │   └── logger.ts
    │   │   │   └── metrics/
    │   │   │       └── prometheus.ts
    │   │   ├── repositories/            # Data access layer
    │   │   │   ├── urlRepository.ts
    │   │   │   └── outboxRepository.ts
    │   │   ├── routes/                  # API routes
    │   │   │   ├── urlRoutes.ts
    │   │   │   └── healthRoutes.ts
    │   │   ├── services/                # Business logic
    │   │   │   ├── urlService.ts
    │   │   │   └── cacheService.ts
    │   │   ├── workers/                 # Background workers
    │   │   │   └── outboxProcessor.ts
    │   │   ├── validation-rules/        # Request validation
    │   │   │   └── urlValidator.ts
    │   │   ├── types/                   # TypeScript types
    │   │   ├── utils/                   # Utility functions
    │   │   ├── app.ts
    │   │   └── url-shortener-service.ts
    │   ├── package.json
    │   ├── tsconfig.json
    │   └── nodemon.json
    └── analytics/                       # Analytics service
        ├── src/
        │   ├── config/                  # Configuration files
        │   │   ├── env.ts
        │   │   └── mongodb.ts
        │   ├── middlewares/             # Express middlewares
        │   │   ├── errorHandler.ts
        │   │   └── requestLogger.ts
        │   ├── models/                  # MongoDB models
        │   │   └── ClickEvent.ts
        │   ├── services/                # Business logic
        │   │   ├── analyticsService.ts
        │   │   └── geoService.ts
        │   ├── utils/                   # Utility functions
        │   │   ├── logger.ts
        │   │   └── geo.ts
        │   ├── workers/                 # Kafka consumers
        │   │   ├── consumerWorker.ts
        │   │   └── dlqWorker.ts
        │   ├── types/                   # TypeScript types
        │   ├── resources/               # GeoIP database
        │   ├── app.ts
        │   └── analytics-server.ts
        ├── package.json
        ├── tsconfig.json
        └── nodemon.json
```

## Prerequisites

- **Docker Desktop** — free for personal use (Windows, Mac, Linux)
- **Node.js 18+** (for local development without Docker)
- **npm or yarn** (for local development without Docker)

That's it. Docker handles Node.js, Redis, Kafka, MongoDB, Prometheus, and Grafana — no manual installs needed.

## Quick Start

### 1. Clone the repo

```bash
git clone https://github.com/your-username/url-shortner-js.git
cd url-shortner-js
```

### 2. Start the Infrastructure

Start the entire stack (URL Shortener, Analytics, Redis, Kafka, MongoDB, Prometheus, Grafana, Loki) using Docker Compose:

```bash
docker-compose up -d
```

### 3. Install Dependencies

```bash
cd services/url-shortener
npm install

cd ../analytics
npm install
```

### 4. Start Application Services

#### URL Shortener Service

```bash
cd services/url-shortener
npm run dev
```

#### Analytics Service

```bash
cd services/analytics
npm run dev
```

### 5. Verify the Service

Once all services are running, you can access:

- **URL Shortener API**: http://localhost:9000
- **Analytics API**: http://localhost:9001
- **Prometheus**: http://localhost:9090
- **Grafana**: http://localhost:3000 (login: admin / admin)
- **Loki**: http://localhost:3100

## API Usage

### Create Shortened URL

```bash
curl -X POST http://localhost:9000/api/shorten \
  -H "Content-Type: application/json" \
  -d '{
    "originalUrl": "https://example.com/very-long-url"
  }'
```

**Response:**

```json
{
  "shortCode": "abc123",
  "shortUrl": "http://localhost:9000/abc123",
  "originalUrl": "https://example.com/very-long-url"
}
```

### Redirect to Original URL

```bash
curl -L http://localhost:9000/abc123
```

This will redirect to the original URL with a 302 status code.

### Get URL Details

```bash
curl http://localhost:9000/api/urls/abc123
```

**Response:**

```json
{
  "shortCode": "abc123",
  "originalUrl": "https://example.com/very-long-url",
  "createdAt": "2024-01-01T00:00:00.000Z",
  "clicks": 42
}
```

### Get Analytics

```bash
curl http://localhost:9001/api/analytics/abc123
```

**Response:**

```json
{
  "shortCode": "abc123",
  "totalClicks": 42,
  "uniqueVisitors": 35,
  "topCountries": [
    { "country": "US", "count": 20 },
    { "country": "IN", "count": 15 }
  ],
  "topReferrers": [
    { "referrer": "google.com", "count": 10 }
  ]
}
```

[//]: # (### Get Click Events)

[//]: # ()
[//]: # (```bash)

[//]: # (curl http://localhost:9001/api/analytics/abc123/clicks)

[//]: # (```)

## Environment Variables

Configure the service via environment variables or `.env` files:

### URL Shortener Service (.env)

```bash
# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/url-shortener

# Redis Configuration
REDIS_HOST=localhost
REDIS_PORT=6379

# Kafka Configuration
KAFKA_BROKERS=localhost:9092

# Service Configuration
PORT=9000
```

### Analytics Service (.env)

```bash
# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/analytics

# Kafka Configuration
KAFKA_BROKERS=localhost:9092
KAFKA_CONSUMER_GROUP=analytics-group
KAFKA_TOPIC=click-events
KAFKA_DLQ_TOPIC=click-events-dlq

# Loki Configuration
LOKI_URL=http://localhost:3100

# Service Configuration
PORT=9001
```

Service names like `redis`, `kafka`, `mongodb` are used as hostnames — Docker's internal DNS resolves them automatically between containers.

## Key Engineering Decisions

### Cache-Aside Strategy with Redis

The URL shortener uses a cache-aside pattern for optimal performance:

- **Read Path**: Check Redis first → Cache HIT returns immediately → Cache MISS falls back to MongoDB → Populate Redis
- **Write Path**: Write to MongoDB → Invalidate/Update Redis cache
- **TTL**: Cache entries expire automatically to prevent stale data

**Benefits:**
- Sub-millisecond response times for cached URLs
- Reduced MongoDB load for popular URLs
- Automatic cache eviction prevents memory bloat

### Event-Driven Architecture with Kafka

Services communicate asynchronously via Kafka:

- **URL Shortener** publishes click events to Kafka
- **Analytics Service** consumes events for processing
- **Outbox Pattern** ensures reliable event publishing
- **Dead Letter Queue (DLQ)** handles failed events

**Benefits:**
- Services are decoupled and can scale independently
- Analytics processing doesn't block URL redirection
- Fault tolerance with DLQ for failed events
- Replay capability for event streams

### Outbox Pattern for Reliability

The URL短ener uses the outbox pattern to ensure reliable event publishing:

1. Write URL to MongoDB
2. Write event to outbox table in same transaction
3. Background worker polls outbox and publishes to Kafka
4. Delete from outbox after successful publish

**Benefits:**
- Exactly-once semantics for event publishing
- No lost events during service failures
- Transactional consistency between URL creation and event publishing

### GeoIP Analytics

The analytics service uses MaxMind GeoIP database for location-based insights:

- IP address → Country/City resolution
- Enables geographic analytics
- Stored in MongoDB for aggregation

## Monitoring

### Prometheus Metrics

The service exposes metrics at `/metrics`:

- `http_requests_total` — Total HTTP requests
- `http_request_duration_seconds` — Request latency
- `cache_hits_total` — Redis cache hits
- `cache_misses_total` — Redis cache misses
- `kafka_messages_published_total` — Kafka messages published
- `kafka_messages_consumed_total` — Kafka messages consumed

### Grafana Dashboards

Pre-configured dashboards include:

- **Request Metrics**: Requests per second by endpoint
- **Cache Performance**: Hit rate, miss rate, latency
- **Kafka Metrics**: Message throughput, consumer lag
- **System Performance**: CPU, memory, disk usage
- **Analytics**: Click trends, geographic distribution

Access at http://localhost:3000 (login: admin / admin)

### Loki Logs

Structured logs are sent to Loki for centralized logging:

- Request/response logs with correlation IDs
- Error logs with stack traces
- Kafka event logs
- Performance logs

Access at http://localhost:3100

## Production Build

For production, build the TypeScript code first:

```bash
cd services/url-shortener
npm run build
npm start

cd services/analytics
npm run build
npm start
```

## Useful Docker Commands

```bash
docker-compose up -d              # Start everything in background
docker-compose logs -f            # View all logs
docker-compose logs url-shortener # View specific service logs
docker-compose down               # Stop everything
docker-compose down -v            # Stop + delete volumes (full reset)
docker-compose ps                 # Check running containers
docker-compose restart redis      # Restart a specific service
docker-compose exec redis redis-cli # Execute command in container
```

## RAM Usage

| Service | Memory |
|---------|--------|
| URL Shortener (Node.js) | ~150MB |
| Analytics (Node.js) | ~150MB |
| Redis | ~50MB |
| Kafka | ~500MB |
| Zookeeper | ~200MB |
| MongoDB | ~500MB |
| Prometheus | ~150MB |
| Grafana | ~150MB |
| Loki | ~100MB |
| **Total** | **~1.9GB** |

Runs comfortably on any machine with 4GB+ RAM.

## Cost

$0. Every component is open source and runs locally.

| Component | License             | Cost |
|-----------|---------------------|------|
| Docker Desktop | Free (personal use) | $0 |
| Node.js | MIT                 | $0 |
| TypeScript | Apache 2.0          | $0 |
| Express.js | MIT                 | $0 |
| MongoDB | cloud (free)        | $0 |
| Redis | BSD                 | $0 |
| Apache Kafka | Apache 2.0          | $0 |
| Prometheus | Apache 2.0          | $0 |
| Grafana | AGPL                | $0 |
| Loki | AGPL                | $0 |

## Troubleshooting

### Kafka Connection Issues

- Ensure Kafka and Zookeeper are running: `docker-compose ps`
- Check Kafka logs: `docker-compose logs kafka`
- Verify broker configuration in `.env`

### Redis Connection Issues

- Verify Redis is running: `docker-compose ps redis`
- Test Redis connection: `docker-compose exec redis redis-cli ping`
- Check Redis logs: `docker-compose logs redis`

### MongoDB Connection Issues

- Ensure MongoDB is accessible at the configured URI
- Check connection string in `.env` files
- Verify MongoDB is running: `docker-compose ps`

### Port Conflicts

If ports are already in use, modify them in `docker-compose.yml`:

```yaml
ports:
  - "9001:9000"  # Change host port
```

## License

ISC

## Author

Sandeep Ningwal
