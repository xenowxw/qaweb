import connectDB from '@/lib/db';
import Question from '@/lib/models/Question';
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

  const { id } = req.query;

  if (req.method === 'GET') {
    try {
      const question = await Question.findById(id)
        .populate('author', 'username role')
        .populate('answers.author', 'username');
      
      if (!question) {
        return res.status(404).json({ message: 'Question not found' });
      }

      const qObj = question.toObject ? question.toObject() : question;
      return res.json({
        ...qObj,
        _id: qObj._id?.toString() || qObj._id
      });
    } catch (error) {
      return res.status(500).json({ message: error.message });
    }
  }

  if (req.method === 'DELETE') {
    const user = await authenticate(req);
    if (!user || !requireRole(user, 'admin', 'developer')) {
      return res.status(403).json({ message: 'Admin access required' });
    }

    try {
      await Question.findByIdAndDelete(id);
      return res.json({ message: 'Question deleted' });
    } catch (error) {
      return res.status(500).json({ message: error.message });
    }
  }

  return res.status(405).json({ message: 'Method not allowed' });
}

