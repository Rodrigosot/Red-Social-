import React, { useEffect, useState } from 'react';
import axios from 'axios';

import './UsersList.css';

const UserList = ({ onSelectUser }) => {
  const [users, setUsers] = useState([]);
  const userId = localStorage.getItem('userId');
  console.log('userId de UserList:', userId);

  useEffect(() => {
    if (!userId) {
      console.error("userId no está disponible");
      return;
    }

    // Verificar si el userId es válido
    if (userId.length !== 24) { // Asegurarse de que tenga el tamaño de un ObjectId
      console.error('ID de usuario no válido');
      return;
    }

    const fetchUsers = async () => {
      try {
        const response = await axios.get(`http://localhost:5000/api/users/all/${userId}`);      
        setUsers(response.data);          
      } catch (error) {
        console.error('Error al obtener la lista de usuarios', error);
      }
    };

    fetchUsers();
  }, [userId]);

  return (
    <div className="user-list">
      <h3>Usuarios</h3>
      <ul>
        {users.length > 0 ? (
          users.map((user) => (
            <li key={user._id} onClick={() => onSelectUser(user)}>
              {user.username}
            </li>
          ))
        ) : (
          <li>No hay usuarios disponibles</li>
        )}
      </ul>
    </div>
  );
};

export default UserList;
