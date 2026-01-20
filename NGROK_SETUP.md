# Ngrok Kurulumu ve Kullanımı

## ✅ Authtoken Ayarlanmış
Ngrok authtoken başarıyla ayarlandı: `35skrUfWuEWUHdzfUcl1IvxDPXS_2gTqhyC3r7tJBRnHZMAts`

## 🌍 Siteyi Dünyaya Açma

### Mevcut Durum
- ✅ **Backend zaten dünyaya açık!** Ngrok URL'i üzerinden herkes erişebilir
- ✅ Frontend localhost'ta çalışıyor ama API çağrıları ngrok üzerinden gidiyor

### Seçenek 1: Sadece Backend Ngrok (Önerilen) ✅
**Backend ngrok üzerinden açık, Frontend localhost'ta**
- Backend API: `https://YOUR-NGROK-URL.ngrok-free.dev/api`
- Frontend: `http://localhost:3000` (sadece siz erişebilirsiniz)
- **Avantaj:** Backend API'si dünyaya açık, frontend sadece sizde
- **Kullanım:** API testleri, mobil uygulamalar, webhook'lar için ideal

```bash
./start-ngrok.sh
# veya
ngrok http 5001
```

### Seçenek 2: Sadece Frontend Ngrok
**Frontend ngrok üzerinden açık, Backend localhost'ta**
- Frontend: `https://YOUR-NGROK-URL.ngrok-free.dev` (herkes erişebilir)
- Backend: `http://localhost:5001` (sadece sizde)
- **Not:** Bu durumda ngrok üzerinden erişen kullanıcılar backend'e erişemez!

```bash
./start-ngrok-frontend.sh
# veya
ngrok http 3000
```

### Seçenek 3: Her İkisi de (Ngrok Pro Gerekli)
**Hem Backend hem Frontend ngrok üzerinden**
- Backend: `https://backend-URL.ngrok-free.dev`
- Frontend: `https://frontend-URL.ngrok-free.dev`
- **Gereksinim:** Ngrok Pro plan (ücretli)

## 🚀 Ngrok'u Başlatma

### Backend için (Önerilen)
```bash
./start-ngrok.sh
# veya
ngrok http 5001
```

### Frontend için
```bash
./start-ngrok-frontend.sh
# veya
ngrok http 3000
```

## 📋 Ngrok URL'ini Frontend'e Ayarlama

Ngrok başladıktan sonra (birkaç saniye bekleyin), URL'i alıp frontend'e ayarlamak için:

```bash
./get-ngrok-url.sh
```

Bu script:
- Ngrok URL'ini otomatik olarak alır
- `frontend/.env.local` dosyasını oluşturur/günceller
- `NEXT_PUBLIC_API_URL` ve `NEXT_PUBLIC_SOCKET_URL` değişkenlerini ayarlar

## 🔍 Ngrok URL'ini Manuel Olarak Bulma

1. Ngrok web arayüzü: http://localhost:4040
2. API ile:
```bash
curl http://localhost:4040/api/tunnels | python3 -m json.tool
```

## ⚙️ Manuel Yapılandırma

Eğer script çalışmazsa, `frontend/.env.local` dosyasını manuel oluşturun:

```env
NEXT_PUBLIC_API_URL=https://YOUR-NGROK-URL.ngrok-free.app/api
NEXT_PUBLIC_SOCKET_URL=https://YOUR-NGROK-URL.ngrok-free.app
```

**ÖNEMLİ:** `YOUR-NGROK-URL` kısmını ngrok'un verdiği gerçek URL ile değiştirin.

## 🔄 Frontend'i Yeniden Başlatma

Ngrok URL'i değiştiğinde veya `.env.local` dosyası güncellendiğinde:

```bash
cd frontend
# Frontend'i durdurun (Ctrl+C) ve tekrar başlatın
npm run dev
```

## 🛑 Ngrok'u Durdurma

```bash
pkill -f ngrok
```

veya

```bash
# Ngrok web arayüzünden: http://localhost:4040
# "Stop" butonuna tıklayın
```

## 📝 Notlar

- ✅ **Backend zaten dünyaya açık!** Ngrok URL'i üzerinden herkes API'ye erişebilir
- Ngrok free plan'da her restart'ta URL değişir
- Ngrok free plan'da aynı anda sadece 1 tunnel açık olabilir
- URL değiştiğinde `frontend/.env.local` dosyasını güncelleyin
- Backend CORS ayarları ngrok domain'lerini otomatik kabul eder
- Socket.io da ngrok domain'lerini destekler

## 🌍 Dünyaya Açma Özeti

### Şu Anki Durum (Backend Ngrok)
- ✅ Backend API: Dünyaya açık (ngrok URL üzerinden)
- ✅ Socket.io: Dünyaya açık (ngrok URL üzerinden)
- ⚠️  Frontend: Sadece localhost (siz erişebilirsiniz)

### Frontend'i de Açmak İsterseniz
1. Backend ngrok'unu durdurun: `pkill -f ngrok`
2. Frontend ngrok'unu başlatın: `./start-ngrok-frontend.sh`
3. Frontend ngrok URL'ini paylaşın (herkes erişebilir)

**ÖNEMLİ:** Frontend ngrok açtığınızda, backend localhost'ta kalır. Bu durumda ngrok üzerinden erişen kullanıcılar backend'e erişemez! Bu yüzden **sadece backend ngrok** önerilir.

## 🐛 Sorun Giderme

### Ngrok başlamıyor
```bash
# Authtoken'ı kontrol edin
ngrok config check

# Ngrok'u yeniden başlatın
pkill -f ngrok
ngrok http 5001
```

### Frontend ngrok URL'ine bağlanamıyor
1. Backend'in çalıştığından emin olun: `http://localhost:5001`
2. Ngrok'un çalıştığından emin olun: `http://localhost:4040`
3. `frontend/.env.local` dosyasını kontrol edin
4. Frontend'i yeniden başlatın

### CORS hatası
Backend CORS ayarları ngrok domain'lerini otomatik kabul eder. Eğer hala CORS hatası alıyorsanız:
1. Backend'i yeniden başlatın
2. Ngrok URL'inin doğru olduğundan emin olun
