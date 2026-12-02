# ShopFlow 10-Minute Presentation & Demo Script

Replace `HOST=localhost` with your Render service URLs (or Codespaces forwarded URLs) when demonstrating live.

## 1. Verify All Services Are Healthy (1 min)
```bash
HOST=localhost
for port in 8001 8002 8003 8004; do
  echo "Port $port:" && curl -s "http://$HOST:$port/health" && echo
done
```

## 2. Happy Path E-Commerce Flow (3 min)
1. **Create User (`user-service`):**
```bash
curl -s -X POST "http://$HOST:8001/users" \
  -H "Content-Type: application/json" \
  -d '{"name":"Alice","email":"alice@cadt.edu.kh"}'
```
2. **Create Product (`product-service`):**
```bash
curl -s -X POST "http://$HOST:8002/products" \
  -H "Content-Type: application/json" \
  -d '{"name":"Mechanical Keyboard","price":49.99,"stock":10}'
```
3. **Place Order (`order-service` → calls User + Product + Payment):**
```bash
curl -i -s -X POST "http://$HOST:8004/orders" \
  -H "Content-Type: application/json" \
  -d '{"user_id":1,"product_id":1,"quantity":2,"payment_method":"card"}'
```
4. **Verify Stock Decremented & Payment Recorded:**
```bash
curl -s "http://$HOST:8002/products/1" && echo
curl -s "http://$HOST:8003/payments" && echo
```

## 3. Centralized Logging Error Investigation (3 min)
Trigger a simulated payment failure with a custom `x-request-id`:
```bash
curl -i -s -X POST "http://$HOST:8004/orders" \
  -H "Content-Type: application/json" \
  -H "x-request-id: demo-err-001" \
  -d '{"user_id":1,"product_id":1,"quantity":1,"payment_method":"fail_test"}'
```
Then open **Grafana → Explore → Loki** (`http://$HOST:3000`):
- Query `{request_id="demo-err-001"}` or `{service=~".+"} |= "demo-err-001"`.
- Show how both `order-service` and `payment-service` logged the exact failure with the same `request_id`.

## 4. Metrics Dashboard & CI/CD (3 min)
- Open **Grafana → Dashboards → ShopFlow → ShopFlow Microservices Overview** to show `up`, request rate, p95 latency, CPU, and memory.
- Show **GitHub Actions** pipeline run + **Docker Hub** multi-arch (`amd64` + `arm64`) tags.
