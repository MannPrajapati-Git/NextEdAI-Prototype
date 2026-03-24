import React, { useState, useEffect, useRef } from 'react';
import { chatAPI } from '../../utils/api';
import ReactMarkdown from 'react-markdown';
import './ChatBot.css';

const ChatBot = () => {
  const [chats, setChats] = useState([]);
  const [currentChatId, setCurrentChatId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false); // Mobile sidebar state
  const messagesContainerRef = useRef(null);

  // Create new chat function (memoized)
  const createNewChat = React.useCallback(() => {
    const newChat = {
      id: Date.now(),
      title: 'New Chat',
      messages: [
        {
          id: 1,
          text: 'Welcome to your AI Assistant! 👋 I\'m here to help you with any questions you might have. How can I assist you today?',
          sender: 'bot',
          timestamp: new Date().toLocaleTimeString()
        }
      ],
      createdAt: new Date().toLocaleString()
    };

    setChats(prev => [newChat, ...prev]);
    setCurrentChatId(newChat.id);
    setMessages(newChat.messages);
    localStorage.setItem('chatbot_chats', JSON.stringify([newChat, ...(JSON.parse(localStorage.getItem('chatbot_chats') || '[]'))]));
    
    // Auto close sidebar on mobile when creating new chat
    if (window.innerWidth <= 768) {
      setIsSidebarOpen(false);
    }
  }, []);

  // Initialize chats from localStorage
  useEffect(() => {
    const savedChats = localStorage.getItem('chatbot_chats');
    if (savedChats) {
      const parsedChats = JSON.parse(savedChats);
      if (parsedChats.length > 0) {
        setChats(parsedChats);
        setCurrentChatId(parsedChats[0].id);
        setMessages(parsedChats[0].messages);
      } else {
        createNewChat();
      }
    } else {
      createNewChat();
    }
    setIsInitialized(true);
  }, [createNewChat]);

  // Auto scroll to bottom only after initialization (when new messages arrive)
  // Using container scrollTo to prevent window scrolling
  useEffect(() => {
    if (isInitialized && messagesContainerRef.current) {
      const element = messagesContainerRef.current;
      setTimeout(() => {
        element.scrollTo({
          top: element.scrollHeight,
          behavior: 'smooth'
        });
      }, 100);
    }
  }, [messages, isInitialized]);


  // Send message
  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    // Add user message
    const userMessage = {
      id: Date.now(),
      text: inputValue,
      sender: 'user',
      timestamp: new Date().toLocaleTimeString()
    };

    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInputValue('');
    setIsLoading(true);

    try {
      // Format messages for the API (only role and content)
      const apiMessages = updatedMessages.map(m => ({
        role: m.sender === 'user' ? 'user' : 'assistant',
        content: m.text
      }));

      const result = await chatAPI.sendMessage(apiMessages);

      if (result.success) {
        const botMessage = {
          id: Date.now() + 1,
          text: result.data.reply,
          sender: 'bot',
          timestamp: new Date().toLocaleTimeString()
        };

        const finalMessages = [...updatedMessages, botMessage];
        setMessages(finalMessages);

        // Update chat history
        const updatedChats = chats.map(chat => 
          chat.id === currentChatId 
            ? { ...chat, messages: finalMessages, title: inputValue.slice(0, 30) + (inputValue.length > 30 ? '...' : '') }
            : chat
        );
        setChats(updatedChats);
        localStorage.setItem('chatbot_chats', JSON.stringify(updatedChats));
      } else {
        // Handle error
        const errorMessage = {
          id: Date.now() + 1,
          text: `⚠️ Error: ${result.message}`,
          sender: 'bot',
          timestamp: new Date().toLocaleTimeString()
        };
        setMessages([...updatedMessages, errorMessage]);
      }
    } catch (err) {
      console.error('Chat error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Select chat
  const selectChat = (chatId) => {
    setCurrentChatId(chatId);
    const selectedChat = chats.find(chat => chat.id === chatId);
    setMessages(selectedChat?.messages || []);
    // Close sidebar on mobile after selection
    if (window.innerWidth <= 768) {
      setIsSidebarOpen(false);
    }
  };

  // Delete chat
  const deleteChat = (chatId, e) => {
    e.stopPropagation();
    const updatedChats = chats.filter(chat => chat.id !== chatId);
    setChats(updatedChats);
    localStorage.setItem('chatbot_chats', JSON.stringify(updatedChats));

    if (currentChatId === chatId) {
      if (updatedChats.length > 0) {
        selectChat(updatedChats[0].id);
      } else {
        createNewChat();
      }
    }
  };

  // Clear all chats
  const clearAllChats = () => {
    if (window.confirm('Are you sure you want to delete all chats?')) {
      setChats([]);
      setMessages([]);
      setCurrentChatId(null);
      localStorage.setItem('chatbot_chats', JSON.stringify([]));
      createNewChat();
    }
  };

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  return (
    <div className="chatbot-container">
      {/* Mobile Header with Toggle */}
      <div className="mobile-header">
        <button className="menu-btn" onClick={toggleSidebar}>
          ☰
        </button>
        <span className="mobile-title">AI Assistant</span>
        <button className="new-chat-btn-mobile" onClick={createNewChat}>
          ➕
        </button>
      </div>

      {/* Left Sidebar - Chat History */}
      <div className={`chatbot-sidebar ${isSidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <h2>Chat History</h2>
          <button className="new-chat-btn" onClick={createNewChat} title="New Chat">
            ➕
          </button>
          <button className="close-sidebar-btn" onClick={toggleSidebar}>✕</button>
        </div>

        <div className="chats-list">
          {chats.length === 0 ? (
            <p className="no-chats">No chats yet</p>
          ) : (
            chats.map(chat => (
              <div
                key={chat.id}
                className={`chat-item ${currentChatId === chat.id ? 'active' : ''}`}
                onClick={() => selectChat(chat.id)}
              >
                <div className="chat-item-content">
                  <p className="chat-title">{chat.title || 'New Chat'}</p>
                  <p className="chat-date">{chat.createdAt}</p>
                </div>
                <button
                  className="delete-chat-btn"
                  onClick={(e) => deleteChat(chat.id, e)}
                  title="Delete chat"
                >
                  🗑️
                </button>
              </div>
            ))
          )}
        </div>

        <button className="clear-all-btn" onClick={clearAllChats}>
          Clear All Chats
        </button>
      </div>

      {/* Sidebar Overlay for Mobile */}
      {isSidebarOpen && <div className="sidebar-overlay" onClick={() => setIsSidebarOpen(false)}></div>}

      {/* Right Main Chat Interface */}
      <div className="chatbot-main">
        {/* Messages Area */}
        <div className="messages-container" ref={messagesContainerRef}>
          {messages.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">💬</div>
              <h3>No messages yet</h3>
              <p>Start a conversation with the AI assistant</p>
            </div>
          ) : (
            <div className="messages-list">
              {messages.map(msg => (
                <div key={msg.id} className={`message ${msg.sender}`}>
                  <div className="message-avatar">
                    {msg.sender === 'user' ? '👤' : '🤖'}
                  </div>
                  <div className="message-content">
                    {msg.sender === 'bot' ? (
                      <div className="message-text markdown-content">
                        <ReactMarkdown>{msg.text}</ReactMarkdown>
                      </div>
                    ) : (
                      <p className="message-text">{msg.text}</p>
                    )}
                    <span className="message-time">{msg.timestamp}</span>
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="message bot">
                  <div className="message-avatar">🤖</div>
                  <div className="message-content">
                    <div className="typing-indicator">
                      <span></span>
                      <span></span>
                      <span></span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="input-container">
          <div className="input-wrapper">
            <input
              type="text"
              placeholder="Type your message..."
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
              disabled={isLoading}
              className="message-input"
            />
            <button
              onClick={handleSendMessage}
              disabled={isLoading || !inputValue.trim()}
              className="send-btn"
              title="Send message"
            >
              ➤
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatBot;
