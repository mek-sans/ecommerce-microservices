# ShopFlow Architecture

## System Architecture

```mermaid
flowchart LR
  Client["Client (Postman / curl / Swagger UI)"] --> US["user-service :8001"]
  Client --> PS["product-service :8002"]
  Client --> PAY["payment-service :8003"]
  Client --> OS["order-service :8004"]

  OS -->|GET /users/:id| US
  OS -->|GET /products/:id & PATCH /stock| PS
  OS -->|POST /payments| PAY

  US --> UDB[("users_db (Postgres)")]
  PS --> PDB[("products_db (Postgres)")]
  PAY --> PAYDB[("payments_db (Postgres)")]
  OS --> ODB[("orders_db (Postgres)")]

  US & PS & PAY & OS -->|/metrics| PROM["Prometheus :9090"]
  CAD["cAdvisor :8080"] -->|/metrics| PROM
  US & PS & PAY & OS -->|JSON logs| PT["Promtail"] --> LOKI["Loki :3100"]
  PROM & LOKI --> GRAF["Grafana :3000"]
```

## Checkout Request Flow (`POST /orders`)

```mermaid
sequenceDiagram
  participant C as Client
  participant O as order-service
  participant U as user-service
  participant P as product-service
  participant Pay as payment-service

  C->>O: POST /orders {user_id, product_id, quantity}
  O->>U: GET /users/:id (x-request-id)
  U-->>O: 200 OK
  O->>P: GET /products/:id (x-request-id)
  P-->>O: 200 OK (price, stock)
  O->>P: PATCH /products/:id/stock {quantity}
  P-->>O: 200 OK (updated stock)
  O->>Pay: POST /payments {order_ref, user_id, amount, method}
  Pay-->>O: 201 Created (payment_id)
  O-->>C: 201 Created (order record)
```
