# NestNear - Student Accommodation Platform

A complete full-stack web application for helping students discover, compare, and book accommodation options like PGs, hostels, and rental rooms when relocating to a new city.

## 🏗️ Architecture

**Frontend**: Next.js 15 (App Router) with React 19, Tailwind CSS, and Lucide icons
**Backend**: Node.js with Express.js (ES Modules), RESTful API architecture
**Database**: MongoDB with Mongoose 
**Authentication**: JWT-based with access/refresh token rotation

## 📋 Features

### For Students
- Browse and search accommodation listings with advanced filters
- View detailed property information with photo galleries
- Save favorites and manage personal collections
- Submit booking requests (visit or stay)
- Write and manage reviews for stayed properties
- In-app notifications for booking updates
- Comprehensive dashboard with booking history

### For Service Providers
- Create and manage property listings with photo uploads
- Handle incoming booking requests (accept/reject/complete)
- Track listing performance and availability
- Provider verification system
- Dedicated management dashboard

### For Administrators
- User and provider management with verification controls
- Listing moderation and approval workflow
- Review moderation and content management
- Report system for handling user complaints
- Comprehensive analytics and statistics dashboard
- Platform-wide content oversight

## 🚀 Quick Start

### Prerequisites

- Node.js 24 and npm
- MongoDB Atlas or a local MongoDB replica set (booking updates use transactions)
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd NestNear
   ```

2. **Install backend dependencies**
   ```bash
   cd backend
   npm install
   ```

3. **Install frontend dependencies**
   ```bash
   cd ../frontend
   npm install
   ```

### Environment Configuration

1. **Backend Environment** (`backend/.env`)
   ```bash
   cp backend/.env.example backend/.env
   ```
   
   Configure the following required variables:
   ```env
   # Database
   MONGODB_URI=mongodb://localhost:27017/nestnear?replicaSet=rs0
   
   # JWT Secrets (minimum 32 characters each)
   JWT_ACCESS_SECRET=your-super-secure-access-token-secret-key
   JWT_REFRESH_SECRET=your-super-secure-refresh-token-secret-key
   
   # Server Configuration
   PORT=5000
   NODE_ENV=development
   FRONTEND_ORIGIN=http://localhost:3000
   
   # File Upload
   UPLOAD_DIR=uploads
   PUBLIC_UPLOAD_URL=http://localhost:5000/uploads
   
   # Admin Account (for initial setup)
   ADMIN_NAME=Admin User
   ADMIN_EMAIL=admin@nestnear.com
   ADMIN_PASSWORD=SecurePassword123!
   
   ```

2. **Frontend Environment** (`frontend/.env.local`)
   ```bash
   cp frontend/.env.example frontend/.env.local
   ```
   
   Configure:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
   ```

### Database Setup

1. **Connect to MongoDB Atlas or initialize a local MongoDB replica set** using the replica set name in your URI.

2. **Create Admin Account**
   ```bash
   cd backend
   npm run create-admin
   ```

### Running the Application

1. **Start the backend server**
   ```bash
   cd backend
   npm run dev
   ```
   Backend will run on http://localhost:5000

2. **Start the frontend development server**
   ```bash
   cd frontend
   npm run dev
   ```
   Frontend will run on http://localhost:3000

3. **Access the application**
   - **Student/Provider Registration**: http://localhost:3000/register
   - **Login**: http://localhost:3000/login
   - **Admin Dashboard**: http://localhost:3000/admin (use the account created by `npm run create-admin`)
   - **API Documentation**: http://localhost:5000/api/v1/docs

## 🔐 Security Features

- **JWT Authentication**: Short-lived access tokens (15 minutes) with secure refresh token rotation
- **Password Security**: bcrypt hashing with 12 rounds
- **CSRF Protection**: Double-submit cookie pattern for state-changing operations
- **Rate Limiting**: Configurable limits on authentication and write operations
- **Input Validation**: Comprehensive Zod schema validation on all endpoints
- **Role-based Access Control**: Strict authorization middleware with resource ownership checks
- **Secure Cookies**: HttpOnly, Secure, and SameSite configurations
- **Security Headers**: Helmet middleware with CORS allowlisting

## 🗄️ Database Schema

### Core Models

- **User**: Authentication, profiles, roles (student/provider/admin)
- **Listing**: Property details, pricing (stored in paise), amenities, location
- **Booking**: Request workflow with state machine transitions
- **Review**: Rating system with ownership validation
- **Favorite**: User-specific saved listings
- **Notification**: In-app notification system
- **RefreshToken**: Secure token management with rotation
- **Report**: Content moderation and user reporting

