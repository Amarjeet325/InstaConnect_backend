const path = require('path');
const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'InstaConnect Backend API',
      version: '2.0.0',
      description:
        'Production-ready REST API for InstaConnect social networking platform (Auth, Users, Posts, Feed, Comments, Media Uploads).'
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Local development server'
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT'
        }
      },
      schemas: {
        SignupInput: {
          type: 'object',
          required: ['username', 'email', 'password'],
          properties: {
            username: { type: 'string', minLength: 3, maxLength: 30, example: 'johndoe' },
            email: { type: 'string', format: 'email', example: 'john@example.com' },
            password: { type: 'string', minLength: 8, example: 'StrongPass123!' },
            bio: { type: 'string', maxLength: 300, example: 'Photographer' },
            avatar: { type: 'string', format: 'uri', example: 'https://example.com/avatar.jpg' }
          }
        },
        LoginInput: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: { type: 'string', format: 'email', example: 'john@example.com' },
            password: { type: 'string', example: 'StrongPass123!' }
          }
        },
        ChangePasswordInput: {
          type: 'object',
          required: ['currentPassword', 'newPassword'],
          properties: {
            currentPassword: { type: 'string', example: 'StrongPass123!' },
            newPassword: { type: 'string', minLength: 8, example: 'NewStrongPass456!' }
          }
        },
        ForgotPasswordInput: {
          type: 'object',
          required: ['email'],
          properties: {
            email: { type: 'string', format: 'email', example: 'john@example.com' }
          }
        },
        ResetPasswordInput: {
          type: 'object',
          required: ['password'],
          properties: {
            password: { type: 'string', minLength: 8, example: 'NewStrongPass456!' }
          }
        },
        UpdateProfileInput: {
          type: 'object',
          properties: {
            username: { type: 'string', minLength: 3, maxLength: 30 },
            bio: { type: 'string', maxLength: 300 },
            avatar: { type: 'string', format: 'uri' }
          }
        },
        CreatePostInput: {
          type: 'object',
          properties: {
            caption: { type: 'string', maxLength: 2200, example: 'Sunset at the beach' },
            image: { type: 'string', format: 'uri', example: 'https://res.cloudinary.com/demo/image/upload/sample.jpg' },
            mediaPublicId: { type: 'string', example: 'instaconnect/uploads/sample' }
          }
        },
        UpdatePostInput: {
          type: 'object',
          properties: {
            caption: { type: 'string', maxLength: 2200 },
            image: { type: 'string', format: 'uri' },
            mediaPublicId: { type: 'string' }
          }
        },
        CommentInput: {
          type: 'object',
          required: ['text'],
          properties: {
            text: { type: 'string', minLength: 1, maxLength: 1000, example: 'Great photo!' }
          }
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            message: { type: 'string' },
            details: { type: 'array', items: { type: 'string' } }
          }
        }
      }
    }
  },
  apis: [path.join(__dirname, '../routes/*.js')]
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
