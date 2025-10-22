# 🧪 API Testing Guide

This guide provides examples for testing the API endpoints using various tools.

## Base URL

```
http://localhost:3000/api
```

## Authentication Flow

### 1. Login

**Endpoint:** `POST /auth/login`

**Request:**
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "owner@turbovets.com",
    "password": "owner123"
  }'
```

**Response:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "owner@turbovets.com",
    "username": "Owner User",
    "role": "OWNER",
    "organizationId": "550e8400-e29b-41d4-a716-446655440001"
  }
}
```

**Save the token for subsequent requests!**

## Task Endpoints

### 2. Get All Tasks

**Endpoint:** `GET /tasks`

**Request:**
```bash
curl -X GET http://localhost:3000/api/tasks \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

**Response:**
```json
[
  {
    "id": "task-uuid",
    "title": "Review quarterly reports",
    "description": "Analyze Q4 financial reports and prepare summary",
    "status": "TODO",
    "category": "WORK",
    "priority": 5,
    "ownerId": "user-uuid",
    "organizationId": "org-uuid",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z",
    "completedAt": null
  }
]
```

### 3. Create a Task

**Endpoint:** `POST /tasks`

**Request:**
```bash
curl -X POST http://localhost:3000/api/tasks \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Implement new feature",
    "description": "Add user profile management",
    "category": "WORK",
    "status": "TODO",
    "priority": 4
  }'
```

**Response:**
```json
{
  "id": "new-task-uuid",
  "title": "Implement new feature",
  "description": "Add user profile management",
  "status": "TODO",
  "category": "WORK",
  "priority": 4,
  "ownerId": "your-user-id",
  "organizationId": "your-org-id",
  "createdAt": "2024-01-01T10:30:00.000Z",
  "updatedAt": "2024-01-01T10:30:00.000Z",
  "completedAt": null
}
```

### 4. Get Single Task

**Endpoint:** `GET /tasks/:id`

**Request:**
```bash
curl -X GET http://localhost:3000/api/tasks/task-uuid \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### 5. Update a Task

**Endpoint:** `PATCH /tasks/:id`

**Request:**
```bash
curl -X PATCH http://localhost:3000/api/tasks/task-uuid \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "IN_PROGRESS",
    "priority": 5
  }'
```

**Response:**
```json
{
  "id": "task-uuid",
  "title": "Implement new feature",
  "description": "Add user profile management",
  "status": "IN_PROGRESS",
  "category": "WORK",
  "priority": 5,
  "ownerId": "your-user-id",
  "organizationId": "your-org-id",
  "createdAt": "2024-01-01T10:30:00.000Z",
  "updatedAt": "2024-01-01T10:35:00.000Z",
  "completedAt": null
}
```

### 6. Delete a Task

**Endpoint:** `DELETE /tasks/:id`

**Request:**
```bash
curl -X DELETE http://localhost:3000/api/tasks/task-uuid \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

**Response:** `200 OK` (no body)

## Audit Log Endpoints

### 7. Get Organization Audit Logs (Owner/Admin Only)

**Endpoint:** `GET /audit-log?limit=50`

**Request:**
```bash
curl -X GET "http://localhost:3000/api/audit-log?limit=50" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

**Response:**
```json
[
  {
    "id": "log-uuid",
    "userId": "user-uuid",
    "action": "CREATE",
    "resource": "TASK",
    "resourceId": "task-uuid",
    "organizationId": "org-uuid",
    "metadata": {
      "title": "Implement new feature"
    },
    "ipAddress": null,
    "userAgent": null,
    "timestamp": "2024-01-01T10:30:00.000Z"
  }
]
```

### 8. Get My Audit Logs

**Endpoint:** `GET /audit-log/my-logs`

**Request:**
```bash
curl -X GET http://localhost:3000/api/audit-log/my-logs \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## Testing Different Roles

### As Owner

```bash
# Login as Owner
TOKEN=$(curl -s -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "owner@turbovets.com", "password": "owner123"}' \
  | jq -r '.access_token')

