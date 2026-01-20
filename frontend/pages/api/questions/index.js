import connectDB from '@/lib/db';
import Question from '@/lib/models/Question';
import User from '@/lib/models/User';
import jwt from 'jsonwebtoken';
import { getAIAnswer } from '@/lib/utils/groq';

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
    try {
      const questions = await Question.find()
        .populate('author', 'username role')
        .populate('answers.author', 'username')
        .sort({ isPinned: -1, createdAt: -1 });
      
      const formattedQuestions = questions.map(q => {
        const qObj = q.toObject ? q.toObject() : q;
        return {
          _id: qObj._id?.toString() || qObj._id,
          title: qObj.title,
          content: qObj.content,
          tags: qObj.tags || [],
          isPinned: qObj.isPinned || false,
          createdAt: qObj.createdAt,
          author: qObj.author ? {
            _id: qObj.author._id?.toString() || qObj.author._id,
            username: qObj.author.username || 'Unknown',
            role: qObj.author.role || 'user'
          } : { _id: null, username: 'Unknown', role: 'user' },
          answers: (qObj.answers || []).map(a => ({
            _id: a._id?.toString() || a._id,
            content: a.content,
            isAI: a.isAI || false,
            createdAt: a.createdAt,
            author: a.isAI ? { _id: null, username: 'AI Assistant' } : (a.author ? {
              _id: a.author._id?.toString() || a.author._id,
              username: a.author.username || 'Unknown'
            } : { _id: null, username: 'Unknown' })
          }))
        };
      });
      
      return res.json(formattedQuestions);
    } catch (error) {
      console.error('Questions GET error:', error);
      return res.status(500).json({ message: error.message || 'Failed to load questions' });
    }
  }

  if (req.method === 'POST') {
    const user = await authenticate(req);
    if (!user) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    try {
      const { title, content, tags } = req.body;
      if (!title || !content) {
        return res.status(400).json({ message: 'Title and content are required' });
      }

      const question = new Question({
        title,
        content,
        author: user._id,
        tags: tags || []
      });

      await question.save();
      await question.populate('author', 'username role');

      const isPremium = ['premium', 'admin', 'developer'].includes(user.role);
      if (isPremium) {
        const groqApiKey = process.env.GROQ_API_KEY;
        if (!groqApiKey) {
          console.warn('GROQ_API_KEY is not set. AI answers will not be generated.');
        } else {
          try {
            console.log('Generating AI answer for premium user:', user.username);
            const aiAnswer = await getAIAnswer(`${title}\n\n${content}`);
            if (aiAnswer && aiAnswer.trim()) {
              question.answers.push({
                content: aiAnswer,
                author: null, // AI answer has no author
                isAI: true
              });
              await question.save();
              console.log('AI answer generated successfully');
            } else {
              console.warn('AI returned empty answer');
            }
          } catch (aiError) {
            console.error('AI answer error:', aiError);
            // Don't fail the request if AI fails
          }
        }
      }

      await question.populate('answers.author', 'username');
      const qObj = question.toObject ? question.toObject() : question;
      return res.status(201).json({
        ...qObj,
        _id: qObj._id?.toString() || qObj._id
      });
    } catch (error) {
      return res.status(500).json({ message: error.message });
    }
  }

  if (req.method === 'DELETE') {
    const user = await authenticate(req);
    if (!user || user.role !== 'developer') {
      return res.status(403).json({ message: 'Developer access required' });
    }

    try {
      await Question.deleteMany({});
      return res.json({ message: 'All questions deleted' });
    } catch (error) {
      return res.status(500).json({ message: error.message });
    }
  }

  return res.status(405).json({ message: 'Method not allowed' });
}

