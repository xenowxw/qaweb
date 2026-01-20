#!/bin/bash

# Ngrok başlatma scripti
# Backend'i ngrok üzerinden açar

echo "🚀 Ngrok başlatılıyor..."
echo ""

# Önceki ngrok process'lerini durdur
pkill -f ngrok 2>/dev/null
sleep 1

# Backend portunu kontrol et
BACKEND_PORT=${PORT:-5001}

echo "📡 Backend port: $BACKEND_PORT"
echo ""

# Ngrok'u başlat
echo "🌐 Ngrok tunnel açılıyor..."
ngrok http $BACKEND_PORT --log=stdout

