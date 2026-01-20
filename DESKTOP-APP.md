# Masaüstü Uygulama Kullanım Kılavuzu

Bu kılavuz, QA Website'i masaüstü uygulaması olarak nasıl çalıştıracağınızı açıklar.

## 🚀 Hızlı Başlangıç

### 1. Bağımlılıkları Yükle

```bash
npm run install:all
```

Bu komut:
- Root dizin bağımlılıklarını yükler
- Frontend bağımlılıklarını yükler  
- Electron bağımlılıklarını yükler

### 2. MongoDB'yi Başlat

MongoDB'nin çalışıyor olduğundan emin olun:

```bash
# macOS'ta MongoDB başlatma (Homebrew ile yüklenmişse)
brew services start mongodb-community

# veya direkt olarak
mongod
```

### 3. Masaüstü Uygulamasını Başlat

```bash
npm run app
```

veya

```bash
bash launch-app.sh
```

## ✨ Özellikler

- ✅ **Yerel Çalışma**: İnternet bağlantısı gerektirmez
- ✅ **Otomatik Sunucu Başlatma**: Backend ve frontend sunucularını otomatik başlatır
- ✅ **Manuel Giriş**: Normal login sayfası ile giriş yaparsınız
- ✅ **Masaüstü Uygulaması**: Ayrı bir pencerede çalışır
- ✅ **X100 Token Temizleme**: Eğer localStorage'da X100 kullanıcısına ait eski token varsa otomatik temizlenir

## 🔐 Giriş

Uygulama açıldığında normal login sayfası gösterilir. Manuel olarak giriş yapmanız gerekir.

## 📋 Nasıl Çalışır?

1. **Backend Sunucusu** (Port 5001)
   - Eğer çalışmıyorsa, Electron tarafından başlatılır
   - MongoDB'ye bağlanır
   - API endpoint'lerini sağlar

2. **Frontend Sunucusu** (Port 3000)
   - Eğer çalışmıyorsa, Electron tarafından başlatılır
   - Next.js development server olarak çalışır
   - Backend'e bağlanır

3. **Electron Penceresi**
   - `http://localhost:3000` adresini açar
   - Masaüstü uygulaması olarak görünür
   - Normal login sayfası gösterilir
   - Eğer localStorage'da X100 kullanıcısına ait eski token varsa temizlenir

## 🔧 Yapılandırma

### Port Değiştirme

Eğer port 5001 veya 3000 kullanılıyorsa:

1. **Backend Port**: `backend/.env` dosyasında `PORT` değişkenini değiştirin
2. **Frontend Port**: `electron/main.js` dosyasındaki `FRONTEND_PORT` değişkenini değiştirin

### MongoDB Bağlantısı

Backend'in MongoDB'ye bağlanabilmesi için `backend/.env` dosyasında doğru `MONGODB_URI` ayarlanmalı:

```env
MONGODB_URI=mongodb://localhost:27017/qawbsite
```

## 🐛 Sorun Giderme

### Port Zaten Kullanılıyor

Eğer port 5001 veya 3000 zaten kullanılıyorsa:
- Electron mevcut sunucuları kullanır
- Yeni sunucu başlatmaya çalışmaz
- Bu durumda sorun olmamalı

### MongoDB Bağlantı Hatası

```
❌ MongoDB connection error
```

Çözüm:
1. MongoDB'nin çalıştığından emin olun
2. `backend/.env` dosyasındaki `MONGODB_URI` değerini kontrol edin

### Auto-Login Çalışmıyor

1. Console'u kontrol edin (DevTools'u açın)
2. Backend sunucusunun çalıştığından emin olun
3. X100 kullanıcısının veritabanında olduğundan emin olun

### Uygulama Açılmıyor

1. Electron bağımlılıklarının yüklü olduğundan emin olun:
   ```bash
   cd electron
   npm install
   ```

2. Node.js versiyonunuzun 18+ olduğundan emin olun:
   ```bash
   node --version
   ```

## 📝 Notlar

- Uygulama kapatıldığında, Electron tarafından başlatılan sunucular da kapatılır
- Eğer sunucular zaten çalışıyorsa (örneğin terminal'den başlatılmışsa), Electron bunları kullanır
- Development modunda DevTools otomatik açılır (kod hatalarını görmek için)

## 🎯 Komutlar

```bash
# Masaüstü uygulamasını başlat
npm run app

# veya
npm run desktop

# veya
bash launch-app.sh

# Tüm bağımlılıkları yükle (ilk kurulumda)
npm run install:all
```

## 🔒 Güvenlik

- Uygulama sadece localhost üzerinden çalışır
- İnternet bağlantısı gerektirmez
- Tüm veriler yerel MongoDB veritabanında saklanır