# Owner can see all tasks
curl -X GET http://localhost:3000/api/tasks \
  -H "Authorization: Bearer $TOKEN"

# Owner can access audit logs
curl -X GET http://localhost:3000/api/audit-log \
  -H "Authorization: Bearer $TOKEN"
```

### As Admin

```bash
# Login as Admin
TOKEN=$(curl -s -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "admin@turbovets.com", "password": "admin123"}' \
  | jq -r '.access_token')

# Admin can see org tasks
curl -X GET http://localhost:3000/api/tasks \
  -H "Authorization: Bearer $TOKEN"

# Admin can access audit logs
curl -X GET http://localhost:3000/api/audit-log \
  -H "Authorization: Bearer $TOKEN"
```

### As Viewer

```bash
# Login as Viewer
TOKEN=$(curl -s -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "viewer@turbovets.com", "password": "viewer123"}' \
  | jq -r '.access_token')

# Viewer can only see their own tasks
curl -X GET http://localhost:3000/api/tasks \
  -H "Authorization: Bearer $TOKEN"

# Viewer CANNOT access audit logs (will get 403)
curl -X GET http://localhost:3000/api/audit-log \
  -H "Authorization: Bearer $TOKEN"
```

## Testing RBAC

### Test 1: Viewer Cannot Access Other's Tasks

```bash
# Login as Owner and create a task
OWNER_TOKEN=$(curl -s -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "owner@turbovets.com", "password": "owner123"}' \
  | jq -r '.access_token')

TASK_ID=$(curl -s -X POST http://localhost:3000/api/tasks \
  -H "Authorization: Bearer $OWNER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title": "Owner Task", "description": "Test", "category": "WORK"}' \
  | jq -r '.id')

# Login as Viewer and try to access owner's task
VIEWER_TOKEN=$(curl -s -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "viewer@turbovets.com", "password": "viewer123"}' \
  | jq -r '.access_token')

# This should return 403 Forbidden
curl -X GET http://localhost:3000/api/tasks/$TASK_ID \
  -H "Authorization: Bearer $VIEWER_TOKEN"
```

### Test 2: Owner Can Access All Tasks

```bash
# Login as Owner
OWNER_TOKEN=$(curl -s -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "owner@turbovets.com", "password": "owner123"}' \
  | jq -r '.access_token')

# Owner should see tasks from all organizations
curl -X GET http://localhost:3000/api/tasks \
  -H "Authorization: Bearer $OWNER_TOKEN" \
  | jq 'length'  # Should show multiple tasks
```

### Test 3: Admin Can Manage Tasks in Their Org

```bash
# Login as Admin
ADMIN_TOKEN=$(curl -s -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "admin@turbovets.com", "password": "admin123"}' \
  | jq -r '.access_token')

# Admin can create tasks
curl -X POST http://localhost:3000/api/tasks \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Admin Task",
    "description": "Created by admin",
    "category": "WORK",
    "priority": 3
  }'
```

## Error Scenarios

### 1. Missing Token (401 Unauthorized)

```bash
curl -X GET http://localhost:3000/api/tasks
```

**Response:**
```json
{
  "statusCode": 401,
  "message": "Unauthorized"
}
```

### 2. Invalid Token (401 Unauthorized)

```bash
curl -X GET http://localhost:3000/api/tasks \
  -H "Authorization: Bearer invalid-token"
```

### 3. Insufficient Permissions (403 Forbidden)

```bash
# Viewer trying to access audit logs
curl -X GET http://localhost:3000/api/audit-log \
  -H "Authorization: Bearer VIEWER_TOKEN"
```

**Response:**
```json
{
  "statusCode": 403,
  "message": "Forbidden resource",
  "error": "Forbidden"
}
```

### 4. Task Not Found (404)

```bash
curl -X GET http://localhost:3000/api/tasks/non-existent-id \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Response:**
```json
{
  "statusCode": 404,
  "message": "Task not found",
  "error": "Not Found"
}
```

### 5. Invalid Credentials (401)

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "wrong@email.com",
    "password": "wrongpass"
  }'
