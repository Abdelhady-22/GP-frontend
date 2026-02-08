import React from 'react';

function ChatSidebar({ 
  user, 
  chatHistory, 
  currentChat, 
  onNewChat, 
  onSelectChat, 
  onDeleteChat, 
  onLogout 
}) {
  const formatDate = (date) => {
    const d = new Date(date);
    const now = new Date();
    const diff = now - d;
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (hours < 1) return 'Just now';
    if (hours < 24) return `${hours}h ago`;
    if (days === 1) return 'Yesterday';
    if (days < 7) return `${days}d ago`;
    
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const getUserInitials = () => {
    if (!user) return 'U';
    return `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase();
  };

  return (
    <div className="chat-sidebar">
      <div className="sidebar-header">
        <div className="sidebar-user">
          <div className="user-avatar">
            {getUserInitials()}
          </div>
          <div className="user-info">
            <h3>{user ? `${user.firstName} ${user.lastName}` : 'User'}</h3>
            <p>{user?.email}</p>
          </div>
        </div>
        <button className="btn-new-chat" onClick={onNewChat}>
          + New Chat
        </button>
      </div>

      <div className="chat-history">
        {chatHistory.length === 0 ? (
          <p style={{ textAlign: 'center', color: '#666', padding: '20px' }}>
            No conversations yet
          </p>
        ) : (
          chatHistory.map((chat) => (
            <div
              key={chat._id}
              className={`chat-history-item ${currentChat?._id === chat._id ? 'active' : ''}`}
              onClick={() => onSelectChat(chat._id)}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <h4 className="chat-history-title">{chat.title}</h4>
                  <p className="chat-history-date">{formatDate(chat.updatedAt)}</p>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    if (window.confirm('Delete this conversation?')) {
                      onDeleteChat(chat._id);
                    }
                  }}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: '#999',
                    cursor: 'pointer',
                    fontSize: '16px',
                    padding: '5px'
                  }}
                >
                  🗑️
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="sidebar-footer">
        <button className="btn-logout" onClick={onLogout}>
          Logout
        </button>
      </div>
    </div>
  );
}

export default ChatSidebar;