# 🏗 Architecture Documentation

## System Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                         USER INTERFACE                           │
│                                                                   │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │            Angular Frontend (Port 4200)                  │   │
│  │                                                           │   │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │   │
│  │  │   Login      │  │  Dashboard   │  │ Task Dialog  │  │   │
│  │  │  Component   │  │  Component   │  │  Component   │  │   │
│  │  └──────────────┘  └──────────────┘  └──────────────┘  │   │
│  │         │                  │                  │          │   │
│  │         └──────────────────┴──────────────────┘          │   │
│  │                          │                                │   │
│  │                  ┌───────▼────────┐                      │   │
│  │                  │  Services      │                      │   │
│  │                  │  (Auth, API)   │                      │   │
│  │                  └───────┬────────┘                      │   │
│  │                          │                                │   │
│  │                  ┌───────▼────────┐                      │   │
│  │                  │  NgRx Store    │                      │   │
│  │                  │  (State Mgmt)  │                      │   │
│  │                  └────────────────┘                      │   │
│  └─────────────────────────────────────────────────────────┘   │
└───────────────────────────┬─────────────────────────────────────┘
                            │
                            │ HTTP + JWT Token
                            │
┌───────────────────────────▼─────────────────────────────────────┐
│                    API GATEWAY / GUARDS                          │
│                                                                   │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  JwtAuthGuard → Validates token on every request        │   │
│  │  RolesGuard → Checks user role permissions              │   │
│  └─────────────────────────────────────────────────────────┘   │
└───────────────────────────┬─────────────────────────────────────┘
                            │
┌───────────────────────────▼─────────────────────────────────────┐
│                   NestJS Backend (Port 3000)                     │
│                                                                   │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                    CONTROLLERS                           │   │
│  │                                                           │   │
│  │  ┌───────────┐  ┌───────────┐  ┌────────────┐          │   │
│  │  │   Auth    │  │   Tasks   │  │  AuditLog  │          │   │
│  │  │Controller │  │Controller │  │ Controller │          │   │
│  │  └─────┬─────┘  └─────┬─────┘  └──────┬─────┘          │   │
│  └────────┼──────────────┼────────────────┼────────────────┘   │
│           │              │                │                     │
│  ┌────────▼──────────────▼────────────────▼────────────────┐   │
│  │                     SERVICES                             │   │
│  │                                                           │   │
│  │  ┌──────────┐  ┌────────────┐  ┌──────────────┐        │   │
│  │  │   Auth   │  │   Tasks    │  │  AuditLog    │        │   │
│  │  │  Service │  │  Service   │  │   Service    │        │   │
│  │  └────┬─────┘  └─────┬──────┘  └──────┬───────┘        │   │
│  └───────┼──────────────┼─────────────────┼────────────────┘   │
│          │              │                 │                     │
│          └──────────────┴─────────────────┘                     │
│                         │                                        │
│  ┌──────────────────────▼────────────────────────────────┐     │
│  │              TypeORM Repository Layer                  │     │
│  │                                                         │     │
│  │  User │ Organization │ Task │ Permission │ AuditLog   │     │
│  └──────────────────────┬────────────────────────────────┘     │
└─────────────────────────┼──────────────────────────────────────┘
                          │
┌─────────────────────────▼──────────────────────────────────────┐
│                    SQLite Database                              │
│                                                                  │
│  ┌──────────┐  ┌──────────────┐  ┌──────┐  ┌────────────┐    │
│  │  users   │  │organizations │  │tasks │  │audit_logs  │    │
│  └──────────┘  └──────────────┘  └──────┘  └────────────┘    │
└──────────────────────────────────────────────────────────────────┘
```

## Request Flow

### 1. Authentication Flow

```
┌─────────┐
│  User   │
└────┬────┘
     │ 1. Enter credentials
     │
┌────▼──────────┐
│ Login Form    │
└────┬──────────┘
     │ 2. POST /api/auth/login
     │
┌────▼──────────────────┐
│ Auth Controller       │
└────┬──────────────────┘
     │ 3. Validate credentials
     │
┌────▼──────────────────┐
│ Auth Service          │
│ - Check email         │
│ - Verify password     │
│ - Generate JWT        │
└────┬──────────────────┘
     │ 4. Return token + user
     │
┌────▼──────────────────┐
│ Frontend              │
│ - Store token         │
│ - Store user data     │
│ - Navigate to dashboard│
└───────────────────────┘
```

### 2. Task Creation Flow (with RBAC)

```
┌─────────┐
│  User   │
└────┬────┘
     │ 1. Click "New Task"
     │
┌────▼──────────┐
│ Task Dialog   │
└────┬──────────┘
     │ 2. Fill form & submit
     │
