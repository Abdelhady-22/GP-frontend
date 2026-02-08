import React from 'react';

function MessageBubble({ message, user }) {
  const isUser = message.role === 'user';
  
  const getInitials = () => {
    if (isUser && user) {
      return `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase();
    }
    return 'AI';
  };

  return (
    <div className={`message ${message.role}`}>
      <div className="message-avatar">
        {getInitials()}
      </div>
      <div className="message-content">
        {message.content}
      </div>
    </div>
  );
}

export default MessageBubble;