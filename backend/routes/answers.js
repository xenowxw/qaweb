import express from 'express';
import Answer from '../models/Answer.js';
import Question from '../models/Question.js';
import { authenticate, requireAuth, requireRole } from '../middleware/auth.js';
import { logInfo } from '../utils/logger.js';

const router = express.Router();

// Create answer (requires auth)
router.post('/', authenticate, requireAuth, async (req, res) => {
  try {
    const { questionId, content } = req.body;

    if (!questionId || !content) {
      return res.status(400).json({ message: 'Question ID and content are required' });
    }

    const question = await Question.findById(questionId);
    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }

    const answer = new Answer({
      content,
      question: questionId,
      author: req.user._id
    });

    await answer.save();
    
    question.answers.push(answer._id);
    
    // Check if this is a real (non-AI) answer on a pinned premium question
    // If so, unpin the question (real person answered)
    const hasRealAnswer = await Answer.exists({
      question: questionId,
      isAI: { $ne: true }
    });
    
    if (question.isPinned && hasRealAnswer) {
      question.isPinned = false;
      console.log(`✅ Unpinned question ${questionId} - real answer received`);
    }
    
    await question.save();

    // Log answer creation
    const clientIP = req.ip || req.connection.remoteAddress || req.headers['x-forwarded-for'] || req.headers['x-real-ip'] || 'unknown';
    await logInfo(`${req.user.username} bir soruya cevap verdi`, {
      user: req.user._id,
      username: req.user.username,
      action: 'create_answer',
      ip: clientIP.split(',')[0].trim(),
      metadata: { questionId: questionId, answerId: answer._id.toString(), isAI: answer.isAI || false }
    });

    await answer.populate('author', 'username');

    res.status(201).json(answer);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete answer (admin/developer only)
router.delete('/:id', authenticate, requireRole('admin', 'developer'), async (req, res) => {
  try {
    const answer = await Answer.findById(req.params.id);
    
    if (!answer) {
      return res.status(404).json({ message: 'Answer not found' });
    }

    // Remove answer from question
    await Question.findByIdAndUpdate(answer.question, {
      $pull: { answers: answer._id }
    });

    await Answer.findByIdAndDelete(req.params.id);

    res.json({ message: 'Answer deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;

