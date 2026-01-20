# Backend Başlatma Kılavuzu

## Sorun: "Failed running 'server.js'. Waiting for file changes..."

Bu hata genellikle port 5000'in zaten kullanımda olmasından kaynaklanır.

## Çözüm Yöntemleri

### Yöntem 1: Otomatik Start Script (Önerilen)

```bash
cd backend
bash start-server.sh
```

Bu script:
- Port 5000'i temizler
- Tüm node process'lerini durdurur
- MongoDB'yi kontrol eder
- Backend'i başlatır

### Yöntem 2: Manuel Temizleme

```bash
# Port 5000'i temizle
lsof -ti:5000 | xargs kill -9

# Tüm node process'lerini durdur
pkill -9 -f "node.*server.js"
pkill -9 -f "node.*watch"

# Backend'i başlat
cd backend
npm run dev
```

### Yöntem 3: Check Script ile Kontrol

```bash
cd backend
node check-server.js
```

Bu script sunucu durumunu kontrol eder:
- ✅ MongoDB bağlantısı
- ✅ X100 kullanıcı kontrolü
- ✅ Port durumu

## Backend Başarıyla Başladığında

Şu logları görmelisiniz:
```
✅ MongoDB connected
✅ X100 developer user created successfully!
   Username: X100
   Password: 2515241Arda
   Role: developer
Server running on port 5000
```

## Log Kontrol

```bash
tail -f /tmp/backend.log
```

## Admin Panel Erişim

1. Frontend'de login yap: `X100` / `2515241Arda`
2. Ana sayfada "Admin Panel" butonuna tıkla
3. Veya direkt `/admin` sayfasına git

