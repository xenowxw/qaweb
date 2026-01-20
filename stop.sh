#!/bin/bash

# Tüm process'leri durdur

echo "🛑 QA Website durduruluyor..."

pkill -f "next dev" 2>/dev/null
pkill -f "ngrok" 2>/dev/null

echo "✅ Tüm process'ler durduruldu"
