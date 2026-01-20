import { useState, useEffect } from 'react';
import { FiShield, FiTrash2, FiSearch, FiUserX, FiCheck, FiMail, FiGlobe, FiChevronDown, FiChevronUp, FiHome, FiLogOut, FiUser, FiCpu } from 'react-icons/fi';
import { usersAPI, questionsAPI } from '@/lib/api';
import { isAuthenticated, isAdmin, getUser, logout } from '@/lib/auth';
import toast from 'react-hot-toast';
import Link from 'next/link';

export default function AdminPanel() {
  const [mounted, setMounted] = useState(false);
  const [users, setUsers] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedUser, setExpandedUser] = useState(null);
  const [userSearch, setUserSearch] = useState('');
  const [questionSearch, setQuestionSearch] = useState('');
  const [activeTab, setActiveTab] = useState('users');

  const loadData = async () => {
    try {
      setLoading(true);
      const [usersRes, questionsRes] = await Promise.allSettled([
        usersAPI.getAll(),
        questionsAPI.getAll()
      ]);
      
      if (usersRes.status === 'fulfilled') {
        setUsers(Array.isArray(usersRes.value?.data) ? usersRes.value.data : []);
      } else {
        console.error('Failed to load users:', usersRes.reason);
        const errorMsg = usersRes.reason?.response?.data?.message || usersRes.reason?.message || 'Failed to load users';
        toast.error(errorMsg);
        setUsers([]);
      }
      
      if (questionsRes.status === 'fulfilled') {
        setQuestions(Array.isArray(questionsRes.value?.data) ? questionsRes.value.data : []);
      } else {
        console.error('Failed to load questions:', questionsRes.reason);
        const errorMsg = questionsRes.reason?.response?.data?.message || questionsRes.reason?.message || 'Failed to load questions';
        toast.error(errorMsg);
        setQuestions([]);
      }
    } catch (error) {
      console.error('Load data error:', error);
      toast.error('An error occurred while loading data');
      setUsers([]);
      setQuestions([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setMounted(true);
    if (!isAuthenticated() || !isAdmin()) {
      if (typeof window !== 'undefined') {
        window.location.href = '/';
      }
      return;
    }
    loadData();
  }, []);

  if (!mounted) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
      </div>
    );
  }

  const handleUpdateRole = async (userId, newRole) => {
    try {
      await usersAPI.updateRole(userId, newRole);
      toast.success('Role updated');
      loadData();
      setExpandedUser(null);
    } catch (error) {
      toast.error('Failed to update role');
    }
  };

  const handleWarn = async (userId) => {
    const reason = prompt('Enter warning reason:');
    if (!reason) return;
    try {
      await usersAPI.warn(userId, reason);
      toast.success('User warned');
      loadData();
    } catch (error) {
      toast.error('Failed to warn user');
    }
  };

  const handleBan = async (userId) => {
    const reason = prompt('Enter ban reason:');
    if (!reason) return;
    try {
      await usersAPI.ban(userId, reason);
      toast.success('User banned');
      loadData();
    } catch (error) {
      toast.error('Failed to ban user');
    }
  };

  const handleUnban = async (userId) => {
    try {
      await usersAPI.unban(userId);
      toast.success('User unbanned');
      loadData();
    } catch (error) {
      toast.error('Failed to unban user');
    }
  };

  const handleIPBan = async (userId, ip) => {
    const reason = prompt('Enter IP ban reason:');
    if (!reason) return;
    try {
      await usersAPI.ipBan(userId, reason, ip);
      toast.success('IP banned');
      loadData();
      setExpandedUser(null);
    } catch (error) {
      toast.error('Failed to ban IP');
    }
  };

  const handleDeleteAllQuestions = async () => {
    if (!confirm('Are you sure you want to delete ALL questions? This cannot be undone!')) return;
    try {
      await questionsAPI.deleteAll();
      toast.success('All questions deleted');
      loadData();
    } catch (error) {
      toast.error('Failed to delete questions');
    }
  };

  const filteredUsers = Array.isArray(users) ? users.filter(user => 
    user.username?.toLowerCase().includes(userSearch.toLowerCase()) ||
    user.email?.toLowerCase().includes(userSearch.toLowerCase())
  ) : [];

  const filteredQuestions = Array.isArray(questions) ? questions.filter(question =>
    question.title?.toLowerCase().includes(questionSearch.toLowerCase()) ||
    question.content?.toLowerCase().includes(questionSearch.toLowerCase()) ||
    question.author?.username?.toLowerCase().includes(questionSearch.toLowerCase())
  ) : [];

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
      </div>
    );
  }

  const user = getUser();

  return (
    <div className="min-h-screen container mx-auto px-4 py-8 relative">
      {/* Navigation Bar */}
      <nav className="flex justify-between items-center mb-8 glass-card p-4">
        <Link href="/" className="text-2xl font-bold gradient-text">
          QA Website
        </Link>
        <div className="flex gap-4 items-center">
          <span className="text-white flex items-center gap-2">
            <FiUser size={18} /> {user?.username}
          </span>
          
          {/* SECRET ADMIN BUTTON */}
          <Link href="/admin/matrix" className="btn-secondary p-2 group relative overflow-hidden" title="System Core">
             <div className="absolute inset-0 bg-green-500/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
             <FiCpu className="text-green-400 group-hover:animate-spin" size={20} />
          </Link>

          <Link href="/" className="btn-secondary flex items-center gap-2">
            <FiHome /> Ana Sayfa
          </Link>
          <button
            onClick={() => {
              logout();
              if (typeof window !== 'undefined') {
                window.location.href = '/';
              }
            }}
            className="btn-secondary flex items-center gap-2"
          >
            <FiLogOut /> Logout
          </button>
        </div>
      </nav>

      <div className="glass-card p-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold gradient-text flex items-center gap-2">
            <FiShield size={32} /> Admin Panel
          </h1>
          <button
            onClick={handleDeleteAllQuestions}
            className="btn-secondary text-red-400 flex items-center gap-2"
          >
            <FiTrash2 /> Delete All Questions
          </button>
        </div>

        <div className="flex gap-4 mb-6 border-b border-white/20">
          <button
            onClick={() => setActiveTab('users')}
            className={`px-4 py-2 ${activeTab === 'users' ? 'border-b-2 border-purple-400 text-purple-300' : 'text-white/60'}`}
          >
            Users ({users.length})
          </button>
          <button
            onClick={() => setActiveTab('questions')}
            className={`px-4 py-2 ${activeTab === 'questions' ? 'border-b-2 border-purple-400 text-purple-300' : 'text-white/60'}`}
          >
            Questions ({questions.length})
          </button>
        </div>

        {activeTab === 'users' && (
          <div className="space-y-4">
            <div className="relative mb-4">
              <FiSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white/60" />
              <input
                type="text"
                placeholder="Search users..."
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                className="input-field pl-12"
              />
            </div>

            {filteredUsers.length === 0 ? (
              <p className="text-white/60 text-center py-8">No users found</p>
            ) : (
              filteredUsers.map((user) => (
                <div key={user._id || user.id} className="overflow-hidden mb-4">
                  <div className="glass-card p-4 flex justify-between items-center">
                    <div>
                      <h3 className="text-white font-semibold">{user.username}</h3>
                      <p className="text-white/60 text-sm">{user.email || 'No email'}</p>
                      <span className={`px-2 py-1 rounded text-xs ${
                        user.role === 'developer' ? 'bg-purple-500/30 text-purple-300' :
                        user.role === 'admin' ? 'bg-blue-500/30 text-blue-300' :
                        user.role === 'premium' ? 'bg-yellow-500/30 text-yellow-300' :
                        'bg-gray-500/30 text-gray-300'
                      }`}>
                        {user.role}
                      </span>
                      {user.isBanned && (
                        <span className="ml-2 px-2 py-1 bg-red-500/30 text-red-300 text-xs rounded">
                          Banned
                        </span>
                      )}
                    </div>
                    <button
                      onClick={() => setExpandedUser(expandedUser === user._id ? null : user._id)}
                      className="btn-primary flex items-center gap-2"
                    >
                      Manage
                      {expandedUser === user._id ? <FiChevronUp /> : <FiChevronDown />}
                    </button>
                  </div>

                  {expandedUser === user._id && (
                    <div className="glass-card p-4 mt-2 border-t border-white/10">
                      <div className="grid grid-cols-2 gap-4 mb-4">
                        <div>
                          <label className="block text-white/70 text-sm mb-1">Email</label>
                          <div className="flex items-center gap-2 text-white">
                            <FiMail size={16} />
                            <span>{user.email || 'No email'}</span>
                          </div>
                        </div>
                        <div>
                          <label className="block text-white/70 text-sm mb-1">IP Address</label>
                          <div className="flex items-center gap-2 text-white">
                            <FiGlobe size={16} />
                            <span>{user.lastIP || 'Not available'}</span>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div>
                          <label className="block text-white mb-2">Role</label>
                          <select
                            value={user.role}
                            onChange={(e) => handleUpdateRole(user._id || user.id, e.target.value)}
                            className="bg-white/10 text-white rounded px-3 py-2 w-full"
                          >
                            <option value="user">User</option>
                            <option value="premium">Premium</option>
                            <option value="admin">Admin</option>
                            <option value="developer">Developer</option>
                          </select>
                        </div>

                        <div className="space-y-2">
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleWarn(user._id || user.id)}
                              className="btn-secondary flex-1 flex items-center justify-center gap-2 text-yellow-400"
                            >
                              ⚠️ Warn
                            </button>
                            {user.isBanned ? (
                              <button
                                onClick={() => handleUnban(user._id || user.id)}
                                className="btn-secondary flex-1 flex items-center justify-center gap-2"
                              >
                                <FiCheck size={16} /> Unban
                              </button>
                            ) : (
                              <button
                                onClick={() => handleBan(user._id || user.id)}
                                className="btn-secondary flex-1 flex items-center justify-center gap-2 text-red-400"
                              >
                                <FiUserX size={16} /> Ban
                              </button>
                            )}
                          </div>
                          {user.lastIP && (
                            <button
                              onClick={() => handleIPBan(user._id || user.id, user.lastIP)}
                              className="btn-secondary w-full flex items-center justify-center gap-2 text-red-400"
                            >
                              <FiGlobe size={16} /> IP Ban ({user.lastIP})
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'questions' && (
          <div className="space-y-4">
            <div className="relative mb-4">
              <FiSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white/60" />
              <input
                type="text"
                placeholder="Search questions..."
                value={questionSearch}
                onChange={(e) => setQuestionSearch(e.target.value)}
                className="input-field pl-12"
              />
            </div>

            {filteredQuestions.length === 0 ? (
              <p className="text-white/60 text-center py-8">No questions found</p>
            ) : (
              filteredQuestions.map((question) => (
                <div
                  key={question._id || question.id}
                  className="glass-card p-4 flex justify-between items-center"
                >
                  <div>
                    <h3 className="text-white font-semibold">{question.title}</h3>
                    <p className="text-white/60 text-sm">{question.author?.username || 'Unknown'}</p>
                  </div>
                  <button
                    onClick={async () => {
                      if (!confirm('Are you sure you want to delete this question?')) return;
                      try {
                        await questionsAPI.delete(question._id || question.id);
                        toast.success('Question deleted');
                        loadData();
                      } catch (error) {
                        toast.error('Failed to delete question');
                      }
                    }}
                    className="btn-secondary p-2 text-red-400"
                    title="Delete question"
                  >
                    <FiTrash2 size={16} />
                  </button>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
