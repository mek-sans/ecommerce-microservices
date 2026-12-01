export const swaggerSpec = {
  openapi: '3.0.0',
  info: {
    title: 'ShopFlow Product Service API',
    version: '1.0.0',
    description: 'Manages product catalogue and inventory stock'
  },
  paths: {
    '/health': {
      get: {
        summary: 'Health check',
        responses: { 200: { description: 'Service and DB healthy' } }
      }
    },
    '/products': {
      get: {
        summary: 'List all products',
        responses: { 200: { description: 'Array of products' } }
      },
      post: {
        summary: 'Create a product',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name', 'price', 'stock'],
                properties: {
                  name: { type: 'string', example: 'Mechanical Keyboard' },
                  price: { type: 'number', example: 49.99 },
                  stock: { type: 'integer', example: 10 }
                }
              }
            }
          }
        },
        responses: {
          201: { description: 'Product created' },
          400: { description: 'Validation error' }
        }
      }
    },
    '/products/{id}': {
      get: {
        summary: 'Get product by ID',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: {
          200: { description: 'Product found' },
          404: { description: 'Product not found' }
        }
      }
    },
    '/products/{id}/stock': {
      patch: {
        summary: 'Decrement product stock',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['quantity'],
                properties: {
                  quantity: { type: 'integer', example: 2 }
                }
              }
            }
          }
        },
        responses: {
          200: { description: 'Stock decremented' },
          404: { description: 'Product not found' },
          409: { description: 'Insufficient stock' }
        }
      }
    }
  }
};
