import express from 'express';
import { authenticate, requireRole } from '../middleware/auth.js';
import Question from '../models/Question.js';

const router = express.Router();

// Get AI answer for a question (premium/admin/developer only)
router.post('/answer/:questionId', authenticate, requireRole('premium', 'admin', 'developer'), async (req, res) => {
  try {
    const { questionId } = req.params;
    const user = req.user;

    // Check user role
    const validRoles = ['premium', 'admin', 'developer'];
    if (!validRoles.includes(user.role)) {
      return res.status(403).json({ message: 'Premium access required for AI answers' });
    }

    // Get question
    const question = await Question.findById(questionId).populate('author', 'username');
    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }

    // Call Groq API
    const groqApiKey = process.env.GROQ_API_KEY;
    if (!groqApiKey) {
      return res.status(500).json({ message: 'AI service not configured' });
    }

    const prompt = `You are a helpful assistant on a Q&A platform. Please provide a clear, detailed, and accurate answer to the following question. Be concise but comprehensive.

Question: ${question.title}

${question.content ? `Context: ${question.content}` : ''}

Please provide a helpful answer:`;

    console.log('Calling Groq API...', { questionId, model: 'llama-3.3-70b-versatile' });

    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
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

    if (!response.ok) {
      const errorData = await response.text();
      console.error('Groq API error:', response.status, errorData);
      return res.status(500).json({ 
        message: 'Failed to generate AI answer', 
        error: errorData,
        status: response.status 
      });
    }

    const data = await response.json();
    const aiAnswer = data.choices[0]?.message?.content || 'No answer generated';
    
    if (!aiAnswer || aiAnswer === 'No answer generated') {
      console.error('No answer in response:', data);
      return res.status(500).json({ message: 'AI did not generate an answer', data });
    }
    
    console.log('AI answer generated successfully, length:', aiAnswer.length);

    res.json({
      answer: aiAnswer,
      question: {
        id: question._id,
        title: question.title,
        content: question.content,
      },
      model: data.model || 'llama-3.3-70b-versatile',
    });
  } catch (error) {
    console.error('AI answer error:', error);
    console.error('Error stack:', error.stack);
    res.status(500).json({ 
      message: error.message || 'Failed to generate AI answer',
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

export default router;

