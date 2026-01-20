#!/bin/bash

# Kill any existing processes on port 5000
echo "🔍 Cleaning up port 5000..."
lsof -ti:5000 | xargs kill -9 2>/dev/null
sleep 1

# Kill any existing node processes
echo "🔍 Cleaning up node processes..."
pkill -9 -f "node.*server.js" 2>/dev/null
pkill -9 -f "node.*watch" 2>/dev/null
sleep 2

# Check MongoDB
echo "🔍 Checking MongoDB..."
nc -z localhost 27017 2>/dev/null
if [ $? -ne 0 ]; then
    echo "⚠️  MongoDB is not running. Starting it..."
    brew services start mongodb/brew/mongodb-community@8.0 2>/dev/null || echo "Please start MongoDB manually"
    sleep 3
fi

# Start the server
echo "🚀 Starting backend server..."
cd "$(dirname "$0")"
npm run dev > /tmp/backend.log 2>&1 &
BACKEND_PID=$!

sleep 3

# Check if server started successfully
if lsof -ti:5000 > /dev/null 2>&1; then
    echo "✅ Backend server started successfully on port 5000"
    echo "📋 Logs: tail -f /tmp/backend.log"
    echo "🛑 Stop: kill $BACKEND_PID"
else
    echo "❌ Backend server failed to start"
    echo "📋 Check logs: tail -50 /tmp/backend.log"
    tail -20 /tmp/backend.log
    exit 1
fi

