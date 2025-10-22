# 🚀 Secure Task Management System

A comprehensive, enterprise-grade task management system with role-based access control (RBAC), built using NestJS and Angular in an Nx monorepo.

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Architecture](#architecture)
- [Setup Instructions](#setup-instructions)
- [Running the Application](#running-the-application)
- [Data Model](#data-model)
- [Access Control Implementation](#access-control-implementation)
- [API Documentation](#api-documentation)
- [Testing](#testing)
- [Project Structure](#project-structure)
- [Future Considerations](#future-considerations)

## 🎯 Overview

This project implements a secure, full-stack task management system with:
- **Backend**: NestJS with TypeORM and SQLite
- **Frontend**: Angular with NgRx state management
- **Authentication**: JWT-based authentication
- **Authorization**: Role-Based Access Control (RBAC)
- **UI/UX**: Material Design with drag-and-drop Kanban board
- **Testing**: Comprehensive Jest test suites

## ✨ Features

### Core Features
- ✅ **JWT Authentication** - Real authentication with login/logout
- ✅ **Role-Based Access Control** - Owner, Admin, Viewer roles with permission inheritance
- ✅ **Organization Hierarchy** - 2-level organization structure
- ✅ **Task Management** - Full CRUD operations with access control
- ✅ **Audit Logging** - Comprehensive activity tracking
- ✅ **Drag-and-Drop** - Intuitive Kanban board interface with visual feedback
- ✅ **Responsive Design** - Mobile-first, works on all devices
- ✅ **State Management** - NgRx for predictable state
- ✅ **Search & Filter** - Find tasks by category, status, and text
- ✅ **Dark Mode** - System preference detection with manual toggle
- ✅ **Keyboard Shortcuts** - Power user productivity features

### Bonus Features Implemented
- 📊 **Task Completion Visualization** - Stats dashboard with progress bars and completion rates
- 🎨 **Modern UI/UX** - Beautiful Material Design with polished animations
- 🔍 **Real-time Search** - Instant filtering of tasks with live updates
- 📱 **Mobile Optimized** - Fully responsive design for all screen sizes
- 🌙 **Dark Mode** - Toggle between light and dark themes with smooth transitions
- ⌨️ **Keyboard Shortcuts** - Productivity shortcuts for common actions:
  - `Ctrl+Q` - Create new task
  - `Ctrl+K` - Focus search
  - `Ctrl+R` - Refresh tasks
  - `Ctrl+/` - Show keyboard shortcuts
- 🎯 **Enhanced Drag-and-Drop** - Smooth Kanban board with visual feedback
- 💡 **Interactive Tooltips** - Contextual help and guidance
- ✨ **Polish & Animations** - Fade-ins, slide-ins, and hover effects

## 🏗 Architecture

### Nx Monorepo Layout

```
turbovets-taskmgr/
├── api/                        # NestJS Backend
│   ├── src/
│   │   ├── app/
│   │   │   ├── auth/          # Authentication module
│   │   │   ├── tasks/         # Task management module
│   │   │   ├── audit/         # Audit logging module
│   │   │   ├── entities/      # TypeORM entities
│   │   │   └── seed/          # Database seeding
│   │   ├── main.ts            # Application entry point
│   │   └── seed.ts            # Seed script
│   └── ormconfig.ts           # TypeORM configuration
│
├── web/                        # Angular Frontend
│   └── src/
│       └── app/
│           ├── auth/          # Login component
│           ├── dashboard/     # Main dashboard with Kanban
│           ├── guards/        # Route guards
│           ├── services/      # API & Auth services
│           └── state/         # NgRx store (actions, reducers, effects)
│
├── libs/                       # Shared Libraries
│   ├── data/                  # Shared TypeScript interfaces & DTOs
│   │   └── data/
│   │       └── src/lib/
│   │           ├── interfaces/  # Domain models
│   │           └── dto/         # Data transfer objects
│   │
│   └── auth/                  # Reusable RBAC logic
│       └── auth/
│           └── src/lib/
│               ├── decorators/  # Custom decorators (@Roles, @CurrentUser)
│               └── guards/      # Authorization guards
│
└── package.json               # Root dependencies
```

### Rationale for Monorepo Structure

1. **Shared Libraries** (`libs/data`, `libs/auth`):
   - Eliminates code duplication
   - Type-safe interfaces shared between frontend and backend
   - Reusable RBAC decorators and guards

2. **Separation of Concerns**:
   - Backend (`api/`) handles business logic, data access, and security
   - Frontend (`web/`) focuses on UI/UX and state management
   - Clear boundaries improve maintainability

3. **Nx Benefits**:
   - Incremental builds and caching
   - Dependency graph visualization
   - Consistent tooling across projects

## 🚀 Setup Instructions

### Prerequisites

- Node.js (v18 or higher)
- npm (v9 or higher)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd turbovets-taskmgr
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Configuration**

   The backend uses environment variables. Create `api/.env` file (example provided in `api/.env.example`):

   ```env
   # JWT Configuration
   JWT_SECRET=dev-secret-key-for-turbovets-task-manager-2024
   JWT_EXPIRATION=24h

   # Database Configuration
   DATABASE_PATH=database.sqlite

   # Server Configuration
   PORT=3000
   ```

4. **Database Setup**

   The application uses SQLite with TypeORM. The database will be created automatically on first run.

   To seed the database with sample data:
   ```bash
   npx nx build api
   node dist/api/main.js
   ```

   The seed data includes:
   - 2 Organizations (parent and child)
   - 3 Users (Owner, Admin, Viewer)
   - Sample tasks
   - RBAC permissions

## 🏃 Running the Application

### Development Mode

**Terminal 1 - Start Backend:**
```bash
npx nx serve api
```
Backend will run at `http://localhost:3000/api`

**Terminal 2 - Start Frontend:**
```bash
npx nx serve web
```
Frontend will run at `http://localhost:4200`

### Production Build

**Build Backend:**
```bash
npx nx build api --configuration=production
```

**Build Frontend:**
```bash
npx nx build web --configuration=production
```

### Demo Credentials

```
Owner:  owner@turbovets.com   / owner123
Admin:  admin@turbovets.com   / admin123
Viewer: viewer@turbovets.com  / viewer123
```

## 📊 Data Model

### Entity Relationship Diagram

```
┌─────────────────┐       ┌──────────────────┐
│  Organization   │◄─────┐│      User        │
├─────────────────┤       │├──────────────────┤
│ id              │       ││ id               │
│ name            │       ││ email            │
│ parentOrgId     │       ││ username         │
│ level (1 or 2)  │       ││ password (hash)  │
└─────────────────┘       ││ role             │
        ▲                 ││ organizationId   │
        │                 │└──────────────────┘
        │                 │         │
        │                 │         │ owns
        │                 │         ▼
        │                 │┌──────────────────┐
        │                 ││      Task        │
        │                 │├──────────────────┤
        │                 ││ id               │
        │                 ││ title            │
        │                 ││ description      │
        └─────────────────┼│ status           │
          belongs to      ││ category         │
                          ││ priority         │
                          ││ ownerId          │
                          ││ organizationId   │
                          │└──────────────────┘
                          │
                          │
┌─────────────────┐       │┌──────────────────┐
│   Permission    │       ││   AuditLog       │
├─────────────────┤       │├──────────────────┤
│ id              │       ││ id               │
│ role            │       ││ userId           │
│ resource        │       ││ action           │
│ action          │       ││ resource         │
└─────────────────┘       ││ resourceId       │
                          ││ organizationId   │
                          ││ metadata         │
                          ││ timestamp        │
                          │└──────────────────┘
                          └──────────────────────
```

### Database Schema

#### Users Table
- `id` (UUID, Primary Key)
- `email` (String, Unique)
- `username` (String)
- `password` (String, Hashed with bcrypt)
- `role` (Enum: OWNER, ADMIN, VIEWER)
- `organizationId` (UUID, Foreign Key)
- `createdAt`, `updatedAt` (Timestamps)

#### Organizations Table
- `id` (UUID, Primary Key)
- `name` (String)
- `parentOrganizationId` (UUID, Nullable, Self-referencing FK)
- `level` (Integer: 1 or 2)
- `createdAt`, `updatedAt` (Timestamps)

#### Tasks Table
- `id` (UUID, Primary Key)
- `title` (String)
- `description` (Text)
- `status` (Enum: TODO, IN_PROGRESS, DONE)
- `category` (Enum: WORK, PERSONAL, URGENT, OTHER)
- `priority` (Integer: 0-5)
- `ownerId` (UUID, Foreign Key → Users)
- `organizationId` (UUID, Foreign Key → Organizations)
- `completedAt` (Timestamp, Nullable)
- `createdAt`, `updatedAt` (Timestamps)

#### Permissions Table
- `id` (UUID, Primary Key)
- `role` (Enum: OWNER, ADMIN, VIEWER)
- `resource` (Enum: TASK, USER, ORGANIZATION, AUDIT_LOG)
- `action` (Enum: CREATE, READ, UPDATE, DELETE)
- `createdAt` (Timestamp)

#### AuditLogs Table
- `id` (UUID, Primary Key)
- `userId` (UUID, Foreign Key → Users)
- `action` (String)
- `resource` (String)
- `resourceId` (String)
- `organizationId` (UUID, Foreign Key → Organizations)
- `metadata` (JSON)
- `ipAddress`, `userAgent` (Strings, Optional)
- `timestamp` (Timestamp)

## 🔐 Access Control Implementation

### Role Hierarchy

```
OWNER (Level 3)
  ↓ inherits all permissions from
ADMIN (Level 2)
  ↓ inherits some permissions from
VIEWER (Level 1)
```

### Role Permissions

#### OWNER
- ✅ Full access to all tasks in their organization and child organizations
- ✅ Can create, read, update, delete any task
- ✅ Can manage users
- ✅ Can view audit logs
- ✅ Organization-wide visibility

#### ADMIN
- ✅ Access to tasks in their organization and child organizations
- ✅ Can create, read, update, delete tasks
- ✅ Can view audit logs
- ⛔ Cannot manage users (OWNER only)

#### VIEWER
- ✅ Can create their own tasks
- ✅ Can read their own tasks
- ✅ Can update their own tasks
- ⛔ Cannot delete tasks (even their own)
- ⛔ Can only see tasks they own

### Organization Hierarchy Access

**2-Level Hierarchy:**
- Level 1 (Parent) organizations can see tasks from Level 2 (Child) organizations
- Level 2 organizations can only see their own tasks
- Users in parent organizations (OWNER/ADMIN) have visibility into child organizations

### JWT Authentication Integration

1. **Login Flow:**
   ```
   User → POST /api/auth/login → JWT Token Generated
   Token contains: { userId, email, role, organizationId }
   ```

2. **Request Authentication:**
   ```
   Client → Request with Authorization: Bearer <token>
   → JwtAuthGuard validates token
   → JwtStrategy extracts user info
   → User object attached to request
   ```

3. **Authorization:**
   ```
   Request → RolesGuard checks user role
   → Task Service checks organization access
   → Action allowed/denied
   → AuditLog created
   ```

### Implementation Details

**Backend Guards:**
- `JwtAuthGuard` - Validates JWT token on every request
- `RolesGuard` - Checks if user has required role(s)
- Access control logic in service layer for fine-grained permissions

**Decorators:**
- `@Public()` - Bypass authentication (for login/register)
- `@Roles(...roles)` - Require specific role(s)
- `@CurrentUser()` - Inject authenticated user into controller

**Frontend:**
- `authGuard` - Protects routes, redirects to login if not authenticated
- JWT token stored in localStorage
- Token automatically attached to API requests
- Automatic logout on token expiration

## 📡 API Documentation

### Base URL
```
http://localhost:3000/api
```

### Authentication Endpoints

#### POST /auth/login
Login with credentials

**Request:**
```json
{
  "email": "owner@turbovets.com",
  "password": "owner123"
}
```

**Response:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "uuid",
    "email": "owner@turbovets.com",
    "username": "Owner User",
    "role": "OWNER",
    "organizationId": "uuid"
  }
}
```

#### POST /auth/register
Register a new user (requires valid organizationId)

**Request:**
```json
{
  "email": "newuser@example.com",
  "username": "New User",
  "password": "password123",
  "organizationId": "valid-org-uuid"
}
```

### Task Endpoints

All task endpoints require authentication via `Authorization: Bearer <token>` header.

#### GET /tasks
Get all accessible tasks (scoped by role and organization)

**Response:**
```json
[
  {
    "id": "uuid",
    "title": "Complete project documentation",
    "description": "Write comprehensive README",
    "status": "IN_PROGRESS",
    "category": "WORK",
    "priority": 4,
    "ownerId": "uuid",
    "organizationId": "uuid",
    "createdAt": "2024-01-01T00:00:00Z",
    "updatedAt": "2024-01-01T00:00:00Z"
  }
]
```

#### POST /tasks
Create a new task

**Request:**
```json
{
  "title": "New Task",
  "description": "Task description",
  "category": "WORK",
  "status": "TODO",
  "priority": 3
}
```

**Response:** Created task object

#### GET /tasks/:id
Get a specific task

**Response:** Task object

#### PATCH /tasks/:id
Update a task

**Request:**
```json
{
  "title": "Updated Title",
  "status": "DONE",
  "priority": 5
}
```

**Response:** Updated task object

#### DELETE /tasks/:id
Delete a task

**Response:** 200 OK (no content)

### Audit Log Endpoints

#### GET /audit-log
Get audit logs for current organization (Owner/Admin only)

**Note**: The frontend includes a dedicated Audit Log page accessible from the dashboard menu (Owner/Admin only).

**Query Parameters:**
- `limit` (optional, default: 100)

**Response:**
```json
[
  {
    "id": "uuid",
    "userId": "uuid",
    "action": "CREATE",
    "resource": "TASK",
    "resourceId": "task-uuid",
    "organizationId": "uuid",
    "metadata": {
      "title": "Task Title"
    },
    "timestamp": "2024-01-01T00:00:00Z"
  }
]
```

#### GET /audit-log/my-logs
Get audit logs for current user

**Query Parameters:**
- `limit` (optional, default: 100)

### Error Responses

**401 Unauthorized:**
```json
{
  "statusCode": 401,
  "message": "Unauthorized",
  "error": "Unauthorized"
}
```

**403 Forbidden:**
```json
{
  "statusCode": 403,
  "message": "Access denied",
  "error": "Forbidden"
}
```

**404 Not Found:**
```json
{
  "statusCode": 404,
  "message": "Task not found",
  "error": "Not Found"
}
```

## 🧪 Testing

### Backend Tests

Run backend tests:
```bash
npx nx test api
```

**Test Coverage:**
- ✅ Authentication Service (login, register, JWT generation)
- ✅ Tasks Service (CRUD operations, access control)
- ✅ RBAC Guards (role checking, permission inheritance)
- ✅ Entity validation

### Frontend Tests

Run frontend tests:
```bash
npx nx test web
```

**Test Coverage:**
- ✅ Auth Service (login, logout, token management)
- ✅ Component rendering
- ✅ NgRx actions, reducers, effects

### E2E Tests

Run end-to-end tests:
```bash
npx nx e2e web-e2e
```

### Test Strategy

1. **Unit Tests** - Test individual functions and services
2. **Integration Tests** - Test API endpoints with mocked database
3. **E2E Tests** - Test complete user flows

## 📁 Project Structure

```
turbovets-taskmgr/
├── api/                           # Backend (NestJS)
│   ├── src/
│   │   ├── app/
│   │   │   ├── auth/             # Authentication module
│   │   │   │   ├── auth.controller.ts
│   │   │   │   ├── auth.service.ts
│   │   │   │   ├── auth.module.ts
│   │   │   │   ├── jwt.strategy.ts
│   │   │   │   ├── jwt-auth.guard.ts
│   │   │   │   └── *.spec.ts
│   │   │   ├── tasks/            # Task management module
│   │   │   │   ├── tasks.controller.ts
│   │   │   │   ├── tasks.service.ts
│   │   │   │   ├── tasks.module.ts
│   │   │   │   └── *.spec.ts
│   │   │   ├── audit/            # Audit logging
│   │   │   │   ├── audit.controller.ts
│   │   │   │   ├── audit.service.ts
│   │   │   │   └── audit.module.ts
│   │   │   ├── entities/         # TypeORM entities
│   │   │   │   ├── user.entity.ts
│   │   │   │   ├── organization.entity.ts
│   │   │   │   ├── task.entity.ts
│   │   │   │   ├── permission.entity.ts
│   │   │   │   └── audit-log.entity.ts
│   │   │   ├── seed/             # Database seeding
│   │   │   │   ├── seed.service.ts
│   │   │   │   └── seed.module.ts
│   │   │   └── app.module.ts
│   │   ├── main.ts
│   │   └── seed.ts
│   └── ormconfig.ts
│
├── web/                           # Frontend (Angular)
│   └── src/
│       └── app/
│           ├── auth/
│           │   └── login/
│           │       ├── login.component.ts
│           │       ├── login.component.html
│           │       ├── login.component.scss
│           │       └── login.component.spec.ts
│           ├── dashboard/
│           │   ├── dashboard.component.ts
│           │   ├── dashboard.component.html
│           │   ├── dashboard.component.scss
│           │   └── task-dialog/
│           │       ├── task-dialog.component.ts
│           │       ├── task-dialog.component.html
│           │       └── task-dialog.component.scss
│           ├── guards/
│           │   └── auth.guard.ts
│           ├── services/
│           │   ├── api.service.ts
│           │   ├── auth.service.ts
│           │   └── *.spec.ts
│           ├── state/
│           │   └── tasks/
│           │       ├── tasks.actions.ts
│           │       ├── tasks.reducer.ts
│           │       ├── tasks.effects.ts
│           │       └── tasks.selectors.ts
│           ├── app.component.ts
│           ├── app.routes.ts
│           └── app.config.ts
│
├── libs/                          # Shared Libraries
│   ├── data/data/                # Shared interfaces & DTOs
│   │   └── src/
│   │       ├── lib/
│   │       │   ├── interfaces/
│   │       │   │   ├── user.interface.ts
│   │       │   │   ├── organization.interface.ts
│   │       │   │   ├── task.interface.ts
│   │       │   │   ├── permission.interface.ts
│   │       │   │   └── audit-log.interface.ts
│   │       │   └── dto/
│   │       │       ├── auth.dto.ts
│   │       │       ├── task.dto.ts
│   │       │       ├── organization.dto.ts
│   │       │       └── user.dto.ts
│   │       └── index.ts
│   │
│   └── auth/auth/                # RBAC shared logic
│       └── src/
│           ├── lib/
│           │   ├── decorators/
│           │   │   ├── roles.decorator.ts
│           │   │   ├── permissions.decorator.ts
│           │   │   └── current-user.decorator.ts
│           │   └── guards/
│           │       ├── roles.guard.ts
│           │       └── permissions.guard.ts
│           └── index.ts
│
├── package.json
├── nx.json
├── tsconfig.base.json
└── README.md
```

## 🔮 Future Considerations

### Advanced Features
1. **Role Delegation** - Allow OWNER to create custom roles with specific permissions
2. **Task Templates** - Reusable task templates for common workflows
3. **Task Comments** - Collaborative discussion on tasks
4. **File Attachments** - Upload files to tasks
5. **Real-time Updates** - WebSocket integration for live updates
6. **Email Notifications** - Task assignment and status change notifications

### Production-Ready Security
1. **JWT Refresh Tokens** - Implement refresh token rotation
2. **CSRF Protection** - Add CSRF tokens for state-changing operations
3. **Rate Limiting** - Prevent brute-force attacks
4. **Input Sanitization** - Enhanced XSS protection
5. **Security Headers** - Helmet.js for HTTP headers
6. **API Key Management** - For external integrations
7. **Two-Factor Authentication** - Enhanced security for sensitive accounts

### Performance Optimizations
1. **RBAC Caching** - Cache permission checks with Redis
2. **Database Indexing** - Optimize queries with proper indexes
3. **Pagination** - Implement cursor-based pagination for large datasets
4. **Query Optimization** - Use query builders efficiently
5. **CDN Integration** - Serve static assets from CDN
6. **Lazy Loading** - Split frontend bundles for faster initial load

### Scalability
1. **Database Migration** - Move from SQLite to PostgreSQL for production
2. **Microservices** - Split into separate services (auth, tasks, notifications)
3. **Message Queue** - RabbitMQ/SQS for async processing
4. **Load Balancing** - Horizontal scaling with multiple instances
5. **Caching Layer** - Redis for session management and caching

### DevOps & Monitoring
1. **Docker Containerization** - Docker Compose for local dev, Kubernetes for production
2. **CI/CD Pipeline** - Automated testing and deployment
3. **Logging** - Structured logging with ELK stack
4. **Monitoring** - Application performance monitoring (APM)
5. **Error Tracking** - Sentry or similar for error tracking

### Compliance
1. **GDPR Compliance** - Right to deletion, data export
2. **SOC 2 Compliance** - Audit trails and security controls
3. **Data Encryption** - At-rest and in-transit encryption
4. **Backup Strategy** - Automated backups with retention policies

---

## 👨‍💻 Development

Built with ❤️ using:
- [NestJS](https://nestjs.com/) - Backend framework
- [Angular](https://angular.io/) - Frontend framework
- [TypeORM](https://typeorm.io/) - ORM
- [NgRx](https://ngrx.io/) - State management
- [Angular Material](https://material.angular.io/) - UI components
- [Nx](https://nx.dev/) - Monorepo tooling

## 📝 License

MIT

---

**Time to Complete**: 8 hours (as per challenge requirements)
