import { useState, useEffect } from 'react';
import { FiArrowLeft, FiSend } from 'react-icons/fi';
import { questionsAPI } from '@/lib/api';
import { isAuthenticated } from '@/lib/auth';
import toast from 'react-hot-toast';
import Link from 'next/link';

export default function NewQuestion() {
  const [mounted, setMounted] = useState(false);
  const [formData, setFormData] = useState({ title: '', content: '', tags: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (!isAuthenticated()) {
      if (typeof window !== 'undefined') {
        window.location.href = '/login';
      }
    }
  }, []);

  if (!mounted) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const tags = formData.tags.split(',').map(t => t.trim()).filter(t => t);
      await questionsAPI.create({
        title: formData.title,
        content: formData.content,
        tags
      });
      toast.success('Question posted successfully!');
      if (typeof window !== 'undefined') {
        window.location.href = '/';
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to post question');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen container mx-auto px-4 py-8 relative">
      <Link href="/" className="inline-flex items-center gap-2 text-white/80 hover:text-white mb-6">
        <FiArrowLeft /> Back
      </Link>

      <div className="glass-card p-6 max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold gradient-text mb-6">Ask a Question</h1>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-white mb-2">Title</label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="input-field w-full"
              placeholder="What's your question?"
            />
          </div>

          <div>
            <label className="block text-white mb-2">Content</label>
            <textarea
              required
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              className="input-field w-full h-32"
              placeholder="Describe your question in detail..."
            />
          </div>

          <div>
            <label className="block text-white mb-2">Tags (comma separated)</label>
            <input
              type="text"
              value={formData.tags}
              onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
              className="input-field w-full"
              placeholder="javascript, react, nextjs"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full flex items-center justify-center gap-2"
          >
            {loading ? (
              <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></div>
            ) : (
              <>
                <FiSend /> Post Question
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}

