# Setup Guide

## Quick Start

### 1. Install Dependencies
```bash
npm run install:all
```

### 2. Setup Backend Environment

Create `backend/.env` file with:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/qawbsite
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

**Note:** If you're using MongoDB Atlas, replace `MONGODB_URI` with your connection string.

### 3. Setup Frontend Environment (Optional)

Create `frontend/.env.local` file if you need to change defaults:
```
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_SOCKET_URL=http://localhost:5000
```

### 4. Start MongoDB

Make sure MongoDB is running:
- **Local:** Start MongoDB service
- **MongoDB Atlas:** Your connection string should work directly

### 5. Run the Application

```bash
npm run dev
```

This starts both frontend (port 3000) and backend (port 5000).

## Default Developer Account

After first server start, you can login with:
- **Username:** X100
- **Email:** x100@developer.com  
- **Password:** X100Developer2024!
- **Role:** developer (full permissions)

## Troubleshooting

### MongoDB Connection Error
- Make sure MongoDB is running
- Check your `MONGODB_URI` in `backend/.env`
- For MongoDB Atlas, ensure your IP is whitelisted

### Port Already in Use
- Change `PORT` in `backend/.env`
- Update `NEXT_PUBLIC_API_URL` in `frontend/.env.local` accordingly

### Module Not Found Errors
- Run `npm run install:all` again
- Delete `node_modules` folders and reinstall

## Features to Test

1. **Sign Up** - Create a new user account
2. **Login** - Login with X100 or your new account
3. **Ask Question** - Post a question (requires login)
4. **Answer Question** - Answer questions (requires login)
5. **Support Ticket** - Create a ticket and chat
6. **Admin Panel** - Login as X100 to access admin features

