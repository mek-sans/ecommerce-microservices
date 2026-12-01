# Implementation Plan: E-Commerce Microservices Platform (ShopFlow)

Source spec: [SPEC.md](../SPEC.md)

## Overview

Build, containerize, deploy, and instrument a 4-service E-Commerce microservices application (`user-service`, `product-service`, `payment-service`, `order-service`) using Node.js 20 (ESM), Express, PostgreSQL 16, Docker Compose, GitHub Actions → Docker Hub (multi-arch `linux/amd64,linux/arm64`), Oracle Cloud Always Free ARM64 VM deployment, and full observability (Prometheus + Grafana + cAdvisor + Promtail + Loki).

## Architecture Decisions

- **Database-per-service isolation:** Each microservice runs against its own PostgreSQL 16 container (`user-db`, `product-db`, `payment-db`, `order-db`) with zero cross-service SQL queries.
- **Shared observability contract:** Every service exposes `/health` (DB connectivity check), `/metrics` (`prom-client` HTTP + Node default metrics), `/docs` (Swagger UI), and structured JSON logs via `pino` + `pino-http` propagating `x-request-id`.
- **Synchronous REST orchestration:** `order-service` orchestrates checkout via native Node 20 `fetch` calls to `user-service` (`GET /users/:id`), `product-service` (`GET /products/:id`, `PATCH /products/:id/stock`), and `payment-service` (`POST /payments`).
- **Multi-arch CI/CD:** GitHub Actions runs `eslint` and `jest` per service, then builds and pushes `linux/amd64,linux/arm64` images to Docker Hub so images run both on student laptops and Oracle Cloud Ampere ARM64 VMs.

## Task List

### Phase 1: Foundation & Contracts
- [ ] Task 1: Initialize repository scaffolding, `.env.example`, and shared service conventions
- [ ] Task 2: Define REST API contracts & OpenAPI specs for all 4 services

### Checkpoint: Foundation
- [ ] Repo layout matches `SPEC.md` and API contracts are agreed across all 4 team members

### Phase 2: Independent Leaf Services (Parallelizable across Members 1–3)
- [ ] Task 3: Implement `user-service` (DB, routes, Swagger, logging, metrics, unit tests)
- [ ] Task 4: Implement `product-service` (DB, routes + stock decrement, Swagger, logging, metrics, unit tests)
- [ ] Task 5: Implement `payment-service` (DB, routes, Swagger, logging, metrics, unit tests)

### Checkpoint: Leaf Services
- [ ] `npm test` and `npm run lint` pass with ≥75% coverage for `user-service`, `product-service`, and `payment-service`

### Phase 3: Orchestrator Service & Containerization
- [ ] Task 6: Implement `order-service` (DB, inter-service HTTP clients with `x-request-id`, checkout flow, unit tests)
- [ ] Task 7: Create multi-stage `Dockerfile`s for all 4 services and root `docker-compose.yml` (app + DBs)

### Checkpoint: Local App Stack
- [ ] `docker compose up --build` starts all 4 services + 4 DBs healthy; end-to-end checkout works via `curl`

### Phase 4: Observability Stack
- [ ] Task 8: Configure Prometheus, cAdvisor, Loki, Promtail, and Grafana provisioning in `infra/` and `docker-compose.yml`
- [ ] Task 9: Build Grafana dashboards (service metrics + container CPU/RAM) and verify Loki error investigation flow

### Checkpoint: Observability Verified
- [ ] Grafana shows live request rate, p95 latency, availability, CPU/RAM, and searchable JSON logs by `request_id`

### Phase 5: CI/CD, Oracle Cloud Deployment & Submission Docs
- [ ] Task 10: Set up GitHub Actions CI/CD workflow (lint, test, multi-arch Docker Hub push)
- [ ] Task 11: Provision Oracle Cloud Always Free ARM64 VM and deploy via Docker Compose (+ optional SSH deploy job)
- [ ] Task 12: Create architecture diagram, `demo-script.md`, and `report-outline.md` (with all repo/Docker Hub/live URLs)

### Checkpoint: Complete
- [ ] All 8 success criteria in `SPEC.md` verified on live Oracle Cloud deployment
- [ ] Ready for 10-minute presentation and 4–5 page report submission

## Parallelization Opportunities

- **Parallel:** Tasks 3, 4, and 5 (`user-service`, `product-service`, `payment-service`) are completely independent once Task 2's API contracts are defined.
- **Sequential:** Task 6 (`order-service`) depends on Task 2 contracts; Task 7 (`docker-compose.yml`) depends on Tasks 3–6; Task 8–9 depend on Task 7; Task 11 depends on Task 10 pushing multi-arch images.

## Risks and Mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Oracle Cloud ARM64 (`aarch64`) image mismatch | High | Build `linux/amd64,linux/arm64` multi-arch images in GitHub Actions using QEMU + Buildx |
| Oracle Cloud Security List / `iptables` blocks ports (Grafana/APIs) | High | Document and open ingress ports (`80`, `3000`, `8001-8004`, `9090`) in OCI VCN + Ubuntu `ufw`/`iptables` |
| `cAdvisor` compatibility on ARM64 / newer Docker | Medium | Pin an ARM64-compatible `cAdvisor` image (or fallback to `node-exporter`/Prom metrics if needed) |
| Partial order failure (stock decremented, payment fails) | Medium | Validate stock & user first; return clear `502` and log `request_id` for observability error demo |
| Team merge conflicts on `docker-compose.yml` | Low | Assign each service its own `services/<name>/` folder and port (`8001`–`8004`) upfront |

## Open Questions

- None — ready for human review of this plan and `tasks/todo.md`.
