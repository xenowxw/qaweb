# Siteye Erişim Bilgileri

## 🌐 Frontend (Ana Site)

**Yerel Erişim:**
```
http://localhost:3000
```

Frontend'i tarayıcıda açmak için yukarıdaki URL'i kullanın.

## 🔗 Backend API

**Yerel Erişim:**
```
http://localhost:5001/api
```

**Dünyaya Açık (Ngrok):**
```
https://unconscientious-mucilaginous-sharla.ngrok-free.dev/api
```

## 📝 Önemli Notlar

1. **Frontend'e erişmek için:** `http://localhost:3000` kullanın
2. **Ngrok URL'i sadece backend API içindir**, frontend için değil
3. Frontend localhost'ta çalışır, API çağrıları otomatik olarak ngrok üzerinden gider
4. Ngrok URL'ine direkt gitmek backend API'yi gösterir (bu normaldir)

## 🚀 Başlatma

1. Backend'i başlatın:
```bash
cd backend
npm run dev
```

2. Frontend'i başlatın:
```bash
cd frontend
npm run dev
```

3. Tarayıcıda açın:
```
http://localhost:3000
```

## 🔐 Varsayılan Giriş Bilgileri

- **Username:** X100
- **Password:** X100Developer2024!
- **Role:** developer

## 🐛 Sorun Giderme

### Frontend açılmıyor
- Frontend'in çalıştığından emin olun: `lsof -i :3000`
- Port 3000 başka bir uygulama tarafından kullanılıyor olabilir

### Login çalışmıyor
- Backend'in çalıştığından emin olun: `lsof -i :5001`
- Frontend'i yeniden başlatın (environment variable'lar için)
- Browser console'da hata var mı kontrol edin

### API bağlantı hatası
- Ngrok'un çalıştığından emin olun: `curl http://localhost:4040/api/tunnels`
- `frontend/.env.local` dosyasını kontrol edin

