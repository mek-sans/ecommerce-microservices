# ShopFlow REST API Contracts

All 4 microservices follow a shared observability and error contract.

## Shared Conventions

- **Request Correlation:** Every service accepts `x-request-id` (or generates a UUID v4 if missing), echoes `x-request-id` in the response header, and includes `request_id` in all `pino` JSON logs.
- **Health Check:** `GET /health` → `200 OK` `{ "status": "ok", "service": "<name>", "db": "connected" }` (or `503` if DB unreachable).
- **Metrics:** `GET /metrics` → `200 OK` Prometheus text exposition format.
- **Swagger UI:** `GET /docs` → Interactive OpenAPI 3.0 documentation.
- **Error Format:** `{ "error": "<human-readable message>" }`

---

## 1. `user-service` (Port `8001`)

| Method | Path | Request Body | Responses |
|---|---|---|---|
| `POST` | `/users` | `{ "name": "Alice", "email": "alice@example.com" }` | `201` User object, `400` validation error, `409` duplicate email |
| `GET` | `/users` | — | `200` Array of users |
| `GET` | `/users/:id` | — | `200` User object, `404` not found |

**User Object:**
```json
{
  "id": 1,
  "name": "Alice",
  "email": "alice@example.com",
  "created_at": "2026-12-01T10:00:00.000Z"
}
```

---

## 2. `product-service` (Port `8002`)

| Method | Path | Request Body | Responses |
|---|---|---|---|
| `POST` | `/products` | `{ "name": "Keyboard", "price": 49.99, "stock": 10 }` | `201` Product object, `400` validation error |
| `GET` | `/products` | — | `200` Array of products |
| `GET` | `/products/:id` | — | `200` Product object, `404` not found |
| `PATCH` | `/products/:id/stock` | `{ "quantity": 2 }` *(decrements stock)* | `200` Updated product, `400` invalid qty, `404` not found, `409` insufficient stock |

**Product Object:**
```json
{
  "id": 1,
  "name": "Keyboard",
  "price": "49.99",
  "stock": 10,
  "created_at": "2026-12-01T10:00:00.000Z"
}
```

---

## 3. `payment-service` (Port `8003`)

| Method | Path | Request Body | Responses |
|---|---|---|---|
| `POST` | `/payments` | `{ "order_id": "temp-or-ref", "user_id": 1, "amount": 99.98, "method": "card" }` | `201` Payment object, `400` validation error |
| `GET` | `/payments` | — | `200` Array of payments |
| `GET` | `/payments/:id` | — | `200` Payment object, `404` not found |

**Simulated Failure (for Observability Error Demo):**
- Passing `"amount": 0` or `"method": "fail_test"` returns `400` / `402` (`Payment declined`) and logs an `error` event with `request_id` so the team can demonstrate error troubleshooting in Grafana Loki.

**Payment Object:**
```json
{
  "id": 1,
  "order_ref": "ord-123",
  "user_id": 1,
  "amount": "99.98",
  "method": "card",
  "status": "completed",
  "created_at": "2026-12-01T10:00:00.000Z"
}
```

---

## 4. `order-service` (Port `8004`)

| Method | Path | Request Body | Responses |
|---|---|---|---|
| `POST` | `/orders` | `{ "user_id": 1, "product_id": 1, "quantity": 2, "payment_method": "card" }` | `201` Order object, `400` invalid input, `404` user/product not found, `409` out of stock, `502` payment failed |
| `GET` | `/orders` | — | `200` Array of orders |
| `GET` | `/orders/:id` | — | `200` Order object, `404` not found |

**Checkout Orchestration Flow (`POST /orders`):**
1. Validate `user_id`, `product_id`, `quantity > 0`.
2. `GET user-service/users/:user_id` → if `404`, return `404`.
3. `GET product-service/products/:product_id` → if `404`, return `404`; compute `total_amount = price * quantity`.
4. `PATCH product-service/products/:product_id/stock` with `{ quantity }` → if `409`, return `409`.
5. `POST payment-service/payments` with `{ order_ref, user_id, amount: total_amount, method: payment_method }` → if non-2xx, log error with `request_id` and return `502`.
6. Insert order into `orders` DB and return `201`.
