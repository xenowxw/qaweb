#!/bin/bash

# Basit ngrok başlatma - Frontend'i aç, backend'i de otomatik ayarla

echo "🚀 Ngrok başlatılıyor (Frontend: Port 3000)..."
echo ""

# Önceki ngrok'u durdur
pkill -f "ngrok http" 2>/dev/null
sleep 1

# Backend ngrok'unu arka planda başlat
echo "📡 Backend ngrok başlatılıyor (Port 5001)..."
nohup ngrok http 5001 > /tmp/ngrok-backend.log 2>&1 &
BACKEND_PID=$!
sleep 5

# Backend ngrok URL'ini al
BACKEND_URL=$(curl -s http://localhost:4040/api/tunnels 2>/dev/null | python3 -c "
import sys, json
try:
    data = json.load(sys.stdin)
    tunnels = data.get('tunnels', [])
    for t in tunnels:
        if '5001' in t.get('config', {}).get('addr', ''):
            print(t['public_url'])
            break
except:
    pass
" 2>/dev/null)

if [ -z "$BACKEND_URL" ]; then
    echo "❌ Backend ngrok URL alınamadı, tekrar deniyor..."
    sleep 3
    BACKEND_URL=$(curl -s http://localhost:4040/api/tunnels 2>/dev/null | python3 -c "
import sys, json
try:
    data = json.load(sys.stdin)
    tunnels = data.get('tunnels', [])
    for t in tunnels:
        if '5001' in t.get('config', {}).get('addr', ''):
            print(t['public_url'])
            break
except:
    pass
" 2>/dev/null)
fi

if [ -n "$BACKEND_URL" ]; then
    echo "✅ Backend ngrok: $BACKEND_URL"
    
    # Frontend .env.local'i güncelle
    cat > frontend/.env.local << EOF
NEXT_PUBLIC_API_URL=${BACKEND_URL}/api
NEXT_PUBLIC_SOCKET_URL=${BACKEND_URL}
EOF
    echo "✅ Frontend .env.local güncellendi"
    echo ""
    echo "⚠️  Frontend'i yeniden başlatın: cd frontend && npm run dev"
    echo ""
else
    echo "⚠️  Backend ngrok URL alınamadı, manuel kontrol edin"
fi

# Frontend ngrok'unu başlat (yeni terminal/port)
echo ""
echo "🌐 Frontend ngrok başlatılıyor (Port 3000)..."
echo "   Frontend ngrok URL'i birkaç saniye içinde hazır olacak"
echo ""
echo "💡 Frontend ngrok'u başlatmak için yeni bir terminal'de:"
echo "   ngrok http 3000"
echo ""
echo "   VEYA bu scripti durdurup (Ctrl+C) sadece frontend ngrok başlatın:"
echo "   ngrok http 3000"
echo ""

# Frontend ngrok'u da başlat (ikinci ngrok instance için farklı port kullan)
# Not: Ngrok free plan'da aynı anda sadece 1 tunnel, bu yüzden kullanıcıya seçenek sunuyoruz
echo "📋 Seçenekler:"
echo "   1. Sadece Backend ngrok (Frontend localhost:3000'de çalışır)"
echo "   2. Sadece Frontend ngrok (Backend localhost:5001'de kalır)"
echo ""
echo "Şu an Backend ngrok çalışıyor. Frontend ngrok için:"
echo "   - Bu scripti durdurun (Ctrl+C)"
echo "   - ngrok http 3000 komutunu çalıştırın"
echo ""

# Backend ngrok'u foreground'da tut
wait $BACKEND_PID

