import React from 'react';
import Navbar from '../../Components/Navbar/Navbar';
import Footer from '../../Components/Footer/Footer';
import ChatBot from '../../Components/Chatbot/ChatBot';
import './ChatBotPage.css';

const ChatBotPage = () => {
  return (
    <>
      <Navbar />
      <div className="chatbot-page-wrapper">
        <ChatBot />
      </div>
      <Footer />
    </>
  );
};

export default ChatBotPage;
