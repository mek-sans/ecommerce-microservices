# Spec: E-Commerce Microservices Platform — V1

> **Source:** `DevOps_Project 2026.pdf` (CADT Y4 DevOps Project)
> **Team Size:** 4 Members (1 primary service + shared DevOps/observability ownership per member)
> **Status:** Approved — Ready for Phase 2 (Planning)

---

## Objective

Design, build, containerize, deploy, and observe an **E-Commerce** microservices application (**ShopFlow**) using **Node.js** and **Docker Compose**. The project demonstrates how 4 independent services communicate over REST with isolated databases, and how DevOps practices (Docker, GitHub Actions CI/CD, Docker Hub, cloud deployment, centralized logging, and metrics monitoring) support the full lifecycle.

### Intended Users & Problem Solved
- **Customers / End Users:** Register accounts, browse products, place orders, and record payments.
- **Evaluators / DevOps Engineers:** Verify independent service boundaries, database-per-service isolation, automated testing and Docker Hub image publishing via CI/CD, live cloud deployment, and end-to-end observability (logs + metrics).

### Capability Map (Service Boundaries & Team Ownership)

| Module ID | Responsibility | Owns Data | Depends On | Suggested Owner |
|---|---|---|---|---|
| `user-service` | User registration, profiles, and user lookup | `users` DB (PostgreSQL) | — | Member 1 |
| `product-service` | Product catalogue, pricing, and stock updates | `products` DB (PostgreSQL) | — | Member 2 |
| `payment-service` | Payment creation, status tracking, and records | `payments` DB (PostgreSQL) | — | Member 3 |
| `order-service` | Order creation, order history, and checkout orchestration | `orders` DB (PostgreSQL) | `user-service`, `product-service`, `payment-service` | Member 4 |

Build order: `user-service`, `product-service`, `payment-service` (parallel) → `order-service` → `docker-compose` & observability → `ci-cd` → `cloud-deploy`

---

## Tech Stack

*(Confirmed: E-commerce, Node.js, Docker Compose, GitHub Actions + Docker Hub, Swagger/Postman/curl for demo. Assumptions marked below.)*

- **Language & Runtime:** Node.js 20 LTS (JavaScript, ESM)
- **Web Framework:** Express 4 + `swagger-ui-express` (REST APIs + interactive API docs for demo)
- **Database & Client:** PostgreSQL 16 (one isolated DB container per service) + `pg` (`node-postgres`)
- **HTTP Client (Inter-Service):** Built-in `fetch` (Node 20 native) or `axios`
- **Testing & Linting:** `jest` + `supertest` (API/unit tests), `eslint` (linting)
- **Containerization:** Docker (multi-stage `Dockerfile` per service) + Docker Compose v2
- **CI/CD & Registry:** GitHub Actions (multi-arch `linux/amd64,linux/arm64` builds via QEMU/Buildx) → Docker Hub
- **Observability:**
  - **Metrics:** `prom-client` (`/metrics` endpoint) + Prometheus + Grafana + cAdvisor (container CPU/memory)
  - **Centralized Logging:** `pino` + `pino-http` (structured JSON logs with `x-request-id`) → Promtail → Grafana Loki → Grafana
- **Cloud Hosting (Target):** Render.com (4 Free Web Services from Docker Hub images) + Neon.tech (4 isolated PostgreSQL databases) — 100% free, no credit card; GitHub Codespaces for live Docker Compose observability demo

---

## Commands

Each service lives in `services/<service-name>/` and shares the same `package.json` scripts:

```bash
# Local development (all 4 services + 4 DBs + observability stack)
docker compose up --build

# Tear down and reset volumes
docker compose down -v

# Run unit & API tests for a single service (example: order-service)
npm --prefix services/order-service test -- --coverage

# Run tests across all 4 services
for svc in user-service product-service payment-service order-service; do
  npm --prefix "services/$svc" test -- --coverage
done

# Lint across all services
for svc in user-service product-service payment-service order-service; do
  npm --prefix "services/$svc" run lint
done

# Build a single service image locally
docker build -t shopflow-user-service:local services/user-service
```

---

## Project Structure

```text
ecommerce-microservices/
├── SPEC.md                          # This specification
├── docker-compose.yml               # Local stack: 4 services, 4 DBs, Prometheus, Grafana, Loki, Promtail, cAdvisor
├── .env.example                     # Non-secret default environment variables
├── .github/
│   └── workflows/
│       └── ci-cd.yml                # Lint, test, build & push Docker images to Docker Hub, deploy
├── services/
│   ├── user-service/
│   │   ├── Dockerfile
│   │   ├── package.json
│   │   ├── src/
│   │   │   ├── app.js               # Express app, /health, /metrics, /docs, routes
│   │   │   ├── server.js            # HTTP server entrypoint
│   │   │   ├── db.js                # PostgreSQL pool & schema init
│   │   │   ├── logger.js            # Pino JSON logger with request_id
│   │   │   ├── metrics.js           # prom-client HTTP & default metrics
│   │   │   └── routes/users.js
│   │   └── tests/users.test.js
│   ├── product-service/
│   │   ├── Dockerfile
│   │   ├── package.json
│   │   ├── src/ ...
│   │   └── tests/products.test.js
│   ├── payment-service/
│   │   ├── Dockerfile
│   │   ├── package.json
│   │   ├── src/ ...
│   │   └── tests/payments.test.js
│   └── order-service/
│       ├── Dockerfile
│       ├── package.json
│       ├── src/
│       │   ├── clients.js           # HTTP clients for user, product, and payment services
│       │   └── ...
│       └── tests/orders.test.js
├── infra/
│   ├── prometheus/
│   │   └── prometheus.yml           # Scrape configs for all 4 services + cAdvisor
│   ├── loki/
│   │   └── loki-config.yml
│   ├── promtail/
│   │   └── promtail-config.yml      # Docker container log scraping & JSON parsing
│   └── grafana/
│       └── provisioning/            # Auto-provisioned Prometheus & Loki datasources + dashboards
└── docs/
    ├── architecture.md              # Architecture & data-flow diagrams (Mermaid/PNG)
    ├── demo-script.md               # Step-by-step curl/Postman & observability demo guide
    └── report-outline.md            # 4-5 page project report outline & links checklist
```

