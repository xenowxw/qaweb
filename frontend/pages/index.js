import { useState, useEffect } from 'react';
import { FiPlus, FiSearch, FiLogIn, FiUser, FiShield } from 'react-icons/fi';
import { questionsAPI } from '@/lib/api';
import { isAuthenticated, getUser, logout, isAdmin } from '@/lib/auth';
import Link from 'next/link';

export default function Home() {
  const [mounted, setMounted] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const user = getUser();

  const loadQuestions = async () => {
    try {
      const { data } = await questionsAPI.getAll();
      setQuestions(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error loading questions:', error);
      setQuestions([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setMounted(true);
    loadQuestions();
  }, []);

  if (!mounted) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
      </div>
    );
  }

  const filteredQuestions = Array.isArray(questions) 
    ? questions.filter(q => 
        q.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        q.content?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : [];

  return (
    <div className="min-h-screen container mx-auto px-4 py-8 relative">
      <nav className="flex justify-between items-center mb-8 glass-card p-4">
        <h1 className="text-2xl font-bold gradient-text">QA Website</h1>
        <div className="flex gap-4 items-center">
          {isAuthenticated() ? (
            <>
              <span className="text-white">{user?.username}</span>
              {isAdmin() && (
                <Link href="/admin" className="btn-secondary flex items-center gap-2">
                  <FiShield /> Admin
                </Link>
              )}
              <Link href="/bfas" className="btn-primary">BFAS</Link>
              <button
                onClick={() => {
                  logout();
                  if (typeof window !== 'undefined') {
                    window.location.href = '/';
                  }
                }}
                className="btn-secondary"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="btn-secondary flex items-center gap-2">
                <FiLogIn /> Login
              </Link>
              <Link href="/signup" className="btn-primary flex items-center gap-2">
                <FiUser /> Sign Up
              </Link>
            </>
          )}
        </div>
      </nav>

      <div className="flex justify-between items-center mb-6">
        <div className="relative flex-1 max-w-md">
          <FiSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white/60" />
          <input
            type="text"
            placeholder="Search questions..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input-field pl-12"
          />
        </div>
        {isAuthenticated() && (
          <Link href="/questions/new" className="btn-primary flex items-center gap-2">
            <FiPlus /> Ask Question
          </Link>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
        </div>
      ) : filteredQuestions.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-white/60 text-xl">No questions found</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {filteredQuestions.map((question) => (
            <Link key={question._id} href={`/questions/${question._id}`}>
              <div className="glass-card p-6 cursor-pointer hover:bg-white/10 transition-colors">
                <div className="flex justify-between items-start mb-2">
                  <h2 className="text-xl font-bold text-white">{question.title}</h2>
                  {question.isPinned && (
                    <span className="px-2 py-1 bg-purple-500/30 text-purple-300 text-xs rounded">
                      Pinned
                    </span>
                  )}
                </div>
                <p className="text-white/70 mb-4 line-clamp-2">{question.content}</p>
                <div className="flex justify-between items-center">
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
              </div>
            </Link>
          ))}
        </div>
      )}

      <footer className="mt-16 py-8 border-t border-white/20">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-white/60 text-sm">
              © {new Date().getFullYear()} QA Website. Tüm hakları saklıdır.
            </p>
            <Link 
              href="/privacy" 
              className="text-white/80 hover:text-white transition-colors text-sm underline"
            >
              Gizlilik Politikası
            </Link>
          </div>
          <div className="mt-4 text-center">
            <p className="text-white/50 text-xs">
              Fedai Arda Güçman tarafından yapılmıştır
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

