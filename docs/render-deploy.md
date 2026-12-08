# Deploying ShopFlow to Render + Neon (100% Free, No Credit Card)

## 1. Create 4 Isolated PostgreSQL Databases on Neon (`neon.tech`)
1. Sign up at `https://neon.tech` with GitHub (no credit card required).
2. Create a project (e.g., `shopflow`).
3. In the Neon Console → **Databases**, create 4 separate databases (so each microservice owns its own database):
   - `users_db`
   - `products_db`
   - `payments_db`
   - `orders_db`
4. Copy the connection string for each database (select the matching database name in the **Connection Details** dropdown — each URL ends with `/users_db?sslmode=require`, `/products_db?sslmode=require`, etc.).

## 2. Deploy the 4 Docker Hub Images on Render (`render.com`)
Sign up at `https://render.com` with GitHub (no credit card required).

Create **4 Web Services** using **New + → Web Service → Existing Image**:

| Service Name | Docker Image | Port (`PORT` env var) | Required Env Vars |
|---|---|---|---|
| `shopflow-user-service` | `<DOCKERHUB_USER>/shopflow-user-service:latest` | `8001` | `PORT=8001`, `SERVICE_NAME=user-service`, `DATABASE_URL=<users_db_url>` |
| `shopflow-product-service` | `<DOCKERHUB_USER>/shopflow-product-service:latest` | `8002` | `PORT=8002`, `SERVICE_NAME=product-service`, `DATABASE_URL=<products_db_url>` |
| `shopflow-payment-service` | `<DOCKERHUB_USER>/shopflow-payment-service:latest` | `8003` | `PORT=8003`, `SERVICE_NAME=payment-service`, `DATABASE_URL=<payments_db_url>` |
| `shopflow-order-service` | `<DOCKERHUB_USER>/shopflow-order-service:latest` | `8004` | `PORT=8004`, `SERVICE_NAME=order-service`, `DATABASE_URL=<orders_db_url>`, `USER_SERVICE_URL=https://shopflow-user-service.onrender.com`, `PRODUCT_SERVICE_URL=https://shopflow-product-service.onrender.com`, `PAYMENT_SERVICE_URL=https://shopflow-payment-service.onrender.com` |

- Choose **Free** instance type for each service.
- Set **Health Check Path** to `/health` under **Advanced**.

> **Important:** Free Render services sleep after 15 minutes of inactivity. Before your 10-minute presentation, hit `/health` on all 4 URLs so they wake up:
> ```bash
> curl https://shopflow-user-service.onrender.com/health
> curl https://shopflow-product-service.onrender.com/health
> curl https://shopflow-payment-service.onrender.com/health
> curl https://shopflow-order-service.onrender.com/health
> ```

## 3. Cloud Centralized Logging (Grafana Cloud Loki — Free, No Card)
1. Sign up at `https://grafana.com` (Free Forever plan, no credit card).
2. In your Grafana Cloud Portal → **Loki → Details**, copy:
   - **URL** (e.g., `https://logs-prod-xxx.grafana.net`) → set as `LOKI_HOST`
   - **User** (numeric ID) → set as `LOKI_USER`
   - **Password / API Token** (click *Generate now* with `logs:write`) → set as `LOKI_TOKEN`
3. Add `LOKI_HOST`, `LOKI_USER`, and `LOKI_TOKEN` as Environment Variables on all 4 Render services.
4. Open your `https://<your-stack>.grafana.net` → **Explore → grafanacloud-...-logs** and query `{service=~".+"}` or `{service=~".+"} |= "demo-err-001"` to see live Render logs in one place!

## 4. Metrics Dashboard (Prometheus + Grafana)
Use **GitHub Codespaces** (free 60 hrs/month with any GitHub account):
1. Open your GitHub repo → **Code → Codespaces → Create codespace on main**.
2. Run:
   ```bash
   cp .env.example .env
   docker compose up -d
   ```
3. In the **Ports** tab, set port `3000` (Grafana) visibility to **Public** and open the URL to show the live Prometheus metrics dashboard and Loki centralized logs.
