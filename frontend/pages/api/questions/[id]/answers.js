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

export default async function handler(req, res) {
  await connectDB();

  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const { id } = req.query;
  const user = await authenticate(req);

  if (!user) {
    return res.status(401).json({ message: 'Authentication required' });
  }

  try {
    const { content } = req.body;
    if (!content) {
      return res.status(400).json({ message: 'Content is required' });
    }

    const question = await Question.findById(id);
    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }

    question.answers.push({
      content,
      author: user._id
    });

    await question.save();
    await question.populate('answers.author', 'username');
    
    const qObj = question.toObject ? question.toObject() : question;
    return res.json({
      ...qObj,
      _id: qObj._id?.toString() || qObj._id
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
}