┌────▼──────────────────────┐
│ NgRx Store                 │
│ - Dispatch createTask      │
└────┬───────────────────────┘
     │ 3. POST /api/tasks
     │    Authorization: Bearer <token>
     │
┌────▼────────────────────────┐
│ JwtAuthGuard                │
│ - Validate token            │
│ - Extract user info         │
└────┬────────────────────────┘
     │ 4. Token valid, proceed
     │
┌────▼────────────────────────┐
│ Tasks Controller            │
└────┬────────────────────────┘
     │ 5. Call service
     │
┌────▼────────────────────────┐
│ Tasks Service               │
│ - Create task               │
│ - Set owner = current user  │
│ - Set org = user's org      │
└────┬────────────────────────┘
     │ 6. Save to database
     │
┌────▼────────────────────────┐
│ TypeORM → SQLite            │
└────┬────────────────────────┘
     │ 7. Log action
     │
┌────▼────────────────────────┐
│ Audit Service               │
│ - Create audit log          │
│ - Console log               │
└────┬────────────────────────┘
     │ 8. Return created task
     │
┌────▼────────────────────────┐
│ NgRx Store                  │
│ - Update state              │
│ - Add to task list          │
└─────────────────────────────┘
```

### 3. Authorization Check Flow

```
┌─────────────────────┐
│ User tries to       │
│ access task         │
└──────┬──────────────┘
       │
┌──────▼───────────────────────┐
│ Tasks Service                │
│ - Get task from DB           │
└──────┬───────────────────────┘
       │
┌──────▼───────────────────────┐
│ Check Access Method          │
│                              │
│ If OWNER:                    │
│   ✓ Check org hierarchy      │
│   ✓ Allow if same/child org  │
│                              │
│ If ADMIN:                    │
│   ✓ Check org hierarchy      │
│   ✓ Allow if same/child org  │
│                              │
│ If VIEWER:                   │
│   ✓ Check task owner         │
│   ✓ Allow only if owner      │
└──────┬───────────────────────┘
       │
    ┌──▼──┐
    │ OK? │
    └─┬─┬─┘
  YES │ │ NO
      │ │
┌─────▼─▼──────────────────┐
│ Return result            │
│ - Success: task data     │
│ - Failure: 403 Forbidden │
└──────────────────────────┘
```

## Data Access Patterns

### Organization Hierarchy

```
┌──────────────────────────────┐
│  Level 1 Organization        │
│  "TurboVets HQ"              │
│                              │
│  Users:                      │
│  - owner@turbovets.com       │
│  - admin@turbovets.com       │
└────────┬─────────────────────┘
         │
         │ Parent-Child relationship
         │
┌────────▼─────────────────────┐
│  Level 2 Organization        │
│  "TurboVets West Branch"     │
│                              │
│  Users:                      │
│  - viewer@turbovets.com      │
└──────────────────────────────┘

Access Rules:
- Owner/Admin in Level 1 → See tasks from Level 1 & Level 2
- Viewer in Level 2 → See only own tasks
```

### Task Visibility Matrix

```
          │ Own Task │ Org Task │ Child Org Task │ Other Org Task
──────────┼──────────┼──────────┼────────────────┼────────────────
OWNER     │    ✅    │    ✅    │      ✅        │       ❌
ADMIN     │    ✅    │    ✅    │      ✅        │       ❌
VIEWER    │    ✅    │    ❌    │      ❌        │       ❌
```

## State Management (NgRx)

```
┌─────────────────────────────────────────────┐
│              Component Layer                 │
│                                              │
│  Dashboard │ Login │ Task Dialog            │
└──────────────┬──────────────────────────────┘
               │
               │ dispatch(action)
               │
┌──────────────▼──────────────────────────────┐
│             Actions Layer                    │
│                                              │
│  loadTasks │ createTask │ updateTask │...  │
└──────────────┬──────────────────────────────┘
               │
        ┌──────┴──────┐
        │             │
┌───────▼──┐   ┌──────▼────────┐
│ Reducer  │   │   Effects     │
│          │   │               │
│ - Update │   │ - API calls   │
│   state  │   │ - Side effects│
└───────┬──┘   └──────┬────────┘
        │             │
        └──────┬──────┘
               │
┌──────────────▼──────────────────────────────┐
│              Store                           │
│                                              │
│  {                                           │
│    tasks: TasksState {                       │
│      entities: { ... },                      │
│      selectedTaskId: null,                   │
│      loading: false,                         │
│      error: null                             │
│    }                                         │
│  }                                           │
└──────────────┬──────────────────────────────┘
               │
               │ select(selector)
               │
