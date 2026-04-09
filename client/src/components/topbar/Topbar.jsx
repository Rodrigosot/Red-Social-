import "./topbar.css";
import SearchIcon from '@mui/icons-material/Search';
import ChatIcon from '@mui/icons-material/Chat';
import NotificationsIcon from '@mui/icons-material/Notifications';

import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { io } from "socket.io-client";

export default function Topbar({ setSearchTerm }) {
  const [profilePicture, setProfilePicture] = useState(null);
  const [user, setUser] = useState(null);
  const [username, setUsername] = useState("");
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0); 
  const [showDropdown, setShowDropdown] = useState(false);
  const socket = React.useRef(null);
  const [searchInput, setSearchInput] = useState("");

  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const userId = localStorage.getItem('userId');

  const handleSearchChange = (e) => {
    setSearchInput(e.target.value);
  };

  const handleSearchSubmit = () => {
    setSearchTerm(searchInput); // Actualizar el término de búsqueda en el padre
  };

  // Cargar notificaciones al abrir el dropdown
  const fetchAllNotifications = async () => {
    try {
      const response = await fetch(`http://localhost:5000/api/notifications/${userId}`);
      if (response.ok) {
        const data = await response.json();
        setNotifications(data); // Actualizar el estado con las notificaciones
        setUnreadCount(data.filter((n) => !n.read).length); // Contar solo las no leídas
      } else {
        console.error("No se pudieron cargar las notificaciones");
      }
    } catch (error) {
      console.error("Error al cargar las notificaciones:", error);
    }
  };

  const toggleDropdown = () => {
    if (!showDropdown) {
      fetchAllNotifications(); // Cargar notificaciones si se abre el dropdown
    }
    setShowDropdown((prev) => !prev);
  };

  // Configuración de WebSocket
  useEffect(() => {
    if (token) {
      const decodedUser = JSON.parse(atob(token.split('.')[1]));
      setUser(decodedUser);
      localStorage.setItem('userId', decodedUser.userId);
    }

    if (userId) {
      socket.current = io("http://localhost:5000");

      socket.current.emit("join", userId);

      socket.current.on("receiveNotification", async (notification) => {
        try {
          const response = await fetch(`http://localhost:5000/api/users/getUsername/${notification.senderId}`);

          if (response.ok) {
            const data = await response.json();
            const enhancedNotification = {
              ...notification,
              senderUsername: data.username,
            };
            setNotifications((prev) => [...prev, enhancedNotification]);
            setUnreadCount((prev) => prev + 1); // Incrementar el conteo de notificaciones no leídas
          } else {
            console.error("No se pudo obtener el username del remitente");
          }
        } catch (error) {
          console.error("Error al obtener el username del remitente:", error);
        }
      });
      fetchAllNotifications();
      return () => socket.current.disconnect();
    }
  }, [userId]);

  // Actualizar la imagen de perfil
  useEffect(() => {
    if (token) {
      const decodedUser = JSON.parse(atob(token.split('.')[1]));
      setUser(decodedUser);
      localStorage.setItem('userId', decodedUser.userId);
    }

    const fetchUserProfile = async () => {
      try {
        const response = await fetch(`http://localhost:5000/api/users/profile/${userId}`);
        if (!response.ok) {
          throw new Error('Error al obtener los datos del perfil');
        }
        const data = await response.json();
        setProfilePicture(data.profilePicture);
        setUsername(data.username);
      } catch (error) {
        console.error(error);
      }
    };

    if (userId) fetchUserProfile();
  }, [userId]);

  const markAllAsRead = async () => {
    try {
      // Hacer la solicitud PUT para marcar todas las notificaciones como leídas
      const response = await fetch(`http://localhost:5000/api/notifications/markAllRead/${userId}`, {
        method: 'PUT',
      });

      if (response.ok) {
        // Actualizamos el estado de las notificaciones en el frontend
        setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
        setUnreadCount(0); // Restablecer el conteo de no leídas
        fetchAllNotifications(); // Recargar las notificaciones
      } else {
        console.error('Error al marcar las notificaciones como leídas');
      }
    } catch (error) {
      console.error('Error al marcar las notificaciones como leídas', error);
    }
  };

  const markNotificationAsRead = async (notificationId) => {
    console.log("Id de la notificación", notificationId);
  
    try {
      // Enviar solicitud PUT al backend para marcar la notificación como leída
      const response = await fetch(`http://localhost:5000/api/notifications/markAsRead/${notificationId}`, {
        method: 'PUT',
      });
  
      if (response.ok) {
        const updatedNotification = await response.json();
  
        // Actualizar las notificaciones en el frontend
        setNotifications((prev) =>
          prev.map((notification) =>
            notification._id === notificationId ? { ...notification, read: true } : notification
          )
        );
        setUnreadCount((prev) => prev - 1); // Decrementar el contador de notificaciones no leídas
      } else {
        console.error('Error al marcar la notificación como leída');
      }
    } catch (error) {
      console.error('Error al marcar la notificación como leída', error);
    }
  };

  return (
    <div className="topbarContainer">
      <div className="topbarLeft">
        <Link to="/" style={{ textDecoration: "none" }}>
          <span className="logo">AGORA</span>
        </Link>
      </div>
      <div className="topbarCenter">
        <div className="searchbar" id="prompt-hover">
          <SearchIcon className="searchIcon" />
          <input
            placeholder="Buscar un post o tópico en especial"
            className="searchInput"
            value={searchInput}
            onChange={handleSearchChange}
          />
          <button className="searchButton" onClick={handleSearchSubmit}>
            Buscar
          </button>
        </div>
      </div>
      <div className="topbarRight">
        {user ? (
          <>
            <div className="topbarIcons">
              <div className="topbarIconItem" id="prompt-hover" onClick={toggleDropdown}>
                <NotificationsIcon />
                {unreadCount > 0 && (
                  <span className="topbarIconBadge">
                    {unreadCount}
                  </span>
                )}
                {showDropdown && (
                  <div className="notificationsDropdown">
                    <ul>
                      {notifications.length > 0 ? (
                        notifications.map((notification, index) => (
                          <li
                            key={index}
                            className={`notificacion ${notification.read ? "leida" : "noLeida"}`}
                          >
                            <Link to={`/perfil/${notification.sender}`} style={{ textDecoration: "none" }} onClick={() => markNotificationAsRead(notification._id)} 
                            >
                              {notification.message}
                            </Link>
                          </li>
                        ))
                      ) : (
                        <li className="notificacion">No tienes notificaciones</li>
                      )}
                    </ul>
                    {notifications.length > 0 && (
                      <div className="dropdownHeader">
                        <span>Notificaciones</span>
                        <button onClick={markAllAsRead} className="markAsReadButton">
                          Marcar como leídas
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
              <div className="topbarIconItem" id="prompt-hover" onClick={() => navigate('/chat')}>
                <ChatIcon />
              </div>
            </div>
            <span className="postFecha">{username}</span>
            <Link to={`/perfil/${userId}`} className="foto">
              <img
                src={
                  profilePicture ||
                  'https://res.cloudinary.com/diyginpmf/image/upload/v1731578753/noAvatar_squuux.png'
                }
                alt="Avatar"
                className="topbarImg"
              />
            </Link>
            <button onClick={() => { localStorage.clear(); setUser(null); navigate('/login'); }} className="btnCerrarSesion">
              Cerrar sesión
            </button>
          </>
        ) : (
          <button onClick={() => navigate('/login')} className="btnCerrarSesion">
            Iniciar sesión
          </button>
        )}
      </div>
    </div>
  );
}
