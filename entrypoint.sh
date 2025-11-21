#!/bin/sh

# Wait for the database to be ready (optional but recommended)
# For simplicity, we just run push. In production, use migrate deploy.

echo "Pushing database schema..."
npx prisma db push

echo "Starting application..."
node server.js
