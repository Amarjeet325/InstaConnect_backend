# Instagram Clone - Backend API

This is the backend API for the Instagram Clone project, built with Node.js, Express, and MongoDB. It handles authentication, user profiles, posts, comments, likes, and image uploads.

## Features

- **Authentication**: JWT-based authentication with cookie storage.
- **User Management**: Profile retrieval, follow/unfollow functionality.
- **Post Management**: Create, update, delete, and fetch a personalized feed.
- **Social Interactions**: Like posts and comments, add/delete comments.
- **File Uploads**: Cloudinary integration for image storage via Multer.
- **Validation**: Request body validation using Joi.

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB (via Mongoose)
- **Security**: Bcrypt.js, JWT, Cookie-parser, CORS
- **Uploads**: Cloudinary, Multer
- **Validation**: Joi

## Setup Instructions

### 1. Prerequisites
- Node.js installed
- MongoDB instance (local or Atlas)
- Cloudinary account for image storage

### 2. Environment Variables
Create a `.env` file in the `backend` directory and add the following:

```env
PORT=3000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d
COOKIE_NAME=token
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

### 3. Installation
```bash
cd backend
npm install
```

### 4. Running the Server
```bash
# Development mode
npm run dev

# Production mode
npm start
```

## API Endpoints

### Auth Routes (`/api/auth`)
- `POST /signup`: Register a new user.
- `POST /login`: Authenticate and receive a cookie token.
- `POST /logout`: Clear the authentication cookie.
- `GET /me`: Get current authenticated user details.

### User Routes (`/api/user`)
- `GET /:id`: Get user profile with stats.
- `POST /:id/follow`: Follow a user.
- `POST /:id/unfollow`: Unfollow a user.

### Post Routes (`/api/post`)
- `GET /feed`: Get recent posts from followed users/all.
- `POST /`: Create a new post.
- `PUT /:id`: Update a post (author only).
- `DELETE /:id`: Delete a post (author only).
- `POST /:id/like`: Toggle like on a post.

### Comment Routes (`/api/comment`)
- `POST /:postId`: Add a comment to a post.
- `DELETE /:id`: Delete a comment (author only).
- `POST /like/:id`: Toggle like on a comment.

### Upload Routes (`/api/v1`)
- `POST /upload`: Upload an image and return the Cloudinary URL.
