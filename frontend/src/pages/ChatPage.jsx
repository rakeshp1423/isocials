// src/pages/ChatPage.jsx

import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import useWebSocket from 'react-use-websocket';
import { useAuthStore } from '../store/authStore';
import { ArrowLeft } from 'lucide-react';

export default function ChatPage() {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const { accessToken, user } = useAuthStore();
  const [messageHistory, setMessageHistory] = useState([]);
  const [message, setMessage] = useState('');
  const bottomRef = useRef(null);

  const socketUrl = `ws://127.0.0.1:8000/ws/rooms/${roomId}/?token=${accessToken}`;

  const { sendMessage, lastMessage } = useWebSocket(socketUrl, {
    onOpen: () => console.log('WebSocket connection established.'),
    shouldReconnect: (closeEvent) => true,
  });

  useEffect(() => {
    if (lastMessage !== null) {
      setMessageHistory((prev) => [...prev, JSON.parse(lastMessage.data)]);
    }
  }, [lastMessage]);
  
  useEffect(() => {
    // Scroll to bottom when new messages arrive
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messageHistory]);

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!message.trim()) return;
    sendMessage(JSON.stringify({ message }));
    setMessage('');
  };

  return (
    <div className="flex flex-col h-screen">
       <header className="sticky top-0 z-10 flex items-center p-4 bg-white/80 backdrop-blur-md border-b border-gray-200">
        <button onClick={() => navigate('/rooms')} className="p-2 mr-4 rounded-full hover:bg-gray-200">
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-xl font-bold">Chat Room</h1>
      </header>

      <div className="flex-grow p-4 overflow-y-auto bg-gray-100">
        {messageHistory.map((msg, idx) => (
          <div key={idx} className={`mb-4 flex ${msg.user.id === user.id ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${msg.user.id === user.id ? 'bg-blue-500 text-white' : 'bg-white'}`}>
              <p className="text-sm font-bold">{msg.user.username}</p>
              <p>{msg.content}</p>
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={handleSendMessage} className="flex p-4 bg-white border-t">
        <input 
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Type a message..."
          className="flex-grow px-3 py-2 border rounded-l-md"
        />
        <button type="submit" className="px-4 py-2 font-bold text-white bg-blue-500 rounded-r-md hover:bg-blue-600">
          Send
        </button>
      </form>
    </div>
  );
}