```

**Response:**
```json
{
  "statusCode": 401,
  "message": "Invalid credentials",
  "error": "Unauthorized"
}
```

## Postman Collection

Import this JSON into Postman for easy testing:

```json
{
  "info": {
    "name": "Task Manager API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Auth",
      "item": [
        {
          "name": "Login as Owner",
          "request": {
            "method": "POST",
            "header": [{"key": "Content-Type", "value": "application/json"}],
            "url": "http://localhost:3000/api/auth/login",
            "body": {
              "mode": "raw",
              "raw": "{\n  \"email\": \"owner@turbovets.com\",\n  \"password\": \"owner123\"\n}"
            }
          }
        }
      ]
    },
    {
      "name": "Tasks",
      "item": [
        {
          "name": "Get All Tasks",
          "request": {
            "method": "GET",
            "header": [{"key": "Authorization", "value": "Bearer {{token}}"}],
            "url": "http://localhost:3000/api/tasks"
          }
        },
        {
          "name": "Create Task",
          "request": {
            "method": "POST",
            "header": [
              {"key": "Authorization", "value": "Bearer {{token}}"},
              {"key": "Content-Type", "value": "application/json"}
            ],
            "url": "http://localhost:3000/api/tasks",
            "body": {
              "mode": "raw",
              "raw": "{\n  \"title\": \"New Task\",\n  \"description\": \"Description\",\n  \"category\": \"WORK\",\n  \"priority\": 3\n}"
            }
          }
        }
      ]
    }
  ]
}
```

## Performance Testing

### Load Test with Apache Bench

```bash
# Test login endpoint
ab -n 100 -c 10 -T "application/json" \
  -p login.json \
  http://localhost:3000/api/auth/login

# Where login.json contains:
# {"email": "owner@turbovets.com", "password": "owner123"}
```

### Load Test with Artillery

```yaml
config:
  target: "http://localhost:3000"
  phases:
    - duration: 60
      arrivalRate: 10
scenarios:
  - name: "Get Tasks"
    flow:
      - post:
          url: "/api/auth/login"
          json:
            email: "owner@turbovets.com"
            password: "owner123"
          capture:
            - json: "$.access_token"
              as: "token"
      - get:
          url: "/api/tasks"
          headers:
            Authorization: "Bearer {{ token }}"
```

## Tips

1. **Save the token:** After login, save the `access_token` for subsequent requests
2. **Token expiration:** Tokens expire after 24 hours (configurable in .env)
3. **CORS:** The API is configured to accept requests from `http://localhost:4200`
4. **Database:** SQLite database is stored in `api/database.sqlite`
5. **Logs:** Check console output for audit logs and errors

## Quick Test Script

Create a file `test-api.sh`:

```bash
#!/bin/bash

echo "Testing Task Manager API..."

# 1. Login
echo "\n1. Logging in..."
LOGIN_RESPONSE=$(curl -s -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "owner@turbovets.com", "password": "owner123"}')

TOKEN=$(echo $LOGIN_RESPONSE | jq -r '.access_token')
echo "Token: ${TOKEN:0:20}..."

# 2. Get Tasks
echo "\n2. Getting tasks..."
curl -s -X GET http://localhost:3000/api/tasks \
  -H "Authorization: Bearer $TOKEN" \
  | jq '.[] | {id, title, status}'

# 3. Create Task
echo "\n3. Creating task..."
NEW_TASK=$(curl -s -X POST http://localhost:3000/api/tasks \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "API Test Task",
    "description": "Created via API test",
    "category": "WORK",
    "priority": 3
  }')

TASK_ID=$(echo $NEW_TASK | jq -r '.id')
echo "Created task: $TASK_ID"

# 4. Update Task
echo "\n4. Updating task..."
curl -s -X PATCH http://localhost:3000/api/tasks/$TASK_ID \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status": "DONE"}' \
  | jq '{id, title, status}'

echo "\nAPI Tests Complete!"
```

Run with: `chmod +x test-api.sh && ./test-api.sh`

---

Happy testing! 🧪

