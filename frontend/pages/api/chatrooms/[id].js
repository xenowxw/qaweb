import connectDB from '@/lib/db';
import ChatRoom from '@/lib/models/ChatRoom';
import User from '@/lib/models/User';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';

async function authenticate(req) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return null;
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
    const user = await User.findById(decoded.userId).select('-password');
    if (!user || user.isBanned || user.isIPBanned) return null;
    return user;
  } catch {
    return null;
  }
}

function requireRole(user, ...roles) {
  if (!user) return false;
  if (user.role === 'developer') return true;
  return roles.includes(user.role);
}

export default async function handler(req, res) {
  await connectDB();

  const { id } = req.query;
  const user = await authenticate(req);

  if (!user) {
    return res.status(401).json({ message: 'Authentication required' });
  }

  if (req.method === 'GET') {
    try {
      const room = await ChatRoom.findById(id)
        .populate('createdBy', 'username')
        .populate('allowedUsers', 'username')
        .populate('messages.author', 'username');
      
      if (!room) {
        return res.status(404).json({ message: 'Room not found' });
      }

      if (room.isPrivate && !requireRole(user, 'admin', 'developer')) {
        if (room.createdBy._id.toString() !== user._id.toString() && 
            !room.allowedUsers.some(u => u._id.toString() === user._id.toString())) {
          return res.status(403).json({ message: 'Access denied' });
        }
      }

      const rObj = room.toObject ? room.toObject() : room;
      return res.json({
        ...rObj,
        _id: rObj._id?.toString() || rObj._id
      });
    } catch (error) {
      return res.status(500).json({ message: error.message });
    }
  }

  if (req.method === 'POST') {
    try {
      const { message } = req.body;
      if (!message) {
        return res.status(400).json({ message: 'Message is required' });
      }

      const room = await ChatRoom.findById(id);
      if (!room) {
        return res.status(404).json({ message: 'Room not found' });
      }

      if (room.isPrivate && !requireRole(user, 'admin', 'developer')) {
        if (room.createdBy._id.toString() !== user._id.toString() && 
            !room.allowedUsers.some(u => u.toString() === user._id.toString())) {
          return res.status(403).json({ message: 'Access denied' });
        }
      }

      // Ensure author is set correctly
      const newMessage = {
        content: message,
        author: user._id,
        createdAt: new Date()
      };
      
      room.messages.push(newMessage);

      // Clean up any messages with missing authors before saving
      if (room.messages && room.messages.length > 0) {
        room.messages = room.messages.filter(msg => msg.author != null);
      }

      await room.save();
      await room.populate('messages.author', 'username');
      
      const rObj = room.toObject ? room.toObject() : room;
      return res.json({
        ...rObj,
        _id: rObj._id?.toString() || rObj._id
      });
    } catch (error) {
      return res.status(500).json({ message: error.message });
    }
  }

  if (req.method === 'PUT') {
    try {
      const room = await ChatRoom.findById(id).populate('createdBy', '_id');
      if (!room) {
        return res.status(404).json({ message: 'Room not found' });
      }

      // Only room creator or admin can modify
      const createdById = room.createdBy?._id?.toString() || room.createdBy?.toString();
      const userId = user._id.toString();
      
      if (createdById !== userId && !requireRole(user, 'admin', 'developer')) {
        return res.status(403).json({ message: 'Only room creator or admin can modify' });
      }

      const { allowedUsers } = req.body;
      if (Array.isArray(allowedUsers)) {
        // Convert string IDs to ObjectIds
        const allowedUsersIds = allowedUsers.map(id => {
          if (mongoose.Types.ObjectId.isValid(id)) {
            return new mongoose.Types.ObjectId(id);
          }
          return id;
        });
        
        // Clean up messages with missing authors before saving
        if (room.messages && room.messages.length > 0) {
          room.messages = room.messages.filter(msg => msg.author != null);
        }
        
        // Update only allowedUsers field to avoid validation issues
        room.allowedUsers = allowedUsersIds;
        await room.save({ validateBeforeSave: true });
        await room.populate('allowedUsers', 'username');
      }

      await room.populate('createdBy', 'username');
      await room.populate('messages.author', 'username');
      
      const rObj = room.toObject ? room.toObject() : room;
      return res.json({
        ...rObj,
        _id: rObj._id?.toString() || rObj._id
      });
    } catch (error) {
      console.error('Error updating room:', error);
      return res.status(500).json({ message: error.message });
    }
  }

  if (req.method === 'DELETE') {
    const room = await ChatRoom.findById(id);
    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    if (room.createdBy._id.toString() !== user._id.toString() && !requireRole(user, 'admin', 'developer')) {
      return res.status(403).json({ message: 'Only room creator or admin can delete' });
    }

    try {
      await ChatRoom.findByIdAndDelete(id);
      return res.json({ message: 'Room deleted' });
    } catch (error) {
      return res.status(500).json({ message: error.message });
    }
  }

  return res.status(405).json({ message: 'Method not allowed' });
}