### Key Design Decisions

- **Currency**: All amounts stored as integers in paise (₹1 = 100 paise) for precision
- **State Management**: Booking status transitions enforced via state machine
- **Soft Relationships**: Proper MongoDB references with population
- **Indexing**: Strategic compound indexes for performance
- **Validation**: Both database-level and application-level validation

## 🛠️ API Documentation

The API follows RESTful conventions with consistent JSON responses:

### Base URL
```
http://localhost:5000/api/v1
```

### Authentication Endpoints
- `POST /auth/register` - User registration
- `POST /auth/login` - User authentication
- `POST /auth/refresh` - Token refresh
- `POST /auth/logout` - Session termination
- `GET /auth/me` - Current user info

### Listing Endpoints
- `GET /listings` - Search and filter listings
- `GET /listings/featured` - Featured listings
- `GET /listings/:id` - Listing details with reviews

### Student Endpoints (Authenticated)
- `GET /student/favorites` - Saved listings
- `POST /student/favorites` - Add to favorites
- `GET /student/bookings` - Booking history
- `POST /student/bookings` - Create booking request

### Provider Endpoints (Authenticated)
- `GET /provider/listings` - Provider's listings
- `POST /provider/listings` - Create new listing
- `PATCH /provider/listings/:id` - Update listing
- `GET /provider/bookings` - Incoming requests

### Admin Endpoints (Admin Only)
- `GET /admin/stats` - Platform statistics
- `GET /admin/users` - User management
- `PATCH /admin/listings/:id/moderate` - Listing moderation
- `GET /admin/reports` - Report management

### Interactive Documentation
Visit http://localhost:5000/api/v1/docs in development. Swagger is disabled in production.

## 🎨 Frontend Architecture

### Technology Stack
- **Framework**: Next.js 15 with App Router
- **Styling**: Tailwind CSS with custom design system
- **Icons**: Lucide React
- **State Management**: React Context (AuthContext, ToastContext)
- **API Client**: Custom fetch wrapper with automatic token refresh

### Design System
- **Colors**: Forest (green brand), Clay (orange accent), Sand (neutral), Ink (text)
- **Typography**: Plus Jakarta Sans (body), Fraunces (display)
- **Components**: Reusable card, form, navigation, and dashboard components

### Key Pages
- **Public**: Homepage, listing search, listing details, auth pages
- **Student**: Dashboard, favorites, bookings, notifications, settings
- **Provider**: Listing management, booking requests, dashboard
- **Admin**: User management, content moderation, analytics

## 🔄 Deployment

### Production Build

1. **Backend**
   ```bash
   cd backend
   npm start
   ```

2. **Frontend**
   ```bash
   cd frontend
   npm run build
   npm start
   ```

### Vercel and Render

- In Render, select `backend` as the root directory, `npm ci` as the build command, and `npm start` as the start command. Set the health check path to `/api/v1/health`. The production MongoDB credentials must allow index creation because startup creates the declared indexes before serving traffic.
- In Render, set `NODE_ENV=production`, `MONGODB_URI`, distinct `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` values, and `COOKIE_SECURE=true`. Set `APP_URL` to the Render origin and `FRONTEND_ORIGIN` to the Vercel origin.
- In Vercel, select `frontend` as the root directory. Set `NEXT_PUBLIC_API_URL=/api/v1` and `API_PROXY_ORIGIN=https://your-service.onrender.com` before building. The rewrite keeps browser API requests and session cookies on the frontend origin.
- Listing photos currently use local disk. `UPLOAD_DIR` controls the write location and `PUBLIC_UPLOAD_URL` controls the URL stored with each photo. For a persistent Render disk, set `UPLOAD_DIR` to its mount path and `PUBLIC_UPLOAD_URL` to the Render origin followed by `/uploads`.
- Create the admin account with `npm run create-admin` from `backend` using the production environment variables.

## 🧪 Development

### Available Scripts

**Backend**:
- `npm run dev` - Development server with file watching
- `npm start` - Production server
- `npm run create-admin` - Create admin account

**Frontend**:
- `npm run dev` - Development server
- `npm run build` - Production build
- `npm run start` - Production server
- `npm run lint` - Code linting

### Code Quality

- **ES Modules**: Modern JavaScript with import/export
- **Async/Await**: Consistent error handling with try/catch
- **Validation**: Zod schemas for type-safe validation
- **Error Handling**: Centralized error handling with custom error types
- **Security**: Input sanitization and secure coding patterns
