# ShopFlow — E-Commerce Microservices Platform

A 4-service E-Commerce microservices application built with **Node.js 20 (ESM)**, **Express**, **PostgreSQL 16**, **Docker Compose**, **GitHub Actions → Docker Hub**, and **Prometheus + Grafana + Loki** observability.

## Documentation
- [SPEC.md](SPEC.md) — Approved V1 specification
- [tasks/plan.md](tasks/plan.md) — Implementation plan
- [tasks/todo.md](tasks/todo.md) — Task checklist
- [docs/api-contracts.md](docs/api-contracts.md) — REST API contracts across all 4 services

## Services & Ports

| Service | Port | Database | Responsibility |
|---|---|---|---|
| `user-service` | `8001` | `users_db` | User registration & profiles |
| `product-service` | `8002` | `products_db` | Product catalogue & stock management |
| `payment-service` | `8003` | `payments_db` | Payment records & status |
| `order-service` | `8004` | `orders_db` | Order creation & checkout orchestration |

## Quick Start (Local)

```bash
cp .env.example .env
docker compose up --build
```

- **Swagger Docs:** `http://localhost:8001/docs` (through `8004/docs`)
- **Prometheus:** `http://localhost:9090`
- **Grafana:** `http://localhost:3000` (default `admin` / `admin`)
