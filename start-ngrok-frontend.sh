#!/bin/bash

# Frontend'i ngrok ile dünyaya açma scripti
# NOT: Ngrok free plan'da aynı anda sadece 1 tunnel açık olabilir
# Bu script backend ngrok'unu durdurup frontend ngrok'unu başlatır

echo "🌐 Frontend'i ngrok ile açıyorum..."
echo ""

# Backend ngrok'unu durdur
echo "⏸️  Backend ngrok durduruluyor..."
pkill -f "ngrok http 5001" 2>/dev/null
sleep 2

# Frontend portunu kontrol et
FRONTEND_PORT=3000

echo "📡 Frontend port: $FRONTEND_PORT"
echo ""

# Frontend'in çalıştığından emin ol
if ! lsof -Pi :$FRONTEND_PORT -sTCP:LISTEN -t >/dev/null 2>&1 ; then
    echo "⚠️  Frontend çalışmıyor! Önce frontend'i başlatın:"
    echo "   cd frontend && npm run dev"
    echo ""
    echo "Frontend başladıktan sonra bu scripti tekrar çalıştırın."
    exit 1
fi

# Ngrok'u başlat
echo "🚀 Frontend ngrok tunnel açılıyor..."
ngrok http $FRONTEND_PORT --log=stdout

