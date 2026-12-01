export const swaggerSpec = {
  openapi: '3.0.0',
  info: {
    title: 'ShopFlow User Service API',
    version: '1.0.0',
    description: 'Manages customer accounts and profiles'
  },
  paths: {
    '/health': {
      get: {
        summary: 'Health check',
        responses: { 200: { description: 'Service and DB healthy' } }
      }
    },
    '/users': {
      get: {
        summary: 'List all users',
        responses: { 200: { description: 'Array of users' } }
      },
      post: {
        summary: 'Create a user',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name', 'email'],
                properties: {
                  name: { type: 'string', example: 'Alice' },
                  email: { type: 'string', example: 'alice@example.com' }
                }
              }
            }
          }
        },
        responses: {
          201: { description: 'User created' },
          400: { description: 'Validation error' },
          409: { description: 'Email already registered' }
        }
      }
    },
    '/users/{id}': {
      get: {
        summary: 'Get user by ID',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: {
          200: { description: 'User found' },
          404: { description: 'User not found' }
        }
      }
    }
  }
};
