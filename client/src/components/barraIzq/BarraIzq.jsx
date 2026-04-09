import "./barraIzq.css";
import { Link } from "react-router-dom";
import { fetchCommunities } from '../../api';
import React, { useEffect, useState } from 'react';
import { io } from "socket.io-client";

export default function BarraIzq() {
  const [communities, setCommunities] = useState([]);
  const [showAll, setShowAll] = useState(false);
  const userId = localStorage.getItem('userId');
  const socket = React.useRef(null);

  useEffect(() => {
    const loadCommunities = async () => {
      try {
        const data = await fetchCommunities(userId);
        setCommunities(data);
      } catch (error) {
        console.error('Error loading communities:', error);
      }
    };

    loadCommunities();

    // Configuración del socket
    socket.current = io("http://localhost:5000");

    // Escuchar el evento de nueva comunidad creada
    socket.current.on("newCommunity", (newCommunity) => {
      setCommunities((prev) => [newCommunity, ...prev]); // Agregar la nueva comunidad al inicio
    });

    return () => {
      if (socket.current) {
        socket.current.disconnect(); // Desconectar el socket al desmontar el componente
      }
    };
  }, [userId]);

  // Comunidades visibles (máximo 5 si no se ha expandido la lista)
  const visibleCommunities = showAll ? communities : communities.slice(0, 5);

  return (
    <div className="sidebar">
      <div className="sidebarWrapper">
        <h4 className="barraDerTitulo">Comunidades</h4>

        <Link to="/crear-comunidad">
          <button className="crear-comunidad" id="prompt-hover">+ CREAR COMUNIDAD</button>
        </Link>

        <hr className="sidebarHr" />

        <ul className="sidebarList">
          {visibleCommunities.map((community) => (
            <li key={community._id}>
              <Link to={`/community/${community._id}`} style={{ textDecoration: "none" }} className="lista">
                <span className="sidebarListItem">
                  {community.imageUrl ? (
                    <img src={community.imageUrl} alt="" className="sidebarImg" />
                  ) : (
                    <img
                      src="https://res.cloudinary.com/diyginpmf/image/upload/v1731578753/noAvatar_squuux.png"
                      alt=""
                      className="sidebarImg"
                    />
                  )}
                  {community.name}
                </span>
              </Link>
            </li>
          ))}
        </ul>

        {communities.length > 5 && (
          <button className="sidebarButton" id="prompt-hover" onClick={() => setShowAll(!showAll)}>
            {showAll ? "Mostrar menos" : "Mostrar más"}
          </button>
        )}

        <hr className="sidebarHr" />
      </div>
    </div>
  );
}
