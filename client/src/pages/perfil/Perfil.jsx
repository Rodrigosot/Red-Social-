import React, { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { io } from "socket.io-client"; // Importamos socket.io-client
import Topbar from "../../components/topbar/Topbar";
import BarraIzq from "../../components/barraIzq/BarraIzq";
import Feed from "../../components/feed/Feed";
import BarraDer from "../../components/barraDer/BarraDer";
import "./perfil.css";

// Establecemos la conexión con el servidor de Socket.IO
const socket = io("http://localhost:5000");

const Perfil = () => {
  const [_id, set_id] = useState("");
  const [userName, setUserName] = useState("");
  const [name, setName] = useState("");
  const [lastname, setLastname] = useState("");
  const [description, setDescription] = useState("");
  const [profileImage, setProfileImage] = useState("");
  const [coverImage, setCoverImage] = useState("");
  const { userId } = useParams(); // ID del usuario de la URL
  const loggedUserId = localStorage.getItem("userId"); // ID del usuario logueado
  const [isFollowing, setIsFollowing] = useState(false); // Estado para seguir

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        // Llama a la API con el userId de la URL
        const response = await fetch(`http://localhost:5000/api/users/${userId}`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        });

        if (!response.ok) {
          throw new Error("Error fetching user data");
        }

        const userData = await response.json();

        // Actualiza los estados con los datos del usuario
        set_id(userData._id);
        setUserName(userData.username);
        setName(userData.name);
        setLastname(userData.lastname);
        setDescription(userData.description);
        setProfileImage(userData.profilePicture || "/assets/person/noAvatar.png");
        setCoverImage(userData.coverPicture || "/assets/post/fantasia.jpg");

        const isAlreadyFollowing = userData.followers.includes(loggedUserId);
        setIsFollowing(isAlreadyFollowing);
      } catch (error) {
        console.error("Error fetching user data:", error);
      }
    };

    fetchUserData();
  }, [userId, loggedUserId]);

  // Verificar si el perfil que se está viendo es el propio perfil
  const isOwnProfile = loggedUserId === userId;

  // Función para seguir al usuario
  const followUser = async () => {
    try {
      // Emitir el evento de seguir al servidor con Socket.IO
      socket.emit("followUser", {
        followerId: loggedUserId,
        followedId: _id,
        content: "te ha seguido",
      });

      // Llama a la API para actualizar la base de datos
      const response = await fetch(`http://localhost:5000/api/users/follow/${_id}/${loggedUserId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`);
      }

      setIsFollowing(true);
      console.log("Usuario seguido con éxito");
    } catch (error) {
      console.error("Error al seguir al usuario:", error);
    }
  };

  // Función para dejar de seguir al usuario
  const unfollowUser = async () => {
    try {
      // Emitir el evento de dejar de seguir al servidor con Socket.IO
      socket.emit("followUser", {
        followerId: loggedUserId,
        followedId: _id,
        content: "te ha dejado de seguir",
      });

      // Llama a la API para actualizar la base de datos
      const response = await fetch(`http://localhost:5000/api/users/unfollow/${_id}/${loggedUserId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`);
      }

      setIsFollowing(false);
      console.log("Usuario dejado de seguir con éxito");
    } catch (error) {
      console.error("Error al dejar de seguir al usuario:", error);
    }
  };

  return (
    <>
      <Topbar />
      <div className="perfil">
        <BarraIzq />
        <div className="perfilRight">
          <div className="perfilRightTop">
            <div className="profileCover">
              <img className="perfilCoverImg" src={coverImage} alt="Imagen de portada" />
              <img className="perfilUserImg" src={profileImage} alt="Imagen de perfil" />
            </div>
            <div className="perfilInfo">
              <h4 className="perfilInfoName">{userName}</h4>
              <h2 className="perfilInfoDesc">{name} {lastname}</h2>
              <span className="perfilInfoDesc">{description}</span>
              {/* Solo mostrar el botón de editar si es el perfil del usuario logueado */}
              {isOwnProfile ? (
                <Link to="/editar-perfil">
                  <button className="editProfileButton">Editar Perfil</button>
                </Link>
              ) : (
                <button
                  className="editProfileButton"
                  onClick={isFollowing ? unfollowUser : followUser} // Cambia la acción dependiendo de si ya sigues o no
                >
                  {isFollowing ? "Dejar de seguir" : "Seguir"} {/* Cambia el texto del botón */}
                </button>
              )}
            </div>
          </div>
          <div className="perfilRightBottom">
            <Feed />
            {isOwnProfile && <BarraDer perfil />}
          </div>
        </div>
      </div>
    </>
  );
}

export default Perfil;
