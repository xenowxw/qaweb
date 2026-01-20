# Q&A Website V2

Modern, animated Question & Answer platform with admin panel, support tickets, and real-time chat.

## Features

- ✅ User authentication (Sign up / Login)
- ✅ Role-based access control (User, Premium, Admin, Developer)
- ✅ Question & Answer system
- ✅ Warn and Ban system
- ✅ Support ticket system with real-time chat
- ✅ Admin panel
- ✅ Modern, animated UI with Tailwind CSS and Framer Motion
- ✅ Socket.io for real-time messaging
- ✅ MongoDB database
- ✅ **Desktop Application** - Electron masaüstü uygulaması (yerel çalışır, otomatik giriş)

## Default Developer Account

On first run, a developer account is automatically created:
- **Username:** X100
- **Password:** 2515241Arda
- **Role:** developer (has all permissions)

Bu hesap masaüstü uygulamasında otomatik olarak giriş yapar.

## Setup Instructions

### Prerequisites
- Node.js 18+ installed
- MongoDB running locally or MongoDB Atlas connection string

### Installation

1. Install all dependencies:
```bash
npm run install:all
```

2. Configure backend environment:
```bash
cd backend
cp .env.example .env
# Edit .env and set your MongoDB URI and JWT_SECRET
```

3. Configure frontend environment:
```bash
cd frontend
cp .env.local.example .env.local
# Edit .env.local if needed (defaults work for local development)
```

### Running the Application

Start both frontend and backend:
```bash
npm run dev
```

Or run separately:
```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:5001

### Running as Desktop Application

Start the desktop app (auto-login as X100 developer):

```bash
npm run app
```

veya

```bash
bash launch-app.sh
```

Bu komut:
- Backend ve frontend sunucularını otomatik başlatır
- Electron masaüstü uygulamasını açar
- X100 developer hesabına otomatik giriş yapar

Detaylı bilgi için: [DESKTOP-APP.md](./DESKTOP-APP.md)

## Project Structure

```
QAWEBSITEV2/
├── backend/
│   ├── models/          # MongoDB models
│   ├── routes/          # API routes
│   ├── middleware/      # Auth middleware
│   ├── utils/           # Utility functions
│   └── server.js        # Express server
├── frontend/
│   ├── pages/           # Next.js pages
│   ├── lib/             # API client & auth utils
│   ├── styles/          # Global styles
│   └── components/      # React components
├── electron/            # Desktop app (Electron)
│   ├── main.js          # Electron main process
│   ├── preload.js       # Preload script
│   └── package.json     # Electron dependencies
├── launch-app.sh        # Desktop app launcher script
└── package.json         # Root package.json
```

## Key Features Explained

### Authentication
- Users must sign up/login to ask questions or provide answers
- JWT-based authentication
- Protected routes

### Roles
- **User:** Basic access, can ask/answer questions
- **Premium:** (Future feature)
- **Admin:** Can manage users, delete questions/answers, handle tickets
- **Developer:** All permissions (X100 account)

### Support Tickets
- Users can create support tickets
- Admins can assign themselves and chat in real-time
- Both user and admin can close tickets
- When closed, all messages are deleted from database

### Admin Panel
- View all users
- Warn/Ban users
- View and respond to support tickets
- Delete questions and answers

## Technologies Used

- **Frontend:** Next.js, React, Tailwind CSS, Framer Motion
- **Backend:** Node.js, Express, MongoDB, Mongoose
- **Real-time:** Socket.io
- **Authentication:** JWT
- **Desktop App:** Electron

## Notes

- Make sure MongoDB is running before starting the backend
- The X100 developer account is created automatically on first server start
- All chat messages are deleted when a ticket is closed
- Questions and answers can only be deleted by admins/developers

# qaweb
