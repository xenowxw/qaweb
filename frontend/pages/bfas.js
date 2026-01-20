import { useState, useEffect } from 'react';
import { FiPlus, FiSend, FiTrash2, FiLock, FiUsers, FiX, FiHome, FiLogOut, FiUser, FiShield } from 'react-icons/fi';
import { chatroomsAPI, bfasAPI, usersAPI } from '@/lib/api';
import { isAuthenticated, getUser, isAdmin, logout } from '@/lib/auth';
import toast from 'react-hot-toast';
import Link from 'next/link';

export default function BFAS() {
  const [mounted, setMounted] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [chatRooms, setChatRooms] = useState([]);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [message, setMessage] = useState('');
  const [newRoomName, setNewRoomName] = useState('');
  const [isPrivate, setIsPrivate] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [showUserSelector, setShowUserSelector] = useState(false);
  const [showAddUsers, setShowAddUsers] = useState(false);
  const [loading, setLoading] = useState(true);
  const user = getUser();

  const loadChatRooms = async () => {
    try {
      const { data } = await chatroomsAPI.getAll();
      setChatRooms(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error loading chatrooms:', error);
      const errorMsg = error?.response?.data?.message || error?.message || 'Failed to load chat rooms';
      toast.error(errorMsg);
      setChatRooms([]);
    } finally {
      setLoading(false);
    }
  };

  const loadUsers = async () => {
    try {
      const { data } = await usersAPI.getList();
      setAllUsers(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error loading users:', error);
      const errorMsg = error?.response?.data?.message || error?.message || 'Failed to load users';
      toast.error(errorMsg);
      setAllUsers([]);
    }
  };

  const checkPassword = async () => {
    const stored = sessionStorage.getItem('bfas_authenticated');
    if (stored === 'true') {
      setAuthenticated(true);
      await Promise.all([loadChatRooms(), loadUsers()]);
      return;
    }
    setLoading(false);
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await bfasAPI.verify(password);
      if (data.success) {
        setAuthenticated(true);
        sessionStorage.setItem('bfas_authenticated', 'true');
        await Promise.all([loadChatRooms(), loadUsers()]);
      } else {
        toast.error('Invalid password');
      }
    } catch (error) {
      toast.error('Invalid password');
    }
  };

  useEffect(() => {
    setMounted(true);
    if (!isAuthenticated()) {
      if (typeof window !== 'undefined') {
        window.location.href = '/login';
      }
      return;
    }
    checkPassword();
  }, []);

  if (!mounted) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
      </div>
    );
  }

  const handleCreateRoom = async (e) => {
    e.preventDefault();
    if (!newRoomName.trim()) return;
    
    try {
      const allowedUsers = isPrivate && selectedUsers.length > 0 
        ? selectedUsers.map(u => u._id || u)
        : [];
      
      await chatroomsAPI.create({ 
        name: newRoomName, 
        isPrivate,
        allowedUsers 
      });
      toast.success('Room created!');
      setNewRoomName('');
      setIsPrivate(false);
      setSelectedUsers([]);
      setShowUserSelector(false);
      loadChatRooms();
    } catch (error) {
      toast.error('Failed to create room');
    }
  };

  const toggleUserSelection = (userToToggle) => {
    setSelectedUsers(prev => {
      const exists = prev.some(u => (u._id || u) === (userToToggle._id || userToToggle));
      if (exists) {
        return prev.filter(u => (u._id || u) !== (userToToggle._id || userToToggle));
      } else {
        return [...prev, userToToggle];
      }
    });
  };

  const handleAddUsersToRoom = async () => {
    if (!selectedRoom || selectedUsers.length === 0) return;
    
    try {
      const currentAllowed = selectedRoom.allowedUsers || [];
      // Handle both populated objects and IDs
      const currentIds = currentAllowed.map(u => {
        if (typeof u === 'object' && u !== null) {
          return u._id?.toString() || u._id || u.toString();
        }
        return u?.toString() || u;
      });
      const newIds = selectedUsers.map(u => (u._id || u).toString());
      const allIds = [...new Set([...currentIds, ...newIds])];
      
      console.log('Adding users to room:', { roomId: selectedRoom._id || selectedRoom.id, allIds });
      
      const response = await chatroomsAPI.updateAllowedUsers(selectedRoom._id || selectedRoom.id, allIds);
      if (response?.data) {
        setSelectedRoom(response.data);
        setChatRooms(prev => prev.map(r => 
          (r._id || r.id) === (selectedRoom._id || selectedRoom.id) ? response.data : r
        ));
        toast.success('Users added to room!');
        setSelectedUsers([]);
        setShowAddUsers(false);
      } else {
        loadChatRooms();
      }
    } catch (error) {
      console.error('Error adding users:', error);
      toast.error(error.response?.data?.message || 'Failed to add users');
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!message.trim() || !selectedRoom) return;
    
    const roomId = selectedRoom._id || selectedRoom.id;
    const messageText = message;
    setMessage(''); // Clear input immediately for better UX
    
    try {
      const response = await chatroomsAPI.sendMessage(roomId, messageText);
      // Update selectedRoom with the response data which includes populated messages
      if (response?.data) {
        setSelectedRoom(response.data);
        // Also update the room in chatRooms array
        setChatRooms(prev => prev.map(r => 
          (r._id || r.id) === roomId ? response.data : r
        ));
      } else {
        // Fallback: reload the specific room
        try {
          const roomResponse = await chatroomsAPI.getOne(roomId);
          if (roomResponse?.data) {
            setSelectedRoom(roomResponse.data);
            setChatRooms(prev => prev.map(r => 
              (r._id || r.id) === roomId ? roomResponse.data : r
            ));
          }
        } catch (err) {
          console.error('Error reloading room:', err);
          // If that fails, reload all rooms
          loadChatRooms();
        }
      }
    } catch (error) {
      toast.error('Failed to send message');
      setMessage(messageText); // Restore message on error
    }
  };

  const handleDeleteRoom = async (roomId) => {
    if (!confirm('Are you sure you want to delete this room?')) return;
    try {
      await chatroomsAPI.delete(roomId);
      toast.success('Room deleted');
      if (selectedRoom && (selectedRoom._id || selectedRoom.id) === roomId) {
        setSelectedRoom(null);
      }
      loadChatRooms();
    } catch (error) {
      toast.error('Failed to delete room');
    }
  };

  if (!authenticated) {
    return (
      <div className="min-h-screen container mx-auto px-4 py-8 relative">
        {/* Navigation Bar */}
        <nav className="flex justify-between items-center mb-8 glass-card p-4">
          <Link href="/" className="text-2xl font-bold gradient-text">
            QA Website
          </Link>
          <div className="flex gap-4 items-center">
            {user && (
              <span className="text-white flex items-center gap-2">
                <FiUser size={18} /> {user.username}
              </span>
            )}
            <Link href="/" className="btn-secondary flex items-center gap-2">
              <FiHome /> Ana Sayfa
            </Link>
            {user && (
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
            )}
          </div>
        </nav>

        <div className="flex items-center justify-center">
          <div className="glass-card w-full max-w-md">
            <h1 className="text-3xl font-bold gradient-text mb-8 text-center">BFAS</h1>
            <form onSubmit={handlePasswordSubmit} className="space-y-6">
              <div>
                <label className="block text-white mb-2">Password</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-field w-full"
                  placeholder="Enter BFAS password"
                />
              </div>
              <button type="submit" className="btn-primary w-full">
                Enter
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
      </div>
    );
  }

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
          {isAdmin() && (
            <Link href="/admin" className="btn-secondary flex items-center gap-2">
              <FiShield /> Admin
            </Link>
          )}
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
        <h1 className="text-3xl font-bold gradient-text mb-6">BFAS</h1>

        <form onSubmit={handleCreateRoom} className="mb-6 space-y-4">
          <div className="flex gap-4">
            <input
              type="text"
              value={newRoomName}
              onChange={(e) => setNewRoomName(e.target.value)}
              placeholder="Room name"
              className="input-field flex-1"
              required
            />
            <label className="flex items-center gap-2 text-white cursor-pointer">
              <input
                type="checkbox"
                checked={isPrivate}
                onChange={(e) => {
                  setIsPrivate(e.target.checked);
                  if (e.target.checked) {
                    setShowUserSelector(true);
                  } else {
                    setShowUserSelector(false);
                    setSelectedUsers([]);
                  }
                }}
                className="w-4 h-4"
              />
              <FiLock /> Private
            </label>
            <button type="submit" className="btn-primary flex items-center gap-2">
              <FiPlus /> Create Room
            </button>
          </div>
          
          {isPrivate && showUserSelector && (
            <div className="glass-card p-4 space-y-2">
              <div className="flex justify-between items-center mb-2">
                <label className="text-white font-semibold">Select users who can access this room:</label>
                <button
                  type="button"
                  onClick={() => {
                    setShowUserSelector(false);
                    setSelectedUsers([]);
                  }}
                  className="text-white/60 hover:text-white"
                >
                  <FiX size={20} />
                </button>
              </div>
              <div className="max-h-40 overflow-y-auto space-y-1">
                {allUsers
                  .filter(u => (u._id || u) !== (user?._id || user?.id))
                  .map((u) => {
                    const isSelected = selectedUsers.some(su => (su._id || su) === (u._id || u));
                    return (
                      <label
                        key={u._id || u}
                        className={`flex items-center gap-2 p-2 rounded cursor-pointer ${
                          isSelected ? 'bg-purple-500/30' : 'bg-white/5 hover:bg-white/10'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleUserSelection(u)}
                          className="w-4 h-4"
                        />
                        <span className="text-white">{u.username}</span>
                      </label>
                    );
                  })}
              </div>
              {selectedUsers.length > 0 && (
                <div className="text-white/60 text-sm mt-2">
                  {selectedUsers.length} user(s) selected
                </div>
              )}
            </div>
          )}
        </form>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-1 space-y-2">
            <h2 className="text-xl font-bold text-white mb-4">Rooms</h2>
            {!Array.isArray(chatRooms) || chatRooms.length === 0 ? (
              <p className="text-white/60">No rooms yet</p>
            ) : (
              chatRooms.map((room) => (
                <div
                  key={room._id || room.id}
                  onClick={() => setSelectedRoom(room)}
                  className={`glass-card p-4 cursor-pointer ${
                    (selectedRoom?._id || selectedRoom?.id) === (room._id || room.id)
                      ? 'border-2 border-purple-400'
                      : ''
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="text-white font-semibold">{room.name}</h3>
                      {room.isPrivate && (
                        <span className="text-red-400 text-xs flex items-center gap-1">
                          <FiLock size={12} /> Private
                        </span>
                      )}
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteRoom(room._id || room.id);
                      }}
                      className="text-red-400 hover:text-red-300"
                    >
                      <FiTrash2 size={16} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="md:col-span-2">
            {selectedRoom ? (
              <div className="glass-card p-6">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-2xl font-bold text-white">{selectedRoom.name}</h2>
                  {selectedRoom.isPrivate && 
                   (selectedRoom.createdBy?._id === (user?._id || user?.id) || isAdmin()) && (
                    <button
                      onClick={() => {
                        setShowAddUsers(!showAddUsers);
                        if (!showAddUsers) {
                          setSelectedUsers([]);
                        }
                      }}
                      className="btn-secondary flex items-center gap-2 text-sm"
                    >
                      <FiUsers /> {showAddUsers ? 'Cancel' : 'Add Users'}
                    </button>
                  )}
                </div>
                
                {showAddUsers && selectedRoom.isPrivate && (
                  <div className="glass-card p-4 mb-4 space-y-2">
                    <label className="text-white font-semibold">Select users to add:</label>
                    <div className="max-h-32 overflow-y-auto space-y-1 mb-2">
                      {allUsers
                        .filter(u => {
                          const userId = (u._id || u).toString();
                          const userOwnId = (user?._id || user?.id)?.toString();
                          const currentAllowed = (selectedRoom.allowedUsers || []).map(au => {
                            if (typeof au === 'object' && au !== null) {
                              return (au._id?.toString() || au._id || au.toString());
                            }
                            return au?.toString() || au;
                          });
                          return userId !== userOwnId && !currentAllowed.includes(userId);
                        })
                        .map((u) => {
                          const isSelected = selectedUsers.some(su => (su._id || su) === (u._id || u));
                          return (
                            <label
                              key={u._id || u}
                              className={`flex items-center gap-2 p-2 rounded cursor-pointer ${
                                isSelected ? 'bg-purple-500/30' : 'bg-white/5 hover:bg-white/10'
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={() => toggleUserSelection(u)}
                                className="w-4 h-4"
                              />
                              <span className="text-white">{u.username}</span>
                            </label>
                          );
                        })}
                    </div>
                    {selectedUsers.length > 0 && (
                      <button
                        onClick={handleAddUsersToRoom}
                        className="btn-primary w-full"
                      >
                        Add {selectedUsers.length} User(s)
                      </button>
                    )}
                  </div>
                )}
                
                {selectedRoom.isPrivate && selectedRoom.allowedUsers && selectedRoom.allowedUsers.length > 0 && (
                  <div className="mb-4 p-3 bg-white/5 rounded">
                    <div className="text-white/70 text-sm mb-2">Allowed users:</div>
                    <div className="flex flex-wrap gap-2">
                      {selectedRoom.allowedUsers.map((u, i) => (
                        <span key={i} className="px-2 py-1 bg-purple-500/30 text-purple-300 text-xs rounded">
                          {u.username || 'Unknown'}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                <div className="h-96 overflow-y-auto mb-4 space-y-2">
                  {selectedRoom.messages && selectedRoom.messages.length > 0 ? (
                    selectedRoom.messages.map((msg, i) => (
                      <div key={i} className="bg-white/5 p-3 rounded">
                        <div className="flex justify-between mb-1">
                          <span className="text-purple-400 font-semibold">
                            {msg.author?.username || 'Unknown'}
                          </span>
                          <span className="text-white/50 text-xs">
                            {new Date(msg.createdAt).toLocaleString()}
                          </span>
                        </div>
                        <p className="text-white/80">{msg.content}</p>
                      </div>
                    ))
                  ) : (
                    <p className="text-white/60">No messages yet</p>
                  )}
                </div>
                <form onSubmit={handleSendMessage} className="flex gap-2">
                  <input
                    type="text"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Type a message..."
                    className="input-field flex-1"
                  />
                  <button type="submit" className="btn-primary flex items-center gap-2">
                    <FiSend /> Send
                  </button>
                </form>
              </div>
            ) : (
              <div className="glass-card p-6 text-center">
                <p className="text-white/60">Select a room to start chatting</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

