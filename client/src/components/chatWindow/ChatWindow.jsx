import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { formatDistanceToNow } from 'date-fns';
import io from 'socket.io-client';

import './ChatWindow.css';

const socket = io('http://localhost:5000'); // Conectarse al servidor

const ChatWindow = ({ selectedUser }) => {
  const userId = localStorage.getItem('userId');
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (selectedUser) {
      const fetchMessages = async () => {
        try {
          const response = await axios.get(`http://localhost:5000/messages/${userId}/${selectedUser._id}`);
          setMessages(response.data); // Set messages initially
        } catch (error) {
          console.error('Error al obtener los mensajes', error);
        }
      };

      fetchMessages();

      socket.on('newMessage', (message) => {
        if (message.sender === userId || message.receiver === userId) {
          setMessages((prevMessages) => {
            const isMessageAlreadyInList = prevMessages.some(msg => msg._id === message._id);
            if (!isMessageAlreadyInList) {
              return [...prevMessages, message];
            }
            return prevMessages;
          });
        }
      });

      // Escuchar el evento de mensaje eliminado y actualizar la lista
      socket.on('messageDeleted', (messageId) => {
        setMessages((prevMessages) => prevMessages.filter(msg => msg._id !== messageId));
      });

      return () => {
        socket.off('newMessage');
        socket.off('messageDeleted'); // Limpiar el evento cuando el componente se desmonte
      };
    }
  }, [userId, selectedUser]);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const handleSendMessage = async () => {
    if (newMessage.trim() && selectedUser) {
      const messageData = {
        sender: userId,
        receiver: selectedUser._id,
        content: newMessage,
      };

      try {
        const response = await axios.post('http://localhost:5000/messages/send', messageData);
        setNewMessage('');
        socket.emit('sendMessage', response.data);
      } catch (error) {
        console.error('Error al enviar el mensaje', error);
      }
    }
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    
    if (isNaN(date.getTime())) {
      console.warn("Fecha inválida:", timestamp);
      return 'Fecha inválida';
    }

    return formatDistanceToNow(date, { addSuffix: true });
  };

  return (
    <div className="chat-window">
      <h3>Chat con {selectedUser.username}</h3>
      <div className="messages">
        {messages.length === 0 ? (
          <div className="welcome-message">
            <p>Comienza a chatear con {selectedUser.username}...</p>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg._id}
              className={`${msg.sender === userId ? 'sent' : 'received'}`}
            >
              <div className="message-content">
                {msg.content}
                <div className="message-time">
                  {formatTime(msg.timestamp)}
                </div>
              </div>

            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>
      <div className="send-message">
        <input
          type="text"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Escribe un mensaje..."
          className="message-input"
        />
        <button onClick={handleSendMessage}>Enviar</button>
      </div>
    </div>
  );
};

export default ChatWindow;
