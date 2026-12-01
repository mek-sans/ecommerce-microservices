# Task Checklist: E-Commerce Microservices Platform (ShopFlow)

Source plan: [plan.md](plan.md) | Source spec: [SPEC.md](../SPEC.md)

---

## Task 1: Initialize repository scaffolding and shared config
**Description:** Create the root folder layout (`services/`, `infra/`, `docs/`), `.gitignore`, `.env.example`, and shared ESLint/Jest conventions so all 4 team members start from a consistent baseline.
**Acceptance criteria:**
- [ ] `.gitignore` excludes `node_modules/`, `.env`, `coverage/`, and OS/editor artifacts.
- [ ] `.env.example` documents all DB credentials, service ports (`8001`–`8004`), and Docker Hub repo prefix.
- [ ] Root `README.md` links to `SPEC.md`, `tasks/plan.md`, and local setup commands.
**Verification:**
- [ ] Manual check: `git status` shows clean scaffolding with no secrets.
**Dependencies:** None
**Files likely touched:** `.gitignore`, `.env.example`, `README.md`
**Estimated scope:** Small (3 files)

- [ ] Task 1 complete

---

## Task 2: Define REST API contracts for all 4 services
**Description:** Document the exact endpoints, request/response JSON schemas, and HTTP status codes for `user-service`, `product-service`, `payment-service`, and `order-service` so `order-service` and the 3 leaf services can be developed in parallel.
**Acceptance criteria:**
- [ ] `docs/api-contracts.md` specifies endpoints for Users, Products (including `PATCH /products/:id/stock`), Payments, and Orders.
- [ ] Common endpoints (`/health`, `/metrics`, `/docs`) and `x-request-id` header propagation are standardized.
**Verification:**
- [ ] Manual check: All 4 team members agree on endpoint paths and payload fields.
**Dependencies:** Task 1
**Files likely touched:** `docs/api-contracts.md`
**Estimated scope:** Small (1 file)

- [ ] Task 2 complete

---

## Checkpoint: Foundation (After Tasks 1–2)
- [ ] Repo structure and API contracts reviewed before parallel service work starts.

---

## Task 3: Implement `user-service` (Member 1)
**Description:** Build `user-service` with Express, PostgreSQL (`users` table auto-created on startup), `pino` JSON logging, `prom-client` `/metrics`, `/health`, `/docs` (Swagger UI), and `jest` + `supertest` tests.
**Acceptance criteria:**
- [ ] `POST /users`, `GET /users`, `GET /users/:id` work with validation (`400`) and duplicate email handling (`409`).
- [ ] `/health` checks DB connectivity and `/metrics` returns Prometheus metrics.
- [ ] Unit/API tests achieve ≥75% coverage with mocked DB pool.
**Verification:**
- [ ] Tests pass: `npm --prefix services/user-service test -- --coverage`
- [ ] Lint passes: `npm --prefix services/user-service run lint`
**Dependencies:** Task 2
**Files likely touched:** `services/user-service/package.json`, `services/user-service/src/*`, `services/user-service/tests/users.test.js`
**Estimated scope:** Medium (5 files)

- [ ] Task 3 complete

---

## Task 4: Implement `product-service` (Member 2)
**Description:** Build `product-service` with Express, PostgreSQL (`products` table), product CRUD, atomic stock decrement (`PATCH /products/:id/stock`), `pino` JSON logging, `prom-client` `/metrics`, `/health`, `/docs`, and `jest` tests.
**Acceptance criteria:**
- [ ] `POST /products`, `GET /products`, `GET /products/:id`, and `PATCH /products/:id/stock` (returns `409` if insufficient stock) work.
- [ ] `/health` and `/metrics` respond as specified.
- [ ] Unit/API tests achieve ≥75% coverage with mocked DB pool.
**Verification:**
- [ ] Tests pass: `npm --prefix services/product-service test -- --coverage`
- [ ] Lint passes: `npm --prefix services/product-service run lint`
**Dependencies:** Task 2
**Files likely touched:** `services/product-service/package.json`, `services/product-service/src/*`, `services/product-service/tests/products.test.js`
**Estimated scope:** Medium (5 files)

- [ ] Task 4 complete

---

