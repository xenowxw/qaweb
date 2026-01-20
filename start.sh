#!/bin/bash

echo "🚀 Starting QA Website..."

# Kill existing processes
pkill -f "next dev" 2>/dev/null
pkill -f "ngrok" 2>/dev/null
sleep 2

# Start Next.js
cd frontend
npm run dev > /tmp/frontend.log 2>&1 &
FRONTEND_PID=$!
echo "✅ Frontend started (PID: $FRONTEND_PID)"

# Wait for frontend to be ready
sleep 5

# Initialize developer account
curl -X POST http://localhost:3000/api/auth/init > /dev/null 2>&1
echo "✅ Developer account initialized"

# Start ngrok
if [ -n "$NGROK_AUTHTOKEN" ]; then
  ngrok config add-authtoken "$NGROK_AUTHTOKEN" 2>/dev/null
fi

ngrok http 3000 > /tmp/ngrok.log 2>&1 &
NGROK_PID=$!
echo "✅ Ngrok started (PID: $NGROK_PID)"

sleep 3

# Get ngrok URL
NGROK_URL=$(curl -s http://localhost:4040/api/tunnels | grep -o '"public_url":"[^"]*' | head -1 | cut -d'"' -f4)

if [ -n "$NGROK_URL" ]; then
  echo ""
  echo "🌐 Ngrok URL: $NGROK_URL"
  echo ""
  echo "📋 Frontend logs: tail -f /tmp/frontend.log"
  echo "📋 Ngrok logs: tail -f /tmp/ngrok.log"
  echo ""
  echo "Press Ctrl+C to stop"
else
  echo "⚠️  Could not get ngrok URL. Check ngrok logs."
fi

# Wait for interrupt
trap "kill $FRONTEND_PID $NGROK_PID 2>/dev/null; exit" INT TERM
wait
