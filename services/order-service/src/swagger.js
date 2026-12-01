export const swaggerSpec = {
  openapi: '3.0.0',
  info: {
    title: 'ShopFlow Order Service API',
    version: '1.0.0',
    description: 'Orchestrates e-commerce checkout across User, Product, and Payment services'
  },
  paths: {
    '/health': {
      get: {
        summary: 'Health check',
        responses: { 200: { description: 'Service and DB healthy' } }
      }
    },
    '/orders': {
      get: {
        summary: 'List all orders',
        responses: { 200: { description: 'Array of orders' } }
      },
      post: {
        summary: 'Place an order',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['user_id', 'product_id', 'quantity'],
                properties: {
                  user_id: { type: 'integer', example: 1 },
                  product_id: { type: 'integer', example: 1 },
                  quantity: { type: 'integer', example: 2 },
                  payment_method: { type: 'string', example: 'card' }
                }
              }
            }
          }
        },
        responses: {
          201: { description: 'Order confirmed' },
          400: { description: 'Validation error' },
          404: { description: 'User or product not found' },
          409: { description: 'Insufficient stock' },
          502: { description: 'Payment failed or downstream unavailable' }
        }
      }
    },
    '/orders/{id}': {
      get: {
        summary: 'Get order by ID',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: {
          200: { description: 'Order found' },
          404: { description: 'Order not found' }
        }
      }
    }
  }
};