## Task 5: Implement `payment-service` (Member 3)
**Description:** Build `payment-service` with Express, PostgreSQL (`payments` table), payment creation & lookup, `pino` JSON logging, `prom-client` `/metrics`, `/health`, `/docs`, and `jest` tests.
**Acceptance criteria:**
- [ ] `POST /payments` and `GET /payments/:id` / `GET /payments` work with validation (`400`) and `404` handling.
- [ ] `/health` and `/metrics` respond as specified.
- [ ] Unit/API tests achieve ≥75% coverage with mocked DB pool.
**Verification:**
- [ ] Tests pass: `npm --prefix services/payment-service test -- --coverage`
- [ ] Lint passes: `npm --prefix services/payment-service run lint`
**Dependencies:** Task 2
**Files likely touched:** `services/payment-service/package.json`, `services/payment-service/src/*`, `services/payment-service/tests/payments.test.js`
**Estimated scope:** Medium (5 files)

- [ ] Task 5 complete

---

## Checkpoint: Leaf Services (After Tasks 3–5)
- [ ] All 3 leaf services pass `npm test -- --coverage` (≥75%) and `npm run lint`.

---

## Task 6: Implement `order-service` (Member 4)
**Description:** Build `order-service` with Express, PostgreSQL (`orders` table), and HTTP clients (`clients.js`) that forward `x-request-id` to `user-service`, `product-service`, and `payment-service` during `POST /orders`.
**Acceptance criteria:**
- [ ] `POST /orders` validates user (`404` if missing), checks/decrements stock (`409` if insufficient), creates payment (`502` + structured error log if payment fails), and persists order (`201`).
- [ ] `GET /orders` and `GET /orders/:id` return order records.
- [ ] Unit/API tests mock DB and `fetch`, achieving ≥75% coverage.
**Verification:**
- [ ] Tests pass: `npm --prefix services/order-service test -- --coverage`
- [ ] Lint passes: `npm --prefix services/order-service run lint`
**Dependencies:** Task 2
**Files likely touched:** `services/order-service/package.json`, `services/order-service/src/*`, `services/order-service/tests/orders.test.js`
**Estimated scope:** Medium (5 files)

- [ ] Task 6 complete

---

## Task 7: Containerize all 4 services and create `docker-compose.yml`
**Description:** Write production-ready multi-stage `Dockerfile`s (non-root user, `npm ci --omit=dev`, `HEALTHCHECK`) for all 4 services and a root `docker-compose.yml` wiring the 4 services and 4 PostgreSQL containers on a shared bridge network.
**Acceptance criteria:**
- [ ] Each service has a `Dockerfile` and `.dockerignore`.
- [ ] `docker compose up --build` starts all 4 services and 4 DBs with passing healthchecks.
- [ ] End-to-end flow (create user → create product → place order → verify payment & decremented stock) succeeds via `curl`.
**Verification:**
- [ ] Build succeeds: `docker compose build`
- [ ] Manual check: `curl` smoke test against `localhost:8001-8004` returns expected `201`/`200` responses.
**Dependencies:** Tasks 3, 4, 5, 6
**Files likely touched:** `services/*/Dockerfile`, `services/*/.dockerignore`, `docker-compose.yml`
**Estimated scope:** Medium (5 files)

- [ ] Task 7 complete

---

## Checkpoint: Local App Stack (After Tasks 6–7)
- [ ] All 4 services + 4 DBs run cleanly via `docker compose up --build`.
- [ ] End-to-end checkout flow works locally.

---

## Task 8: Add Prometheus, cAdvisor, Loki, Promtail, and Grafana to Compose
**Description:** Add observability configuration files under `infra/` and wire Prometheus, cAdvisor, Loki, Promtail, and Grafana services into `docker-compose.yml` with auto-provisioned datasources.
**Acceptance criteria:**
- [ ] `infra/prometheus/prometheus.yml` scrapes all 4 services (`/metrics`) and `cadvisor`.
- [ ] `infra/promtail/promtail-config.yml` tails Docker container logs and ships parsed JSON fields (`service`, `level`, `request_id`) to Loki.
- [ ] Grafana starts on port `3000` with Prometheus and Loki datasources pre-configured.
**Verification:**
- [ ] Manual check: Prometheus `/targets` shows all 5 targets `UP`; Grafana Explore returns logs from Loki.
**Dependencies:** Task 7
**Files likely touched:** `infra/prometheus/prometheus.yml`, `infra/loki/loki-config.yml`, `infra/promtail/promtail-config.yml`, `infra/grafana/provisioning/*`, `docker-compose.yml`
**Estimated scope:** Medium (5 files)

