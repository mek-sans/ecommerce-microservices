# ShopFlow Project Report Outline (4–5 Pages)

## Page 1: Project Overview & Team Contributions
- **Problem Statement & Target Users:** Small e-commerce backend demonstrating independent microservices and DevOps automation.
- **Team Roles (4 Members):**
  - Member 1: `user-service` + unit tests + CI setup
  - Member 2: `product-service` + unit tests + Docker Compose
  - Member 3: `payment-service` + unit tests + Prometheus/Grafana
  - Member 4: `order-service` + integration flow + Loki/Promtail + Oracle Cloud deployment

## Page 2: Architecture & Service Responsibilities
- Include Mermaid/PNG diagram from `docs/architecture.md`.
- Explain database-per-service isolation (`users_db`, `products_db`, `payments_db`, `orders_db`).
- Summarize REST endpoints and checkout orchestration sequence.

## Page 3: Technology Stack & Implementation
- Node.js 20 (ESM), Express, PostgreSQL 16 (`pg`), `swagger-ui-express`, `jest` + `supertest`, `eslint`.
- Multi-stage Dockerfiles (non-root user, healthchecks) and Docker Compose networking.

## Page 4: CI/CD Pipeline & Cloud Deployment
- GitHub Actions matrix (`eslint` + `jest --coverage` → multi-arch `linux/amd64,linux/arm64` Docker Hub push).
- Oracle Cloud Always Free ARM64 VM deployment via `docker-compose.prod.yml`.

## Page 5: Observability & Relevant Links
- **Centralized Logging:** `pino` JSON logs + Promtail + Loki + `x-request-id` error investigation screenshot.
- **Metrics Monitoring:** `prom-client` + Prometheus + Grafana dashboard screenshot.
- **Required Links:**
  - GitHub Repository: `<INSERT_GITHUB_URL>`
  - Docker Hub Images:
    - `https://hub.docker.com/r/<USER>/shopflow-user-service`
    - `https://hub.docker.com/r/<USER>/shopflow-product-service`
    - `https://hub.docker.com/r/<USER>/shopflow-payment-service`
    - `https://hub.docker.com/r/<USER>/shopflow-order-service`
  - Live Deployed Services (Oracle Cloud): `http://<VM_IP>:8001` – `:8004`
  - Live Grafana Dashboard: `http://<VM_IP>:3000`
