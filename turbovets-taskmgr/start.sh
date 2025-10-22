#!/bin/bash

# Secure Task Management System - Quick Start Script

echo "🚀 Starting Secure Task Management System..."
echo ""

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
    echo ""
fi

echo "✅ Dependencies ready!"
echo ""
echo "Starting services..."
echo "  - Backend (API): http://localhost:3000/api"
echo "  - Frontend (Web): http://localhost:4200"
echo ""
echo "Demo Credentials:"
echo "  Owner:  owner@turbovets.com   / owner123"
echo "  Admin:  admin@turbovets.com   / admin123"
echo "  Viewer: viewer@turbovets.com  / viewer123"
echo ""
echo "Press Ctrl+C to stop both services"
echo ""

# Start both services in parallel
npx concurrently \
  -n "API,WEB" \
  -c "bgBlue.bold,bgMagenta.bold" \
  "npx nx serve api" \
  "npx nx serve web"

