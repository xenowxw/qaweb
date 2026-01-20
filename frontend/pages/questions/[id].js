import { useState, useEffect } from 'react';
import { FiArrowLeft, FiSend, FiTrash2 } from 'react-icons/fi';
import { questionsAPI } from '@/lib/api';
import { isAuthenticated, getUser, isAdmin } from '@/lib/auth';
import toast from 'react-hot-toast';
import Link from 'next/link';
import { useRouter } from 'next/router';

export default function QuestionDetail() {
  const router = useRouter();
  const { id } = router.query;
  const [mounted, setMounted] = useState(false);
  const [question, setQuestion] = useState(null);
  const [answerContent, setAnswerContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const user = getUser();

  const loadQuestion = async () => {
    try {
      const { data } = await questionsAPI.getOne(id);
      setQuestion(data);
    } catch (error) {
      toast.error('Failed to load question');
      if (typeof window !== 'undefined') {
        window.location.href = '/';
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setMounted(true);
    if (id) loadQuestion();
  }, [id]);

  if (!mounted) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
      </div>
    );
  }

  const handleAnswerSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated()) {
      toast.error('You must be logged in to answer');
      if (typeof window !== 'undefined') {
        window.location.href = '/login';
      }
      return;
    }

    setSubmitting(true);
    try {
      await questionsAPI.addAnswer(id, { content: answerContent });
      setAnswerContent('');
      toast.success('Answer posted!');
      loadQuestion();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to post answer');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this question?')) return;
    
    try {
      await questionsAPI.delete(id);
      toast.success('Question deleted');
      if (typeof window !== 'undefined') {
        window.location.href = '/';
      }
    } catch (error) {
      toast.error('Failed to delete question');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
      </div>
    );
  }

  if (!question) {
    return (
      <div className="min-h-screen container mx-auto px-4 py-8">
        <p className="text-white/60">Question not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen container mx-auto px-4 py-8 relative">
      <Link href="/" className="inline-flex items-center gap-2 text-white/80 hover:text-white mb-6">
        <FiArrowLeft /> Back
      </Link>

      <div className="glass-card p-6 max-w-3xl mx-auto">
        <div className="flex justify-between items-start mb-4">
          <h1 className="text-3xl font-bold text-white">{question.title}</h1>
          {isAdmin() && (
            <button
              onClick={handleDelete}
              className="text-red-400 hover:text-red-300 p-2"
            >
              <FiTrash2 size={20} />
            </button>
          )}
        </div>

        <div className="mb-4">
          <p className="text-white/70 whitespace-pre-wrap">{question.content}</p>
        </div>

        <div className="flex justify-between items-center mb-6">
          <span className="text-white/50 text-sm">
            by {question.author?.username || 'Unknown'}
          </span>
          {question.tags && question.tags.length > 0 && (
            <div className="flex gap-2">
              {question.tags.map((tag, i) => (
                <span key={i} className="px-2 py-1 bg-purple-500/20 text-purple-300 text-xs rounded">
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="border-t border-white/20 pt-6">
          <h2 className="text-xl font-bold text-white mb-4">Answers</h2>

          {question.answers && question.answers.length > 0 ? (
            <div className="space-y-4 mb-6">
              {question.answers.map((answer, i) => (
                <div key={i} className="bg-white/5 p-4 rounded-lg">
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-purple-400 font-semibold">
                      {answer.isAI ? '🤖 AI Assistant' : answer.author?.username || 'Unknown'}
                    </span>
                    <span className="text-white/50 text-xs">
                      {new Date(answer.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-white/80">{answer.content}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-white/60 mb-6">No answers yet. Be the first to answer!</p>
          )}

          {isAuthenticated() && (
            <form onSubmit={handleAnswerSubmit} className="space-y-4">
              <textarea
                value={answerContent}
                onChange={(e) => setAnswerContent(e.target.value)}
                placeholder="Write your answer..."
                className="input-field w-full h-24"
                required
              />
              <button
                type="submit"
                disabled={submitting}
                className="btn-primary flex items-center gap-2"
              >
                <FiSend /> {submitting ? 'Posting...' : 'Post Answer'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

