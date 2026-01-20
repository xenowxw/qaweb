import express from 'express';
import Ticket from '../models/Ticket.js';
import User from '../models/User.js';
import { authenticate, requireAuth, requireRole } from '../middleware/auth.js';
import { io } from '../server.js';
import { logInfo } from '../utils/logger.js';

const router = express.Router();

// Create ticket (user)
router.post('/', authenticate, requireAuth, async (req, res) => {
  try {
    const { subject, description } = req.body;

    if (!subject || !description) {
      return res.status(400).json({ message: 'Subject and description are required' });
    }

    // Check if user is premium/admin/developer
    const isPremium = ['premium', 'admin', 'developer'].includes(req.user.role);

    const ticket = new Ticket({
      subject,
      description,
      user: req.user._id,
      status: 'open',
      isPremium: isPremium,
      isPinned: isPremium,
      lastMessageAt: new Date()
    });

    await ticket.save();
    await ticket.populate('user', 'username email');

    // Log ticket creation
    const clientIP = req.ip || req.connection.remoteAddress || req.headers['x-forwarded-for'] || req.headers['x-real-ip'] || 'unknown';
    await logInfo(`${req.user.username} "${ticket.subject}" konulu ticket açtı`, {
      user: req.user._id,
      username: req.user.username,
      action: 'create_ticket',
      ip: clientIP.split(',')[0].trim(),
      metadata: { ticketId: ticket._id.toString(), subject: ticket.subject, isPremium: isPremium }
    });

    // Start AI timer if premium (1 minute)
    if (isPremium) {
      setTimeout(async () => {
        try {
          const updatedTicket = await Ticket.findById(ticket._id);
          if (updatedTicket && updatedTicket.status === 'open' && !updatedTicket.admin && !updatedTicket.aiConnected) {
            // Connect AI
            updatedTicket.aiConnected = true;
            updatedTicket.status = 'in-progress';
            await updatedTicket.save();

            // Generate AI response
            const groqApiKey = process.env.GROQ_API_KEY;
            if (groqApiKey) {
              const prompt = `You are a helpful support assistant. A user has created a support ticket with the following details:

Subject: ${ticket.subject}
Description: ${ticket.description}

Please provide a friendly, helpful initial response acknowledging their ticket and offering assistance. Be concise but warm.`;

              const aiResponse = await fetch('https://api.groq.com/openai/v1/chat/completions', {
                method: 'POST',
                headers: {
                  'Authorization': `Bearer ${groqApiKey}`,
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                  model: 'llama-3.3-70b-versatile',
                  messages: [
                    {
                      role: 'system',
                      content: 'You are a friendly and helpful support assistant. Provide clear, concise, and helpful responses to user support tickets.'
                    },
                    {
                      role: 'user',
                      content: prompt
                    }
                  ],
                  temperature: 0.7,
                  max_tokens: 300,
                }),
              });

              if (aiResponse.ok) {
                const aiData = await aiResponse.json();
                const aiMessage = aiData.choices[0]?.message?.content;
                
                if (aiMessage) {
                  updatedTicket.messages.push({
                    content: aiMessage,
                    sender: null, // AI message
                    senderRole: 'ai',
                    timestamp: new Date()
                  });
                  updatedTicket.lastMessageAt = new Date();
                  await updatedTicket.save();

                  // Emit AI message via socket
                  io.to(`ticket-${ticket._id}`).emit('new-message', {
                    ticketId: ticket._id,
                    message: aiMessage,
                    userId: null,
                    userName: 'AI Assistant',
                    userRole: 'ai',
                    timestamp: new Date()
                  });
                }
              }
            }
          }
        } catch (error) {
          console.error('Error in AI timer:', error);
        }
      }, 60000); // 1 minute
    }

    // Start inactivity timer (1 minute - close if no messages)
    const inactivityTimer = setInterval(async () => {
      try {
        const updatedTicket = await Ticket.findById(ticket._id);
        if (updatedTicket && updatedTicket.status !== 'closed') {
          const timeSinceLastMessage = Date.now() - new Date(updatedTicket.lastMessageAt).getTime();
          if (timeSinceLastMessage >= 60000) { // 1 minute
            updatedTicket.status = 'closed';
            updatedTicket.closedAt = new Date();
            updatedTicket.messages = [];
            await updatedTicket.save();
            
            clearInterval(inactivityTimer);
            
            // Emit ticket closed event
            io.to(`ticket-${ticket._id}`).emit('ticket-closed', {
              ticketId: ticket._id
            });
          }
        } else {
          clearInterval(inactivityTimer);
        }
      } catch (error) {
        console.error('Error in inactivity timer:', error);
        clearInterval(inactivityTimer);
      }
    }, 10000); // Check every 10 seconds

    res.status(201).json(ticket);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get user's tickets
router.get('/my-tickets', authenticate, requireAuth, async (req, res) => {
  try {
    const tickets = await Ticket.find({ user: req.user._id })
      .populate('admin', 'username')
      .sort({ createdAt: -1 });
    res.json(tickets);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get all tickets (admin/developer only)
router.get('/all', authenticate, requireRole('admin', 'developer'), async (req, res) => {
  try {
    const tickets = await Ticket.find()
      .populate('user', 'username email role')
      .populate('admin', 'username')
      .sort({ 
        isPinned: -1,  // Premium/pinned tickets first
        createdAt: -1 
      });
    res.json(tickets);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get single ticket
router.get('/:id', authenticate, requireAuth, async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id)
      .populate('user', 'username email')
      .populate('admin', 'username')
      .populate('messages.sender', 'username');

    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    // Check permissions
    if (req.user.role !== 'admin' && req.user.role !== 'developer' && ticket.user._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json(ticket);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Assign admin to ticket
router.post('/:id/assign', authenticate, requireRole('admin', 'developer'), async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id);
    
    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    ticket.admin = req.user._id;
    ticket.status = 'in-progress';
    ticket.aiConnected = false; // Admin connected, disable AI
    await ticket.save();

    await ticket.populate('admin', 'username');
    
    // Log ticket assignment
    const clientIP = req.ip || req.connection.remoteAddress || req.headers['x-forwarded-for'] || req.headers['x-real-ip'] || 'unknown';
    await logInfo(`${req.user.username} bir ticket'a atandı`, {
      user: req.user._id,
      username: req.user.username,
      action: 'assign_ticket',
      ip: clientIP.split(',')[0].trim(),
      metadata: { ticketId: ticket._id.toString(), subject: ticket.subject }
    });
    
    // Emit admin connected event
    io.to(`ticket-${ticket._id}`).emit('admin-connected', {
      ticketId: ticket._id,
      admin: req.user.username
    });
    
    res.json(ticket);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Close ticket and delete messages
router.post('/:id/close', authenticate, requireAuth, async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id);
    
    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    // Check permissions
    const isOwner = ticket.user._id.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin' || req.user.role === 'developer';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: 'Access denied' });
    }

    ticket.status = 'closed';
    ticket.closedAt = new Date();
    ticket.messages = []; // Delete all messages
    await ticket.save();

    // Log ticket closure
    const clientIP = req.ip || req.connection.remoteAddress || req.headers['x-forwarded-for'] || req.headers['x-real-ip'] || 'unknown';
    await logInfo(`${req.user.username} bir ticket'ı kapattı`, {
      user: req.user._id,
      username: req.user.username,
      action: 'close_ticket',
      ip: clientIP.split(',')[0].trim(),
      metadata: { ticketId: ticket._id.toString(), subject: ticket.subject }
    });

    res.json({ message: 'Ticket closed and messages deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;

