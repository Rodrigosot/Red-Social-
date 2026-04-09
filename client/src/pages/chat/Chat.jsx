import React, { useState } from 'react';
import UserList from './UsersList';
import Topbar from '../../components/topbar/Topbar';
import Login from '../../pages/login/Login';
import ChatWindow from '../../components/chatWindow/ChatWindow';

import './Chat.css';

export default function Chat() {
    const [selectedUser, setSelectedUser] = useState(null);
    const token = localStorage.getItem('token');

  return (<>
      {token ? (
        <>
        <Topbar />
        <div className="chat-container">
          <UserList onSelectUser={setSelectedUser} />
          {selectedUser ? (
            <ChatWindow selectedUser={selectedUser} />
          ) : (
            <div className="select-user-message">Selecciona un usuario para iniciar una conversación</div>
          )}
        </div>
        </>
      ) : (
        <Login />
      )}
        </>
    )
}
