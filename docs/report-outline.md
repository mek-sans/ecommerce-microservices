# ShopFlow Project Report Outline (4–5 Pages)

## Page 1: Project Overview & Team Contributions
- **Problem Statement & Target Users:** Small e-commerce backend demonstrating independent microservices and DevOps automation.
- **Team Roles (4 Members):**
  - Member 1: `user-service` + unit tests + CI setup
  - Member 2: `product-service` + unit tests + Docker Compose
  - Member 3: `payment-service` + unit tests + Prometheus/Grafana
  - Member 4: `order-service` + integration flow + Loki/Promtail + Render/Neon deployment

## Page 2: Architecture & Service Responsibilities
- Include Mermaid/PNG diagram from `docs/architecture.md`.
- Explain database-per-service isolation (`users_db`, `products_db`, `payments_db`, `orders_db`).
- Summarize REST endpoints and checkout orchestration sequence.

## Page 3: Technology Stack & Implementation
- Node.js 20 (ESM), Express, PostgreSQL 16 (`pg`), `swagger-ui-express`, `jest` + `supertest`, `eslint`.
- Multi-stage Dockerfiles (non-root user, healthchecks) and Docker Compose networking.

## Page 4: CI/CD Pipeline & Cloud Deployment
- GitHub Actions matrix (`eslint` + `jest --coverage` → multi-arch `linux/amd64,linux/arm64` Docker Hub push).
- Render.com (4 Web Services from Docker Hub) + Neon.tech (4 isolated PostgreSQL DBs) + GitHub Codespaces for full Docker Compose observability.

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
  - Live Deployed Services (Render): `https://shopflow-user-service.onrender.com`, `https://shopflow-product-service.onrender.com`, `https://shopflow-payment-service.onrender.com`, `https://shopflow-order-service.onrender.com`
  - Live Grafana Dashboard: `http://<VM_IP>:3000`
