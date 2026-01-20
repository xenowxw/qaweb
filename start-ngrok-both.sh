#!/bin/bash

# Hem backend hem frontend'i ngrok ile açma scripti
# NOT: Bu script ngrok Pro gerektirir (aynı anda 2 tunnel)
# Free plan için: Önce backend, sonra frontend (tek tek)

echo "🌐 Backend ve Frontend'i ngrok ile açma"
echo ""
echo "⚠️  NOT: Ngrok free plan'da aynı anda sadece 1 tunnel açık olabilir!"
echo ""
echo "Seçenekler:"
echo "1. Sadece Backend (Önerilen - Frontend localhost'ta çalışır, API ngrok üzerinden)"
echo "2. Sadece Frontend (Backend localhost'ta kalır, Frontend ngrok üzerinden)"
echo "3. Her ikisi de (Ngrok Pro gerekli)"
echo ""
read -p "Seçiminiz (1/2/3): " choice

case $choice in
    1)
        echo ""
        echo "🚀 Backend ngrok başlatılıyor..."
        pkill -f ngrok 2>/dev/null
        sleep 1
        ngrok http 5001 --log=stdout
        ;;
    2)
        echo ""
        echo "🚀 Frontend ngrok başlatılıyor..."
        pkill -f ngrok 2>/dev/null
        sleep 1
        ngrok http 3000 --log=stdout
        ;;
    3)
        echo ""
        echo "⚠️  Ngrok Pro gerekiyor! Bu özellik free plan'da çalışmaz."
        echo "💡 Alternatif: Backend ngrok + Frontend localhost (önerilen)"
        ;;
    *)
        echo "❌ Geçersiz seçim"
        exit 1
        ;;
esac

