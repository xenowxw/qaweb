#!/bin/bash

echo "🧪 Route'ları test ediyorum..."
echo ""

# Frontend'in çalıştığını kontrol et
if ! curl -s http://localhost:3000 > /dev/null 2>&1; then
    echo "❌ Frontend çalışmıyor! Önce 'npm run dev' çalıştırın"
    exit 1
fi

echo "✅ Frontend çalışıyor"
echo ""

# Test route'ları
echo "📋 Route testleri:"
echo ""

# Questions
echo "1. Questions:"
curl -s http://localhost:3000/api/questions 2>&1 | head -3
echo ""

# Auth (no token - should fail gracefully)
echo "2. Auth me (no token):"
curl -s http://localhost:3000/api/auth/me 2>&1 | head -3
echo ""

# Test endpoint
echo "3. Test endpoint:"
curl -s http://localhost:3000/api/test 2>&1 | head -3
echo ""

echo "✅ Test tamamlandı"
