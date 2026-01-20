#!/bin/bash

# Sadece frontend'i ngrok ile aç - EN BASIT YÖNTEM

echo "🌐 Frontend ngrok başlatılıyor..."
echo ""

# Önceki ngrok'u durdur
pkill -f "ngrok http" 2>/dev/null
sleep 1

# Frontend portunu kontrol et
if ! lsof -Pi :3000 -sTCP:LISTEN -t >/dev/null 2>&1 ; then
    echo "⚠️  Frontend çalışmıyor! Önce frontend'i başlatın:"
    echo "   cd frontend && npm run dev"
    echo ""
    exit 1
fi

echo "✅ Frontend port 3000'de çalışıyor"
echo ""

# Backend ngrok'unu arka planda başlat (API için)
echo "📡 Backend ngrok başlatılıyor (API için)..."
nohup ngrok http 5001 > /tmp/ngrok-backend.log 2>&1 &
sleep 5

# Backend ngrok URL'ini al
BACKEND_URL=$(curl -s http://localhost:4040/api/tunnels 2>/dev/null | python3 -c "
import sys, json
try:
    data = json.load(sys.stdin)
    tunnels = data.get('tunnels', [])
    for t in tunnels:
        addr = t.get('config', {}).get('addr', '')
        if '5001' in addr or 'localhost:5001' in addr:
            print(t['public_url'])
            break
except:
    pass
" 2>/dev/null)

if [ -n "$BACKEND_URL" ]; then
    echo "✅ Backend ngrok: $BACKEND_URL"
    
    # Frontend .env.local'i güncelle
    cat > frontend/.env.local << EOF
NEXT_PUBLIC_API_URL=${BACKEND_URL}/api
NEXT_PUBLIC_SOCKET_URL=${BACKEND_URL}
EOF
    echo "✅ Frontend API URL'i güncellendi: ${BACKEND_URL}/api"
    echo ""
    echo "⚠️  Frontend'i yeniden başlatın: cd frontend && npm run dev"
    echo ""
else
    echo "⚠️  Backend ngrok URL alınamadı"
fi

# Frontend ngrok'unu başlat
echo "🚀 Frontend ngrok başlatılıyor..."
echo ""
echo "💡 Frontend ngrok URL'i birkaç saniye içinde hazır olacak"
echo "   Ngrok web arayüzü: http://localhost:4040"
echo ""

ngrok http 3000