- [ ] Task 8 complete

---

## Task 9: Provision Grafana dashboard and verify error-investigation flow
**Description:** Create an auto-provisioned Grafana dashboard JSON showing service availability, HTTP request rate, p95 latency, and container CPU/memory usage, and verify troubleshooting a simulated error in Loki using `request_id`.
**Acceptance criteria:**
- [ ] Dashboard loads automatically in Grafana with live panels for all 4 services.
- [ ] Triggering a failing order (e.g., invalid user or out-of-stock product) produces correlated `error` logs across services searchable by `request_id` in Loki.
**Verification:**
- [ ] Manual check: Screenshot/inspect Grafana dashboard and Loki query results.
**Dependencies:** Task 8
**Files likely touched:** `infra/grafana/provisioning/dashboards/shopflow-overview.json`, `infra/grafana/provisioning/dashboards/dashboards.yml`
**Estimated scope:** Small (2 files)

- [ ] Task 9 complete

---

## Checkpoint: Observability Verified (After Tasks 8–9)
- [ ] Metrics dashboard and centralized error investigation work end-to-end locally.

---

## Task 10: Set up GitHub Actions CI/CD pipeline
**Description:** Create `.github/workflows/ci-cd.yml` to run `eslint` and `jest` across all 4 services on PRs/pushes, and on `main` build & push multi-arch (`linux/amd64,linux/arm64`) images to Docker Hub tagged with `latest` and `${{ github.sha }}`.
**Acceptance criteria:**
- [ ] Workflow runs lint + tests for all 4 services in parallel matrix.
- [ ] On push to `main`, QEMU + Buildx pushes all 4 images to Docker Hub using `DOCKERHUB_USERNAME` and `DOCKERHUB_TOKEN` secrets.
**Verification:**
- [ ] CI check: GitHub Actions workflow completes green and images appear on Docker Hub with both `amd64` and `arm64` manifests.
**Dependencies:** Task 7
**Files likely touched:** `.github/workflows/ci-cd.yml`
**Estimated scope:** Small (1 file)

- [ ] Task 10 complete

---

## Task 11: Deploy to Oracle Cloud Always Free ARM64 VM
**Description:** Create a production `docker-compose.prod.yml` (pulling published Docker Hub images instead of local builds) and document/automate deployment on an Oracle Cloud Ampere ARM64 Ubuntu VM with required firewall ports opened.
**Acceptance criteria:**
- [ ] `docker-compose.prod.yml` uses Docker Hub image tags and environment variables from `.env`.
- [ ] Oracle Cloud VM runs `docker compose -f docker-compose.prod.yml up -d` with all services healthy and reachable via public IP.
- [ ] Optional GitHub Actions SSH deploy step updates the VM on `main` push.
**Verification:**
- [ ] Manual check: Public `curl http://<VM_IP>:8004/health` and Grafana `http://<VM_IP>:3000` respond as expected.
**Dependencies:** Tasks 9, 10
**Files likely touched:** `docker-compose.prod.yml`, `docs/oracle-deploy.md`, `.github/workflows/ci-cd.yml`
**Estimated scope:** Small (3 files)

- [ ] Task 11 complete

---

## Task 12: Create architecture diagram, demo script, and report outline
**Description:** Write `docs/architecture.md` (Mermaid architecture + checkout sequence diagrams), `docs/demo-script.md` (10-minute presentation & `curl`/Postman/observability walkthrough), and `docs/report-outline.md` (4–5 page report template with placeholders for all required links).
**Acceptance criteria:**
- [ ] `docs/architecture.md` clearly illustrates all 4 services, 4 DBs, REST flows, CI/CD, and observability stack.
- [ ] `docs/demo-script.md` covers all 6 presentation requirements from `DevOps_Project 2026.pdf`.
- [ ] `docs/report-outline.md` includes a checklist for GitHub repo, Docker Hub image links, and live Oracle Cloud URLs.
**Verification:**
- [ ] Manual check: Dry-run the `demo-script.md` commands against the live stack.
**Dependencies:** Task 11
**Files likely touched:** `docs/architecture.md`, `docs/demo-script.md`, `docs/report-outline.md`
**Estimated scope:** Small (3 files)

- [ ] Task 12 complete

---

## Checkpoint: Complete (After Tasks 10–12)
- [ ] All 8 success criteria from `SPEC.md` verified.
- [ ] Ready for 10-minute presentation and 4–5 page project report submission.
