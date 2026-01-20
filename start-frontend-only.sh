#!/bin/bash

# Sadece frontend'i ngrok ile aç
# NOT: Backend ngrok çalışmayacak, API çağrıları localhost:5001'e gidecek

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

# Frontend .env.local'i localhost backend'e ayarla
cat > frontend/.env.local << 'EOF'
NEXT_PUBLIC_API_URL=http://localhost:5001/api
NEXT_PUBLIC_SOCKET_URL=http://localhost:5001
EOF
echo "✅ Frontend API URL'i localhost:5001 olarak ayarlandı"
echo ""
echo "⚠️  Frontend'i yeniden başlatın: cd frontend && npm run dev"
echo ""

# Frontend ngrok'unu başlat
echo "🚀 Frontend ngrok başlatılıyor..."
echo ""
echo "💡 Frontend ngrok URL'i birkaç saniye içinde hazır olacak"
echo "   Ngrok web arayüzü: http://localhost:4040"
echo ""

ngrok http 3000

