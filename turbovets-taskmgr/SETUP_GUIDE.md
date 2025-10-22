# 🚀 Quick Setup Guide

Follow these steps to get the Secure Task Management System up and running:

## 1. Install Dependencies

```bash
npm install
```

## 2. Start the Backend

Open a terminal and run:

```bash
npx nx serve api
```

The API will start at `http://localhost:3000/api`

**Note:** The database will be created automatically on first run, and sample data will be seeded.

## 3. Start the Frontend

Open a **second terminal** and run:

```bash
npx nx serve web
```

The web app will start at `http://localhost:4200`

## 4. Login

Navigate to `http://localhost:4200` and login with one of these demo accounts:

| Role | Email | Password |
|------|-------|----------|
| **Owner** | owner@turbovets.com | owner123 |
| **Admin** | admin@turbovets.com | admin123 |
| **Viewer** | viewer@turbovets.com | viewer123 |

## 5. Explore Features

### As Owner (Full Access)
- ✅ Create, edit, delete any task
- ✅ View tasks from all organizations
- ✅ Access audit logs
- ✅ Drag-and-drop tasks between columns

### As Admin (Organization Access)
- ✅ Create, edit, delete tasks in their org
- ✅ View tasks from their organization
- ✅ Access audit logs
- ⛔ Limited to their organization hierarchy

### As Viewer (Personal Access)
- ✅ Create and edit their own tasks
- ✅ View only their own tasks
- ⛔ Cannot view audit logs
- ⛔ Cannot delete tasks

## Troubleshooting

### Port Already in Use

If port 3000 or 4200 is already in use:

**Backend:**
```bash
PORT=3001 npx nx serve api
```

**Frontend:**
Update `web/src/app/services/api.service.ts`:
```typescript
private baseUrl = 'http://localhost:3001/api';  // Change port
```

### Database Issues

If you need to reset the database:

1. Stop the backend server
2. Delete `api/database.sqlite`
3. Restart the backend server - it will recreate and reseed the database

### Build Errors

If you encounter build errors, try:

```bash
# Clean the cache
npx nx reset

# Reinstall dependencies
rm -rf node_modules
npm install

# Rebuild
npx nx build api
npx nx build web
```

## Testing

Run tests:

```bash
# Backend tests
npx nx test api

# Frontend tests
npx nx test web

# All tests
npx nx run-many --target=test --all
```

## Production Build

Build for production:

```bash
# Build backend
npx nx build api --configuration=production

# Build frontend
npx nx build web --configuration=production

# Output will be in dist/ folder
```

## Next Steps

1. Review the comprehensive [README.md](./README.md) for architecture details
2. Explore the API documentation in the README
3. Check out the codebase structure
4. Run the test suites
5. Try different user roles to see RBAC in action

## Support

For issues or questions:
1. Check the [README.md](./README.md) for detailed documentation
2. Review the code comments
3. Check console logs for errors

---

Happy coding! 🎉

