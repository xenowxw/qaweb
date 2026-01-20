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

export default async function handler(req, res) {
  await connectDB();

  if (req.method === 'GET') {
    const user = await authenticate(req);
    if (!user) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    try {
      const users = await User.find()
        .select('username _id')
        .sort({ username: 1 });
      
      const formattedUsers = users.map(u => ({
        _id: u._id.toString(),
        username: u.username
      }));

      return res.json(formattedUsers);
    } catch (error) {
      return res.status(500).json({ message: error.message });
    }
  }

  return res.status(405).json({ message: 'Method not allowed' });
}

