# Basit Ngrok Kullanımı

## 🚀 En Basit Yöntem

### Sadece Frontend'i Açmak İçin:

```bash
./start-frontend-ngrok.sh
```

Bu script:
1. ✅ Backend ngrok'unu otomatik başlatır (API için)
2. ✅ Frontend .env.local'i otomatik günceller
3. ✅ Frontend ngrok'unu başlatır

**Yapmanız gerekenler:**
1. Scripti çalıştırın: `./start-frontend-ngrok.sh`
2. Frontend'i yeniden başlatın: `cd frontend && npm run dev`
3. Ngrok'un verdiği frontend URL'ini kullanın

## 📋 Manuel Yöntem (Daha Basit)

Eğer sadece frontend'i açmak istiyorsanız:

```bash
# 1. Backend ngrok'u başlat (arka planda)
ngrok http 5001 &

# 2. Backend URL'ini al ve frontend'e ayarla
# (Script otomatik yapıyor, manuel yapmak isterseniz:)
# frontend/.env.local dosyasını düzenleyin:
# NEXT_PUBLIC_API_URL=https://YOUR-BACKEND-NGROK-URL.ngrok-free.dev/api

# 3. Frontend'i yeniden başlat
cd frontend && npm run dev

# 4. Frontend ngrok'u başlat
ngrok http 3000
```

## ⚠️ Önemli Not

Ngrok free plan'da **aynı anda sadece 1 tunnel** açık olabilir.

**Seçenekler:**
1. **Sadece Backend ngrok** (Önerilen)
   - Frontend localhost:3000'de çalışır
   - API çağrıları ngrok üzerinden gider
   - Sadece siz frontend'e erişebilirsiniz

2. **Sadece Frontend ngrok**
   - Frontend ngrok üzerinden erişilebilir
   - Ama backend localhost'ta kalır (dışarıdan erişilemez)
   - Bu durumda API çağrıları çalışmaz!

3. **Her ikisi de** (Ngrok Pro gerekli)
   - Hem frontend hem backend ngrok üzerinden
   - Ücretli plan gerektirir

## 🎯 Önerilen Kullanım

```bash
# 1. Backend ngrok'u başlat
ngrok http 5001

# 2. Frontend'i localhost'ta çalıştır
cd frontend && npm run dev

# 3. Tarayıcıda aç: http://localhost:3000
```

Bu şekilde:
- ✅ Frontend localhost'ta çalışır (sadece sizde)
- ✅ API çağrıları ngrok üzerinden gider (dünyaya açık)
- ✅ Her şey çalışır!

