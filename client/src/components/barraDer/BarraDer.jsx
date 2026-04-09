import "./barraDer.css";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function BarraDer() {
  const [followingUsers, setFollowingUsers] = useState([]);
  const navigate = useNavigate();
  const userId = localStorage.getItem("userId");

  // Cargar la lista de usuarios que sigue el usuario logueado
  useEffect(() => {
    const fetchFollowingUsers = async () => {
      try {
        const response = await fetch(`/api/users/all/${userId}`);
        if (response.ok) {
          const data = await response.json();
          setFollowingUsers(data);
        } else {
          console.error("Error al obtener la lista de usuarios seguidos");
        }
      } catch (error) {
        console.error("Error de red:", error);
      }
    };

    fetchFollowingUsers();
  }, [userId]);

  // Manejar redirección al perfil del usuario
  const handleUserClick = (userId) => {
    window.scrollTo(0, 0);
    navigate(`/perfil/${userId}`);
  };

  return (
    <div className="barraDer">
      <div className="barraContenedor">
        <h4 className="barraDerTitulo">Usuarios que sigues</h4>
        <ul className="barraDerLista">
          {followingUsers.map((user) => (
            <li
              className="barraDerAmigo"
              key={user._id}
              onClick={() => handleUserClick(user._id)}
            >
              <div className="barraDerImgPerfilCont">
                <img
                  className="barraDerProfImg"
                  src={user.profilePicture || "https://res.cloudinary.com/diyginpmf/image/upload/v1731578753/noAvatar_squuux.png"}
                  alt={`${user.username}'s profile`}
                />
              </div>
              <span className="barraDerUsuario">{user.username}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
