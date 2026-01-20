import express from 'express';
import ChatRoom from '../models/ChatRoom.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Get all chat rooms (filter private rooms based on user access)
router.get('/', authenticate, async (req, res) => {
  try {
    const userId = req.user._id;
    const userRole = req.user.role;
    
    // Get all rooms
    const allRooms = await ChatRoom.find()
      .populate('createdBy', 'username')
      .populate('allowedUsers', 'username')
      .sort({ createdAt: -1 });
    
    // Filter: show public rooms, private rooms where user is allowed, or rooms created by admin/developer
    const filteredRooms = allRooms.filter(room => {
      if (!room.isPrivate) return true; // Public rooms
      if (userRole === 'admin' || userRole === 'developer') return true; // Admins see all
      if (room.createdBy._id.toString() === userId.toString()) return true; // Creator sees their room
      return room.allowedUsers.some(allowedUser => allowedUser._id.toString() === userId.toString()); // Allowed users
    });
    
    res.json(filteredRooms);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get single chat room with messages
router.get('/:id', authenticate, async (req, res) => {
  try {
    const room = await ChatRoom.findById(req.params.id)
      .populate('createdBy', 'username')
      .populate('messages.user', 'username _id');
    
    if (!room) {
      return res.status(404).json({ message: 'Chat room not found' });
    }

    // Ensure messages have user ID in a consistent format
    const formattedMessages = room.messages.map(msg => ({
      ...msg.toObject(),
      user: msg.user?._id || msg.user, // Keep both _id and full object for compatibility
      userId: msg.user?._id?.toString() || msg.user?.toString() || msg.user // Add userId field for easier comparison
    }));

    const formattedRoom = {
      ...room.toObject(),
      messages: formattedMessages
    };

    res.json(formattedRoom);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create chat room (admin/developer only)
router.post('/', authenticate, requireRole('admin', 'developer'), async (req, res) => {
  try {
    const { name, isPrivate, allowedUsers } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'Room name is required' });
    }

    const room = new ChatRoom({
      name: name.trim(),
      createdBy: req.user._id,
      isPrivate: isPrivate || false,
      allowedUsers: allowedUsers || [],
      messages: []
    });

    await room.save();
    await room.populate('createdBy', 'username');
    await room.populate('allowedUsers', 'username');

    res.status(201).json(room);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Add user to private room (admin/developer only)
router.post('/:id/add-user', authenticate, requireRole('admin', 'developer'), async (req, res) => {
  try {
    const { userId } = req.body;
    const room = await ChatRoom.findById(req.params.id);
    
    if (!room) {
      return res.status(404).json({ message: 'Chat room not found' });
    }

    if (!room.isPrivate) {
      return res.status(400).json({ message: 'Can only add users to private rooms' });
    }

    if (!room.allowedUsers.includes(userId)) {
      room.allowedUsers.push(userId);
      await room.save();
    }

    await room.populate('allowedUsers', 'username');
    res.json(room);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Remove user from private room (admin/developer only)
router.post('/:id/remove-user', authenticate, requireRole('admin', 'developer'), async (req, res) => {
  try {
    const { userId } = req.body;
    const room = await ChatRoom.findById(req.params.id);
    
    if (!room) {
      return res.status(404).json({ message: 'Chat room not found' });
    }

    room.allowedUsers = room.allowedUsers.filter(id => id.toString() !== userId);
    await room.save();
    await room.populate('allowedUsers', 'username');
    
    res.json(room);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete chat room (admin/developer only)
router.delete('/:id', authenticate, requireRole('admin', 'developer'), async (req, res) => {
  try {
    const room = await ChatRoom.findById(req.params.id);
    
    if (!room) {
      return res.status(404).json({ message: 'Chat room not found' });
    }

    await ChatRoom.findByIdAndDelete(req.params.id);
    res.json({ message: 'Chat room deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;

