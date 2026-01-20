# Ngrok Configuration

## Backend Ngrok URL
**Backend API:** `https://hyperlipaemic-dori-unconditionally.ngrok-free.dev`

## Frontend Configuration

Frontend'in API URL'ini ngrok backend URL'ine ayarlamak için:

1. `frontend/.env.local` dosyası oluşturun veya düzenleyin:
```env
NEXT_PUBLIC_API_URL=https://hyperlipaemic-dori-unconditionally.ngrok-free.dev/api
NEXT_PUBLIC_SOCKET_URL=https://hyperlipaemic-dori-unconditionally.ngrok-free.dev
```

2. Frontend'i yeniden başlatın:
```bash
cd frontend
npm run dev
```

## Frontend'i de Ngrok ile Açmak İçin

Frontend'i de ngrok ile açmak isterseniz, yeni bir terminal'de:
```bash
ngrok http 3000
```

Bu size frontend için bir ngrok URL'i verecektir.

## Notlar

- Backend ngrok URL'i değişebilir (ngrok free plan'da her restart'ta değişir)
- Ngrok URL'i değiştiğinde `frontend/.env.local` dosyasını güncelleyin
- CORS ayarları ngrok domain'lerini kabul edecek şekilde yapılandırıldı