┌──────────────▼──────────────────────────────┐
│           Selectors                          │
│                                              │
│  selectAllTasks                              │
│  selectTasksByStatus                         │
│  selectTasksStats                            │
└──────────────┬──────────────────────────────┘
               │
               │ Observable<Data>
               │
┌──────────────▼──────────────────────────────┐
│         Components Subscribe                 │
│                                              │
│  tasks$ = store.select(selectAllTasks)      │
└──────────────────────────────────────────────┘
```

## Security Layers

```
┌──────────────────────────────────────────┐
│         Layer 1: Transport               │
│         HTTPS (Production)               │
└──────────────────┬───────────────────────┘
                   │
┌──────────────────▼───────────────────────┐
│         Layer 2: Authentication          │
│         JWT Token Validation             │
│         (JwtAuthGuard)                   │
└──────────────────┬───────────────────────┘
                   │
┌──────────────────▼───────────────────────┐
│         Layer 3: Authorization           │
│         Role-Based Guards                │
│         (RolesGuard)                     │
└──────────────────┬───────────────────────┘
                   │
┌──────────────────▼───────────────────────┐
│         Layer 4: Business Logic          │
│         Service-Level Access Control     │
│         (checkAccess method)             │
└──────────────────┬───────────────────────┘
                   │
┌──────────────────▼───────────────────────┐
│         Layer 5: Data Access             │
│         ORM-Level Filtering              │
│         (Query Scoping)                  │
└──────────────────┬───────────────────────┘
                   │
┌──────────────────▼───────────────────────┐
│         Layer 6: Audit Trail             │
│         Action Logging                   │
│         (AuditService)                   │
└──────────────────────────────────────────┘
```

## Technology Stack

```
┌─────────────────────────────────────────────┐
│             Frontend Stack                   │
├─────────────────────────────────────────────┤
│ Angular 18         │ TypeScript Framework   │
│ NgRx 18            │ State Management       │
│ Angular Material   │ UI Components          │
│ Angular CDK        │ Drag & Drop            │
│ RxJS               │ Reactive Programming   │
└─────────────────────────────────────────────┘

┌─────────────────────────────────────────────┐
│             Backend Stack                    │
├─────────────────────────────────────────────┤
│ NestJS 10          │ Node.js Framework      │
│ TypeORM 0.3        │ ORM                    │
│ SQLite             │ Database               │
│ Passport JWT       │ Authentication         │
│ Bcrypt             │ Password Hashing       │
└─────────────────────────────────────────────┘

┌─────────────────────────────────────────────┐
│             Shared Libraries                 │
├─────────────────────────────────────────────┤
│ @turbovets-taskmgr/data  │ Interfaces & DTOs│
│ @turbovets-taskmgr/auth  │ RBAC Logic       │
└─────────────────────────────────────────────┘

┌─────────────────────────────────────────────┐
│             Development Tools                │
├─────────────────────────────────────────────┤
│ Nx 21              │ Monorepo Management    │
│ Jest               │ Testing Framework      │
│ ESLint             │ Code Linting           │
│ TypeScript 5.5     │ Type Safety            │
└─────────────────────────────────────────────┘
```

## Deployment Architecture (Future)

```
┌────────────────────────────────────────────────┐
│              Load Balancer                      │
└──────────────┬─────────────────────────────────┘
               │
       ┌───────┴────────┐
       │                │
┌──────▼──────┐  ┌──────▼──────┐
│  Frontend   │  │  Frontend   │
│  Instance 1 │  │  Instance 2 │
│  (Static)   │  │  (Static)   │
└─────────────┘  └─────────────┘
       │                │
       └───────┬────────┘
               │
┌──────────────▼─────────────────────────────────┐
│           API Gateway / Nginx                   │
└──────────────┬─────────────────────────────────┘
               │
       ┌───────┴────────┐
       │                │
┌──────▼──────┐  ┌──────▼──────┐
│  Backend    │  │  Backend    │
│  Instance 1 │  │  Instance 2 │
└──────┬──────┘  └──────┬──────┘
       │                │
       └───────┬────────┘
               │
┌──────────────▼─────────────────────────────────┐
│           PostgreSQL Database                   │
│           (Master/Replica)                      │
└─────────────────────────────────────────────────┘
               │
┌──────────────▼─────────────────────────────────┐
│           Redis Cache                           │
│           (Sessions, Permissions)               │
└─────────────────────────────────────────────────┘
```

---

This architecture provides:
- ✅ Separation of concerns
- ✅ Scalability
- ✅ Security in depth
- ✅ Maintainability
- ✅ Testability
- ✅ Type safety across the stack

