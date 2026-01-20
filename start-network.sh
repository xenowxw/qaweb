#!/bin/bash

echo "🌐 Starting QA Website for Network Access..."
echo ""

# Get local IP
LOCAL_IP=$(ifconfig | grep "inet " | grep -v 127.0.0.1 | head -1 | awk '{print $2}' || ipconfig getifaddr en0 2>/dev/null || echo "unknown")

if [ "$LOCAL_IP" != "unknown" ]; then
  echo "📍 Your local IP: $LOCAL_IP"
  echo "   Backend will be at: http://$LOCAL_IP:5001"
  echo "   Frontend will be at: http://$LOCAL_IP:3000"
  echo ""
fi

echo "⚠️  Make sure to:"
echo "   1. Configure port forwarding on your router:"
echo "      - Port 5001 (Backend)"
echo "      - Port 3000 (Frontend)"
echo "   2. Or use a tunnel service like ngrok"
echo ""

# Kill existing processes
echo "🛑 Stopping existing servers..."
lsof -ti:5001 | xargs kill -9 2>/dev/null
lsof -ti:3000 | xargs kill -9 2>/dev/null
sleep 2

# Start backend
echo "🚀 Starting backend on 0.0.0.0:5001..."
cd backend
HOST=0.0.0.0 PORT=5001 npm run dev > /tmp/backend-network.log 2>&1 &
BACKEND_PID=$!
cd ..

# Wait for backend
sleep 3

# Start frontend
echo "🚀 Starting frontend on 0.0.0.0:3000..."
cd frontend
HOSTNAME=0.0.0.0 PORT=3000 npm run dev > /tmp/frontend-network.log 2>&1 &
FRONTEND_PID=$!
cd ..

echo ""
echo "✅ Servers started!"
echo "   Backend PID: $BACKEND_PID"
echo "   Frontend PID: $FRONTEND_PID"
echo ""
echo "📋 Access URLs:"
echo "   Local: http://localhost:3000"
if [ "$LOCAL_IP" != "unknown" ]; then
  echo "   Network: http://$LOCAL_IP:3000"
fi
echo ""
echo "📝 Logs:"
echo "   Backend: tail -f /tmp/backend-network.log"
echo "   Frontend: tail -f /tmp/frontend-network.log"
echo ""
echo "🛑 To stop: kill $BACKEND_PID $FRONTEND_PID"
