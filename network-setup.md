# 🌐 Network Access Setup Guide

## Yerel Ağda Erişim (LAN)

### 1. Servisleri Başlat
```bash
./start-network.sh
```

### 2. IP Adresini Bul
```bash
ifconfig | grep "inet " | grep -v 127.0.0.1
# veya
ipconfig getifaddr en0
```

### 3. Erişim
- **Yerel:** http://localhost:3000
- **Ağ:** http://YOUR_IP:3000 (örnek: http://192.168.1.100:3000)

## İnternet Üzerinden Erişim

### Seçenek 1: Port Forwarding (Modem/Router)

1. Modem/router admin paneline giriş yapın
2. Port Forwarding / Virtual Server bölümüne gidin
3. Şu portları açın:
   - **5001** → Backend (TCP)
   - **3000** → Frontend (TCP)
4. Bilgisayarınızın yerel IP'sini hedef olarak ayarlayın
5. İnternet IP'nizi öğrenin: https://whatismyipaddress.com
6. Erişim: http://YOUR_PUBLIC_IP:3000

### Seçenek 2: ngrok (Kolay, Geçici)

```bash
# ngrok kurulumu
brew install ngrok
# veya
npm install -g ngrok

# Backend için
ngrok http 5001

# Frontend için (yeni terminal)
ngrok http 3000
```

ngrok size verilen URL'leri kullanın (örnek: https://abc123.ngrok.io)

### Seçenek 3: Cloudflare Tunnel (Ücretsiz, Kalıcı)

```bash
# Cloudflare Tunnel kurulumu
# Detaylar: https://developers.cloudflare.com/cloudflare-one/connections/connect-apps/
```

## Önemli Notlar

⚠️ **Güvenlik:**
- Production'da mutlaka HTTPS kullanın
- Firewall kurallarını kontrol edin
- Şifreleri güçlü tutun

📝 **Environment Variables:**
- Backend `.env` dosyasında `HOST=0.0.0.0` ekleyin
- Frontend `.env.local` dosyasında `NEXT_PUBLIC_API_URL` güncelleyin

🔧 **Sorun Giderme:**
- Portlar açık mı kontrol edin: `lsof -i :5001` ve `lsof -i :3000`
- Firewall ayarlarını kontrol edin
- Modem/router loglarını kontrol edin
