import connectDB from '@/lib/db';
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

  if (req.method !== 'PUT') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const user = await authenticate(req);
  if (!user || !requireRole(user, 'admin', 'developer')) {
    return res.status(403).json({ message: 'Admin access required' });
  }

  const { id } = req.query;
  const { role } = req.body;

  if (!['user', 'premium', 'admin', 'developer'].includes(role)) {
    return res.status(400).json({ message: 'Invalid role' });
  }

  try {
    const targetUser = await User.findByIdAndUpdate(
      id,
      { role },
      { new: true }
    ).select('-password');
    
    if (!targetUser) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    const uObj = targetUser.toObject ? targetUser.toObject() : targetUser;
    return res.json({
      ...uObj,
      _id: uObj._id?.toString() || uObj._id
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
}

