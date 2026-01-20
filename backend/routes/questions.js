import express from 'express';
import Question from '../models/Question.js';
import Answer from '../models/Answer.js';
import User from '../models/User.js';
import { authenticate, requireAuth, requireRole } from '../middleware/auth.js';
import { logInfo } from '../utils/logger.js';

const router = express.Router();

// Get all questions
router.get('/', async (req, res) => {
  try {
    const questions = await Question.find()
      .populate('author', 'username role')
      .sort({ 
        isPinned: -1,  // Pinned questions first
        createdAt: -1 
      });
    res.json(questions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get single question
router.get('/:id', async (req, res) => {
  try {
    const question = await Question.findById(req.params.id)
      .populate('author', 'username')
      .populate({
        path: 'answers',
        populate: { path: 'author', select: 'username' }
      });
    
    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }

    question.views += 1;
    await question.save();

    res.json(question);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create question (requires auth)
router.post('/', authenticate, requireAuth, async (req, res) => {
  try {
    const { title, content, tags } = req.body;

    if (!title || !content) {
      return res.status(400).json({ message: 'Title and content are required' });
    }

    // Get user with role (req.user already populated by authenticate middleware)
    const isPremium = ['premium', 'admin', 'developer'].includes(req.user.role);

    const question = new Question({
      title,
      content,
      author: req.user._id,
      tags: tags || [],
      isPinned: isPremium,
      hasAutoAI: isPremium
    });

    await question.save();
    await question.populate('author', 'username');

    // Auto-generate AI answer for premium users
    if (isPremium) {
      try {
        const groqApiKey = process.env.GROQ_API_KEY;
        if (groqApiKey) {
          const prompt = `You are a helpful assistant on a Q&A platform. Please provide a clear, detailed, and accurate answer to the following question. Be concise but comprehensive.

Question: ${question.title}

${question.content ? `Context: ${question.content}` : ''}

Please provide a helpful answer:`;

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
                  content: 'You are a helpful assistant that provides clear and accurate answers to questions. Be concise but comprehensive.'
                },
                {
                  role: 'user',
                  content: prompt
                }
              ],
              temperature: 0.7,
              max_tokens: 1024,
            }),
          });

          if (aiResponse.ok) {
            const aiData = await aiResponse.json();
            const aiAnswerContent = aiData.choices[0]?.message?.content;
            
            if (aiAnswerContent) {
              // Save AI answer as an Answer document
              const aiAnswer = new Answer({
                content: aiAnswerContent,
                question: question._id,
                author: req.user._id, // Same as question author (premium user)
                isAI: true
              });

              await aiAnswer.save();
              question.answers.push(aiAnswer._id);
              question.aiAnswer = aiAnswerContent;
              await question.save();
              
              console.log(`✅ Auto AI answer generated for premium question ${question._id}`);
            }
          }
        }
      } catch (aiError) {
        console.error('Failed to generate auto AI answer:', aiError);
        // Don't fail the question creation if AI fails
      }
    }

    // Reload question with populated answers
    await question.populate({
      path: 'answers',
      populate: { path: 'author', select: 'username' }
    });

    // Log question creation
    const clientIP = req.ip || req.connection.remoteAddress || req.headers['x-forwarded-for'] || req.headers['x-real-ip'] || 'unknown';
    await logInfo(`${req.user.username} "${question.title}" sorusunu sordu`, {
      user: req.user._id,
      username: req.user.username,
      action: 'create_question',
      ip: clientIP.split(',')[0].trim(),
      metadata: { questionId: question._id.toString(), title: question.title }
    });

    res.status(201).json(question);
  } catch (error) {
    console.error('Create question error:', error);
    res.status(500).json({ message: error.message });
  }
});

// Delete question (admin/developer only)
router.delete('/:id', authenticate, requireRole('admin', 'developer'), async (req, res) => {
  try {
    const question = await Question.findById(req.params.id);
    
    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }

    // Delete all answers
    await Answer.deleteMany({ question: question._id });
    
    // Delete question
    await Question.findByIdAndDelete(req.params.id);

    // Log deletion
    const clientIP = req.ip || req.connection.remoteAddress || req.headers['x-forwarded-for'] || req.headers['x-real-ip'] || 'unknown';
    await logInfo(`${req.user.username} "${question.title}" sorusunu sildi`, {
      user: req.user._id,
      username: req.user.username,
      action: 'delete_question',
      ip: clientIP.split(',')[0].trim(),
      metadata: { questionId: question._id.toString(), title: question.title }
    });

    res.json({ message: 'Question deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete all questions (admin/developer only)
router.delete('/', authenticate, requireRole('admin', 'developer'), async (req, res) => {
  try {
    const questions = await Question.find();
    const questionCount = questions.length;
    
    // Delete all answers
    await Answer.deleteMany({});
    
    // Delete all questions
    await Question.deleteMany({});

    // Log deletion
    const clientIP = req.ip || req.connection.remoteAddress || req.headers['x-forwarded-for'] || req.headers['x-real-ip'] || 'unknown';
    await logInfo(`${req.user.username} tüm soruları sildi (${questionCount} soru)`, {
      user: req.user._id,
      username: req.user.username,
      action: 'delete_all_questions',
      ip: clientIP.split(',')[0].trim(),
      metadata: { count: questionCount }
    });

    res.json({ message: `All ${questionCount} questions deleted successfully` });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Toggle featured status (admin/developer only)
router.put('/:id/featured', authenticate, requireRole('admin', 'developer'), async (req, res) => {
  try {
    const question = await Question.findById(req.params.id);
    
    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }

    question.isFeatured = !question.isFeatured;
    await question.save();

    res.json({ 
      message: question.isFeatured ? 'Question marked as featured' : 'Question unmarked as featured',
      question 
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;

