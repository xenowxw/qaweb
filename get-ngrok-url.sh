#!/bin/bash

# Ngrok URL'ini al ve frontend .env.local dosyasına yaz

echo "🔍 Ngrok URL'i alınıyor..."

# Ngrok API'den URL'i al
NGROK_URL=$(curl -s http://localhost:4040/api/tunnels 2>/dev/null | python3 -c "
import sys, json
try:
    data = json.load(sys.stdin)
    tunnels = data.get('tunnels', [])
    if tunnels:
        url = tunnels[0].get('public_url', '')
        print(url)
except:
    pass
" 2>/dev/null)

if [ -z "$NGROK_URL" ]; then
    echo "❌ Ngrok çalışmıyor veya URL alınamadı"
    echo "💡 Ngrok'u başlatmak için: ./start-ngrok.sh"
    exit 1
fi

echo "✅ Ngrok URL: $NGROK_URL"
echo ""

# Frontend .env.local dosyasını oluştur veya güncelle
ENV_FILE="frontend/.env.local"

# Mevcut dosyayı oku
if [ -f "$ENV_FILE" ]; then
    # NEXT_PUBLIC_API_URL satırını güncelle
    if grep -q "NEXT_PUBLIC_API_URL" "$ENV_FILE"; then
        sed -i.bak "s|NEXT_PUBLIC_API_URL=.*|NEXT_PUBLIC_API_URL=${NGROK_URL}/api|" "$ENV_FILE"
        echo "📝 $ENV_FILE güncellendi"
    else
        echo "NEXT_PUBLIC_API_URL=${NGROK_URL}/api" >> "$ENV_FILE"
        echo "📝 $ENV_FILE'e eklendi"
    fi
    
    # NEXT_PUBLIC_SOCKET_URL satırını güncelle
    if grep -q "NEXT_PUBLIC_SOCKET_URL" "$ENV_FILE"; then
        sed -i.bak "s|NEXT_PUBLIC_SOCKET_URL=.*|NEXT_PUBLIC_SOCKET_URL=${NGROK_URL}|" "$ENV_FILE"
    else
        echo "NEXT_PUBLIC_SOCKET_URL=${NGROK_URL}" >> "$ENV_FILE"
    fi
else
    # Yeni dosya oluştur
    cat > "$ENV_FILE" << EOF
NEXT_PUBLIC_API_URL=${NGROK_URL}/api
NEXT_PUBLIC_SOCKET_URL=${NGROK_URL}
EOF
    echo "📝 $ENV_FILE oluşturuldu"
fi

echo ""
echo "✅ Frontend yapılandırması tamamlandı!"
echo "🔄 Frontend'i yeniden başlatmanız gerekebilir"

