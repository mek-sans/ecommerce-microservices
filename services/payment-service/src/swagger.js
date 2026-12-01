export const swaggerSpec = {
  openapi: '3.0.0',
  info: {
    title: 'ShopFlow Payment Service API',
    version: '1.0.0',
    description: 'Manages payment transactions and records'
  },
  paths: {
    '/health': {
      get: {
        summary: 'Health check',
        responses: { 200: { description: 'Service and DB healthy' } }
      }
    },
    '/payments': {
      get: {
        summary: 'List all payments',
        responses: { 200: { description: 'Array of payments' } }
      },
      post: {
        summary: 'Create a payment record',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['order_ref', 'user_id', 'amount', 'method'],
                properties: {
                  order_ref: { type: 'string', example: 'ord-123' },
                  user_id: { type: 'integer', example: 1 },
                  amount: { type: 'number', example: 99.98 },
                  method: { type: 'string', example: 'card' }
                }
              }
            }
          }
        },
        responses: {
          201: { description: 'Payment recorded' },
          400: { description: 'Validation error' },
          402: { description: 'Payment declined (when method is fail_test)' }
        }
      }
    },
    '/payments/{id}': {
      get: {
        summary: 'Get payment by ID',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: {
          200: { description: 'Payment found' },
          404: { description: 'Payment not found' }
        }
      }
    }
  }
};
