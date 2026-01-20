import connectDB from '@/lib/db';
import ChatRoom from '@/lib/models/ChatRoom';
import User from '@/lib/models/User';
import jwt from 'jsonwebtoken';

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

  if (req.method === 'GET') {
    const user = await authenticate(req);
    if (!user) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    try {
      let rooms;
      if (requireRole(user, 'admin', 'developer')) {
        rooms = await ChatRoom.find()
          .populate('createdBy', 'username')
          .populate('allowedUsers', 'username')
          .populate('messages.author', 'username')
          .sort({ createdAt: -1 });
      } else {
        rooms = await ChatRoom.find({
          $or: [
            { isPrivate: false },
            { createdBy: user._id },
            { allowedUsers: user._id }
          ]
        })
          .populate('createdBy', 'username')
          .populate('allowedUsers', 'username')
          .populate('messages.author', 'username')
          .sort({ createdAt: -1 });
      }

      const formattedRooms = rooms.map(r => {
        const rObj = r.toObject ? r.toObject() : r;
        return {
          ...rObj,
          _id: rObj._id?.toString() || rObj._id,
          createdBy: rObj.createdBy ? {
            ...rObj.createdBy,
            _id: rObj.createdBy._id?.toString() || rObj.createdBy._id
          } : null,
          allowedUsers: (rObj.allowedUsers || []).map(u => ({
            ...u,
            _id: u._id?.toString() || u._id
          }))
        };
      });

      return res.json(formattedRooms);
    } catch (error) {
      return res.status(500).json({ message: error.message });
    }
  }

  if (req.method === 'POST') {
    const user = await authenticate(req);
    if (!user) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    try {
      const { name, isPrivate, allowedUsers } = req.body;
      if (!name) {
        return res.status(400).json({ message: 'Room name is required' });
      }

      const allowedUsersList = isPrivate 
        ? (Array.isArray(allowedUsers) ? allowedUsers : [user._id])
        : [];

      const room = new ChatRoom({
        name,
        isPrivate: isPrivate || false,
        createdBy: user._id,
        allowedUsers: allowedUsersList
      });

      await room.save();
      await room.populate('createdBy', 'username');
      
      const rObj = room.toObject ? room.toObject() : room;
      return res.status(201).json({
        ...rObj,
        _id: rObj._id?.toString() || rObj._id
      });
    } catch (error) {
      return res.status(500).json({ message: error.message });
    }
  }

  return res.status(405).json({ message: 'Method not allowed' });
}

