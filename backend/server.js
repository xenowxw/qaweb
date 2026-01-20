import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import { createServer } from 'http';
import { Server } from 'socket.io';
import authRoutes from './routes/auth.js';
import questionRoutes from './routes/questions.js';
import answerRoutes from './routes/answers.js';
import userRoutes from './routes/users.js';
import ticketRoutes from './routes/tickets.js';
import aiRoutes from './routes/ai.js';
import bfasRoutes from './routes/bfas.js';
import chatroomRoutes from './routes/chatrooms.js';
import logRoutes from './routes/logs.js';
import { initializeDefaultUser } from './utils/initUser.js';
import { authenticate } from './middleware/auth.js';
import Ticket from './models/Ticket.js';
import ChatRoom from './models/ChatRoom.js';

dotenv.config();

const app = express();
const httpServer = createServer(app);

// CORS - localhost ve ngrok domain'leri
const allowedOrigins = [
  'http://localhost:3000',
  process.env.FRONTEND_URL,
  /\.ngrok-free\.app$/,
  /\.ngrok\.io$/,
  /\.ngrok-free\.dev$/
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    // No origin (same-origin requests, mobile apps, etc.)
    if (!origin) return callback(null, true);
    
    // Check if origin is allowed
    const isAllowed = allowedOrigins.some(allowed => {
      if (typeof allowed === 'string') {
        return origin === allowed;
      }
      if (allowed instanceof RegExp) {
        return allowed.test(origin);
      }
      return false;
    });
    
    if (isAllowed) {
      callback(null, true);
    } else {
      // Allow ngrok domains dynamically
      if (origin.includes('ngrok')) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    }
  },
  credentials: true
}));

app.use(express.json());
app.set('trust proxy', true);

// Socket.io - ngrok domain'lerini de kabul et
const io = new Server(httpServer, {
  cors: {
    origin: (origin, callback) => {
      if (!origin || origin.includes('localhost') || origin.includes('ngrok')) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    methods: ['GET', 'POST'],
    credentials: true
  }
});

// Root route
app.get('/', (req, res) => {
  res.json({
    message: 'QA Website API Server',
    version: '3.0',
    status: 'running',
    endpoints: {
      auth: '/api/auth',
      questions: '/api/questions',
      answers: '/api/answers',
      users: '/api/users',
      tickets: '/api/tickets',
      ai: '/api/ai',
      bfas: '/api/bfas',
      chatrooms: '/api/chatrooms',
      logs: '/api/logs',
      test: '/api/test'
    }
  });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/questions', questionRoutes);
app.use('/api/answers', answerRoutes);
app.use('/api/users', userRoutes);
app.use('/api/tickets', ticketRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/bfas', bfasRoutes);
app.use('/api/chatrooms', chatroomRoutes);
app.use('/api/logs', logRoutes);

// Test endpoint - sadece developer erişebilir
app.get('/api/test', authenticate, async (req, res) => {
  try {
    // Sadece developer rolü erişebilir
    if (req.user.role !== 'developer') {
      return res.status(403).json({ 
        message: 'Access denied. Developer role required.',
        yourRole: req.user.role 
      });
    }

    const results = {
      timestamp: new Date().toISOString(),
      server: 'running',
      database: 'unknown',
      endpoints: {},
      user: {
        username: req.user.username,
        role: req.user.role
      }
    };

    // Database check
    try {
      await mongoose.connection.db.admin().ping();
      results.database = 'connected';
    } catch (err) {
      results.database = 'disconnected';
    }

    // Test each endpoint
    const endpoints = [
      { name: 'auth', path: '/api/auth' },
      { name: 'questions', path: '/api/questions' },
      { name: 'users', path: '/api/users' },
      { name: 'tickets', path: '/api/tickets' },
      { name: 'chatrooms', path: '/api/chatrooms' }
    ];

    for (const endpoint of endpoints) {
      results.endpoints[endpoint.name] = 'available';
    }

    res.json(results);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Socket.io handlers
const activeChats = new Map();

io.on('connection', (socket) => {
  console.log('✅ User connected:', socket.id);

  socket.on('join-ticket', (ticketId) => {
    socket.join(`ticket-${ticketId}`);
    if (!activeChats.has(ticketId)) {
      activeChats.set(ticketId, new Set());
    }
    activeChats.get(ticketId).add(socket.id);
    console.log(`✅ User ${socket.id} joined ticket ${ticketId}`);
  });

  socket.on('send-message', async (data) => {
    const { ticketId, message, userId, userName, userRole } = data;
    
    try {
      const ticket = await Ticket.findById(ticketId);
      if (ticket && ticket.status !== 'closed') {
        ticket.messages.push({
          content: message,
          sender: userId,
          senderRole: userRole,
          timestamp: new Date()
        });
        ticket.lastMessageAt = new Date();
        await ticket.save();
      }
      
      io.to(`ticket-${ticketId}`).emit('new-message', {
        ticketId,
        message,
        userId,
        userName,
        userRole,
        timestamp: new Date()
      });
    } catch (error) {
      console.error('❌ Error saving message:', error);
    }
  });

  socket.on('leave-ticket', (ticketId) => {
    socket.leave(`ticket-${ticketId}`);
    if (activeChats.has(ticketId)) {
      activeChats.get(ticketId).delete(socket.id);
      if (activeChats.get(ticketId).size === 0) {
        activeChats.delete(ticketId);
      }
    }
  });

  socket.on('join-chatroom', (roomId) => {
    socket.join(`chatroom-${roomId}`);
    console.log(`✅ User ${socket.id} joined chatroom ${roomId}`);
  });

  socket.on('leave-chatroom', (roomId) => {
    socket.leave(`chatroom-${roomId}`);
    console.log(`✅ User ${socket.id} left chatroom ${roomId}`);
  });

  socket.on('send-chatroom-message', async (data) => {
    const { roomId, message, userId, username } = data;
    
    try {
      const room = await ChatRoom.findById(roomId);
      if (!room) {
        console.error('❌ Room not found:', roomId);
        return;
      }

      room.messages.push({
        user: userId,
        username: username,
        content: message,
        createdAt: new Date()
      });
      await room.save();

      io.to(`chatroom-${roomId}`).emit('new-chatroom-message', {
        roomId,
        message,
        userId,
        username,
        timestamp: new Date()
      });
    } catch (error) {
      console.error('❌ Error saving chatroom message:', error);
    }
  });

  socket.on('disconnect', () => {
    console.log('❌ User disconnected:', socket.id);
  });
});

// MongoDB connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/qawbsite')
  .then(async () => {
    console.log('✅ MongoDB connected');
    await initializeDefaultUser();
  })
  .catch(err => {
    console.error('❌ MongoDB connection error:', err);
    process.exit(1);
  });

const PORT = process.env.PORT || 5001;
const HOST = 'localhost';

httpServer.listen(PORT, HOST, () => {
  console.log(`✅ Server running on http://${HOST}:${PORT}`);
  console.log(`✅ Test endpoint: http://${HOST}:${PORT}/api/test`);
}).on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`❌ Port ${PORT} is already in use`);
    process.exit(1);
  } else {
    console.error('❌ Server error:', err);
    process.exit(1);
  }
});

export { io };
