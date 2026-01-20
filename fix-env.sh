#!/bin/bash

# Frontend environment variable'larını düzelt ve yeniden başlat

echo "🔧 Frontend environment variable'ları düzeltiliyor..."

# .env.local'i kontrol et ve düzelt
if [ ! -f "frontend/.env.local" ]; then
    echo "📝 .env.local dosyası oluşturuluyor..."
    cat > frontend/.env.local << 'EOF'
NEXT_PUBLIC_API_URL=http://localhost:5001/api
NEXT_PUBLIC_SOCKET_URL=http://localhost:5001
EOF
else
    echo "✅ .env.local dosyası mevcut"
    cat frontend/.env.local
fi

echo ""
echo "⚠️  Frontend'i yeniden başlatmanız gerekiyor!"
echo ""
echo "Yapmanız gerekenler:"
echo "  1. Frontend'i durdurun (Ctrl+C)"
echo "  2. Frontend'i tekrar başlatın: cd frontend && npm run dev"
echo ""
echo "Veya tüm uygulamayı yeniden başlatın:"
echo "  1. npm run dev'i durdurun (Ctrl+C)"
echo "  2. npm run dev'i tekrar başlatın"
echo ""

