import "./post.css";
import MoreVertIcon from '@mui/icons-material/MoreVert';
import React, { useState } from 'react';

import {Link} from "react-router-dom";

export default function Post() {
    const [mostrarFormulario, setMostrarFormulario] = useState(false);
    const toggleFormulario = () => {
        setMostrarFormulario(!mostrarFormulario); }
  return (
    <>
    <div className="post" id="animar">
        <div className="postContenedor">
            <div className="postTop">
                <div className="postTopIzq">
                    <Link to="/perfil" className="foto">
                        <img src="/assets/person/1.jpg" alt="" className="postImgPerfil" />
                    </Link>
                    <span className="postUsuario">Gerardo</span>
                    <span className="postFecha">10 mins ago</span>
                </div>
                <div className="postTopDer">
                    <MoreVertIcon/>
                </div>
            </div>
            <div className="postCentro">
                <span className="postTexto">Hola, este es mi primer post</span>
                <img src="/assets/post/fantasia.jpg" alt="" className="postImg"/>
            </div>
            <div className="postBottom">
                <div className="postBottomIzq">
                    <img src="/assets/upIcon.png" alt="" className="likeIcon" />
                    <img src="/assets/downIcon.png" alt="" className="likeIcon" />
                    <span className="postContador">32</span>
                </div>
                <div className="postBottomDer">{/*
                    <span className="postComentario">9 Comentarios</span> */}
                    <button id="toggleBtn" onClick={toggleFormulario}>
                        {mostrarFormulario ? 'Ocultar Comentario' : 'Crear Comentario'}
                    </button>
                </div>
            </div>
        </div>
        {mostrarFormulario && (
            <div id="formContainer" class="form-visible ">
                <form class="commentForm">
                    <label for="name">Agregar Comentario:</label>
                    <textarea id="comentario" rows="3"/>
                    <button type="submit">Comentar</button>
                </form>
            </div>
        )}
    </div>
    </>
  )
}
