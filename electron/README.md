# QA Website Desktop App

Bu Electron masaüstü uygulaması, QA Website'i yerel olarak çalıştırır.

## Özellikler

- ✅ Yerel çalışır (internet bağlantısı gerektirmez)
- ✅ Backend ve frontend sunucularını otomatik başlatır
- ✅ Masaüstü uygulaması olarak çalışır
- ✅ Otomatik giriş özelliği kaldırıldı (normal login sayfası kullanılır)

## Kurulum

### 1. Electron Bağımlılıklarını Yükle

```bash
cd electron
npm install
```

Veya root dizinden:

```bash
npm run install:all
```

## Kullanım

### Terminal Komutu ile Başlatma

```bash
npm run app
```

veya

```bash
bash launch-app.sh
```

veya direkt olarak:

```bash
cd electron && npm start
```

## Nasıl Çalışır?

1. **Backend Sunucusu**: Port 5001'de backend sunucusunu başlatır (eğer çalışmıyorsa)
2. **Frontend Sunucusu**: Port 3000'de frontend sunucusunu başlatır (eğer çalışmıyorsa)
3. **Electron Pencere**: localhost:3000'i açan bir Electron penceresi açar
4. **Giriş**: Normal login sayfası gösterilir, manuel giriş yapmanız gerekir

## Notlar

- MongoDB'nin çalışıyor olması gerekiyor
- Backend ve frontend sunucuları zaten çalışıyorsa, Electron bunları tekrar başlatmaz
- Uygulama kapatıldığında, Electron tarafından başlatılan sunucular da kapatılır

## Sorun Giderme

### Port Zaten Kullanılıyor

Eğer port 5001 veya 3000 kullanılıyorsa, Electron mevcut sunucuları kullanır.

### MongoDB Bağlantı Hatası

MongoDB'nin çalıştığından emin olun. Backend MongoDB'ye bağlanamazsa hata verecektir.

### Electron Yüklü Değil

```bash
cd electron
npm install
```

komutunu çalıştırın.