---

## Code Style

- **Formatting & Linting:** ESLint (`eslint:recommended`, 2-space indent, single quotes, semicolons).
- **Async/Await:** Use `async/await` with centralized Express error-handling middleware (no unhandled promise rejections).
- **Structured Logging:** Every request logs a JSON object via `pino-http` containing `time`, `level`, `service`, `request_id`, `method`, `url`, `statusCode`, and `responseTime`.
- **Example Route Pattern:**

```javascript
import express from 'express';
import { pool } from '../db.js';

const router = express.Router();

router.post('/', async (req, res, next) => {
  try {
    const { name, email } = req.body;
    if (!name || !email) {
      return res.status(400).json({ error: 'name and email are required' });
    }
    const { rows } = await pool.query(
      'INSERT INTO users (name, email) VALUES ($1, $2) RETURNING id, name, email, created_at',
      [name, email]
    );
    return res.status(201).json(rows[0]);
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Email already registered' });
    }
    return next(err);
  }
});

export default router;
```

---

## Testing Strategy

- **Framework:** `jest` + `supertest` (HTTP endpoint testing).
- **Test Levels:**
  1. **Unit / API Tests (per service):** Mock database queries (`pool.query`) and downstream `fetch` calls in `order-service` so each service's test suite runs fast and independently in CI without external containers.
  2. **Inter-Service Integration Smoke Test:** Executed against `docker compose up` to verify real `order-service` → `user-service` + `product-service` + `payment-service` end-to-end checkout flow.
- **Coverage Target:** Minimum **75%** line coverage per service.
- **Required Test Cases:**
  - Happy paths for CRUD endpoints in all 4 services.
  - Validation errors (`400`) and missing resources (`404`).
  - `order-service` rejecting an order when `user-service` returns `404` or `product-service` has insufficient stock (`409`).
  - `order-service` logging an error and returning `502` if `payment-service` fails or is unreachable.
  - `/health` returning `200 OK` and `/metrics` exposing Prometheus text format.

---

## Boundaries

- **Always:**
  - Keep each service's database strictly private to that service (no cross-service SQL queries).
  - Run `npm run lint` and `npm test` before pushing or merging.
  - Propagate `x-request-id` across inter-service HTTP calls for centralized log correlation.
  - Expose `/health`, `/metrics`, and `/docs` (Swagger UI) on every microservice.
- **Ask first:**
  - Changing the service count or adding a message broker.
  - Switching from Node.js/Express or changing the database engine.
  - Adding authentication/JWT if not needed for the V1 demo.
- **Never:**
  - Commit `.env` files, Docker Hub tokens, cloud SSH keys, or database passwords.
  - Share a single database schema across multiple microservices.
  - Disable or delete failing tests to make CI pass.

---

## Success Criteria

All criteria map directly to `DevOps_Project 2026.pdf` and are verifiable:

1. **Independent Microservices (4):** `user-service`, `product-service`, `payment-service`, and `order-service` each run in their own container, expose REST APIs, and own a separate PostgreSQL database.
2. **Inter-Service Communication:** Placing an order in `order-service` validates the user (`GET /users/:id`), verifies & decrements product stock (`GET /products/:id`, `PATCH /products/:id/stock`), and creates a payment record (`POST /payments`).
3. **Local Containerization:** `docker compose up --build` brings up all 4 services, 4 databases, and the observability stack with healthy `/health` checks.
4. **CI/CD Pipeline:** Pushing to `main` triggers GitHub Actions to run `eslint` + `jest` for all 4 services, build 4 Docker images, and push tagged images (`latest` and `<git-sha>`) to Docker Hub.
5. **Cloud Deployment:** All 4 services are deployed and reachable over a public URL, with links documented.
6. **Centralized Logging (Loki + Grafana):** Logs from all 4 services appear in Grafana Explore (Loki datasource); triggering a deliberate error (e.g., ordering an out-of-stock item or simulated payment failure) is searchable by `request_id` or `level="error"` to diagnose root cause.
7. **Metrics Monitoring (Prometheus + Grafana):** Grafana dashboard displays service availability (`up`), HTTP request rate, response latency (p95), and container CPU/memory usage.
8. **Submission Artifacts:** Architecture diagram, demo script (`curl`/Postman), and 4–5 page report outline with all GitHub, Docker Hub, and deployed URLs.

---

## Out of Scope (Deferred — V2 Backlog)

- **User Authentication / JWT / RBAC:** Deferred to V2 to keep V1 focused on microservices architecture, CI/CD, and observability.
- **Web Frontend UI:** Deferred to V2; V1 uses Swagger UI, `curl`, and Postman for the 10-minute demonstration.
- **Async Message Broker (RabbitMQ / Kafka):** V1 uses synchronous REST over HTTP; event-driven queuing is deferred to V2.
- **Kubernetes / Helm Deployment:** V1 targets Docker Compose locally and on a cloud host; K8s is deferred to V2.

---

## Open Questions

None — all V1 decisions are locked in. Ready for Phase 2 (Implementation Plan).
