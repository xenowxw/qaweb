#!/bin/bash

# QA Website Desktop App Launcher
# Bu script Electron masaüstü uygulamasını başlatır

cd "$(dirname "$0")"

echo "🚀 QA Website Desktop App başlatılıyor..."
echo ""

# Electron dizinine git
cd electron

# Electron bağımlılıklarını kontrol et
if [ ! -d "node_modules" ]; then
    echo "📦 Electron bağımlılıkları yükleniyor..."
    npm install
    echo ""
fi

# Electron uygulamasını başlat
echo "✨ Uygulama açılıyor..."
npm start