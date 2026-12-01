const USER_SERVICE_URL = process.env.USER_SERVICE_URL || 'http://localhost:8001';
const PRODUCT_SERVICE_URL = process.env.PRODUCT_SERVICE_URL || 'http://localhost:8002';
const PAYMENT_SERVICE_URL = process.env.PAYMENT_SERVICE_URL || 'http://localhost:8003';

async function requestJson(url, options = {}, requestId) {
  const headers = {
    'content-type': 'application/json',
    ...(requestId ? { 'x-request-id': String(requestId) } : {}),
    ...options.headers
  };
  const res = await fetch(url, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, ok: res.ok, data };
}

export function getUser(userId, requestId) {
  return requestJson(`${USER_SERVICE_URL}/users/${userId}`, { method: 'GET' }, requestId);
}

export function getProduct(productId, requestId) {
  return requestJson(`${PRODUCT_SERVICE_URL}/products/${productId}`, { method: 'GET' }, requestId);
}

export function decrementStock(productId, quantity, requestId) {
  return requestJson(
    `${PRODUCT_SERVICE_URL}/products/${productId}/stock`,
    { method: 'PATCH', body: JSON.stringify({ quantity }) },
    requestId
  );
}

export function createPayment(payload, requestId) {
  return requestJson(
    `${PAYMENT_SERVICE_URL}/payments`,
    { method: 'POST', body: JSON.stringify(payload) },
    requestId
  );
}
