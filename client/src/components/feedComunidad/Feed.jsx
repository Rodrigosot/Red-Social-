import './feed.css';
import CrearPost from './CreatePost';
import MoreVertIcon from '@mui/icons-material/MoreVert';

import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchPostsByCommunityId, createComment } from '../../api';
import axios from 'axios';
import { formatDistanceToNow } from 'date-fns';

export default function Feed() {
  const { id } = useParams();
  const [posts, setPosts] = useState([]);
  const [commentContents, setCommentContents] = useState({});
  const [showCommentForm, setShowCommentForm] = useState({});
  const [showComments, setShowComments] = useState({});
  const [mods, setMods] = useState([]);
  const idUser = localStorage.getItem('userId');
  const navigate = useNavigate();

  const fetchPosts = useCallback(async () => {
    try {
      const postsData = await fetchPostsByCommunityId(id);
      setPosts(postsData);
    } catch (error) {
      console.error('Error loading community:', error);
    }
  }, [id]);

  // Fetch moderadores y falta fetch de Creador
  const fetchMods = useCallback(async () => {
    try {
      const response = await fetch(`http://localhost:5000/api/communities/${id}/moderators`);
      if (response.ok) {
        const data = await response.json();
        setMods(data);
      } else {
        console.error('Error fetching moderators:', response.statusText);
      }
    } catch (error) {
      console.error('Error fetching moderators:', error);
    }
  }
  , [id]);

  useEffect(() => {
    fetchPosts();
    fetchMods();
  }, [fetchPosts, fetchMods]);


  const handleDeletePost = async (postId) => {
    const confirmDelete = window.confirm("¿Estás seguro de que deseas eliminar esta publicación?");
    if (!confirmDelete) return;

    const token = localStorage.getItem("token");
    if (!token) {
      alert("No estás autenticado");
      return;
    }

    try {
      await axios.delete(`http://localhost:5000/api/posts/delete/${postId}/${idUser}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      alert("Publicación eliminada exitosamente");
      fetchPosts();
    } catch (error) {
      console.error('Error eliminando publicación:', error);
      alert(error.response?.data || "Error al eliminar la publicación");
    }
  };

  // Verificar si el usuario puede eliminar una publicación
  // El creador de la publicación, los moderadores pueden eliminarla y el Creador
  const canDeletePost = (postCreatorId) => {

    return postCreatorId === idUser || mods.includes(idUser);
  };

  const toggleCommentForm = (postId) => {
    setShowCommentForm((prev) => ({
      ...prev,
      [postId]: !prev[postId],
    }));
  };

  const toggleCommentsVisibility = (postId) => {
    setShowComments((prev) => ({
      ...prev,
      [postId]: !prev[postId],
    }));
  };

  const handleCommentChange = (postId, value) => {
    setCommentContents((prev) => ({
      ...prev,
      [postId]: value,
    }));
  };

  const handleCommentSubmit = async (postId) => {
    const content = commentContents[postId] || '';
    if (content.trim() === '') return;

    try {
      await createComment(postId, { content, idUser });
      setCommentContents((prev) => ({ ...prev, [postId]: '' }));
      fetchPosts();
      toggleCommentForm(postId);
      toggleCommentsVisibility(postId);
    } catch (error) {
      console.error('Error creating comment:', error);
    }
  };

  const handleProfileClick = (postuserId) => {
    window.scrollTo(0, 0);
    navigate(`/perfil/${postuserId}`);
  };

  if (!posts) {
    return <div>Loading...</div>;
  }

  const safeFormatDistanceToNow = (date) => {
    try {
      return formatDistanceToNow(new Date(date), { addSuffix: true });
    } catch {
      return "Fecha inválida";
    }
  };

  //Para respuestas a comentarios
  const handleReplyChange = (commentId, value) => {
    setCommentContents((prev) => ({
      ...prev,
      [commentId]: value,
    }));
  };
  
  const handleReplySubmit = async (commentId) => {
    const content = commentContents[commentId] || "";
    if (content.trim() === "") return;
  
    try {
      const reply = {
        content,
        creator: idUser,
      };
      await fetch(`/api/posts/${commentId}/replies`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(reply),
      });
  
      setCommentContents((prev) => ({ ...prev, [commentId]: "" }));
      fetchPosts();
    } catch (error) {
      console.error("Error creating reply:", error);
    }
  };

  return (
    <div className="feed">
      <div className="feedWrapper">
        <CrearPost communityId={id} onPostCreated={fetchPosts} />
        <ul>
          {posts.map((post) => (
            <div className="post" key={post._id}>
              <div className="postContenedor">
                <li style={{ marginBottom: '20px' }}>
                  <div className="postTop">
                    <div
                      className="postTopIzq"
                      onClick={() => handleProfileClick(post.creator?._id)}
                    >
                      <img
                        className="postImgPerfil"
                        src={
                          post.creator?.profilePicture || "/assets/person/noAvatar.png"
                        }
                        alt=""
                      />
                      <span className="postUsuario">
                        {post.creator?.username || "Usuario desconocido"}
                      </span>
                      <span className="postFecha">
                        {formatDistanceToNow(new Date(post.createdAt), {
                          addSuffix: true,
                        })}
                      </span>
                    </div>
                    <div className="postTopDer">
                      {canDeletePost(post.creator?._id) && (
                        <button
                          className="deleteButton"
                          onClick={() => handleDeletePost(post._id)}
                        >
                          Eliminar
                        </button>
                      )}
                      <MoreVertIcon />
                    </div>
                  </div>
                  <div className="postCentro">
                    <h4 className="postTexto">{post.title}</h4>
                    <span className="postTexto">{post.content}</span>
                    {post.image && <img src={post.image} alt="" style={{ maxWidth: '100%' }} />}
                  </div>
                  <div className="Comentar">
                    <button className="toggleCommentButton" onClick={() => toggleCommentForm(post._id)}>
                      {showCommentForm[post._id] ? 'Ocultar formulario' : 'Comentar'}
                    </button>
                    <button className="toggleCommentButton" onClick={() => toggleCommentsVisibility(post._id)}>
                      {showComments[post._id] ? 'Ocultar comentarios' : 'Ver comentarios'}
                    </button>
                  </div>
                  <div className={`comentar ${showCommentForm[post._id] ? 'show' : 'hide'}`} id="formContainer">
                    <input
                      type="text"
                      className="postComentario"
                      value={commentContents[post._id] || ''}
                      onChange={(e) => handleCommentChange(post._id, e.target.value)}
                      placeholder="Escribe un comentario..."
                    />
                    <button className="btnComentar" onClick={() => handleCommentSubmit(post._id)}>
                      Comentar
                    </button>
                  </div>
                  <div
                    className={`comments ${showComments[post._id] ? 'show' : 'hide'}`}>
                    {post.comments && post.comments.length > 0 ? (
                      post.comments.map((comment) => (
                        <div key={comment._id} className='commentSection'>
                          <div className='commentTop'>
                            <img src={comment.creator?.profilePicture || '/assets/person/noAvatar.png'} alt="" className='postImgPerfil'
                              onClick={() => handleProfileClick(comment.creator?._id)}
                            />
                          </div>
                          <div className="commentCentro">
                            <span className="commentUsuario">{comment.creator?.username || 'Usuario desconocido'}</span>
                            <p>{comment.content}</p>
                            <small>
                              {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
                            </small>

                            <button className="replyButton"
                              onClick={() => toggleCommentForm(comment._id)}
                            >
                              Responder
                            </button>
                            <div className={`replyForm ${showCommentForm[comment._id] ? "show" : "hide"}`}>
                              <input
                                type="text"
                                className="postComentario"
                                value={commentContents[comment._id] || ""}
                                onChange={(e) => handleReplyChange(comment._id, e.target.value)}
                                placeholder="Escribe una respuesta..."
                              />
                              <button className="btnResponder"
                                onClick={() => handleReplySubmit(comment._id)}
                              >
                                Responder
                              </button>
                            
                              <div className="replies">
                                {comment.replies && comment.replies.length > 0 ? (
                                  comment.replies.map((reply) => (
                                    <div key={reply._id} className="commentSection">
                                      <div className="commentTop">
                                        <img
                                          src={
                                            reply.creator?.profilePicture ||
                                            "/assets/person/noAvatar.png"
                                          }
                                          alt=""
                                          className="postImgPerfil"
                                          onClick={() =>
                                            handleProfileClick(reply.creator?._id)
                                          }
                                        />
                                      </div>
                                      <div className="commentCentro">
                                        <span className="replyUsuario">
                                          {reply.creator?.username || "Usuario desconocido"}
                                        </span>
                                        <p>{reply.content}</p>
                                        <small>
                                          {safeFormatDistanceToNow(reply.createdAt)}
                                        </small>
                                      </div>
                                    </div>
                                  ))
                                ) : (
                                  <p>No hay respuestas aún.</p>
                                )}
                              </div>
                            </div>

                          </div>
                        </div>
                      ))
                    ) : (
                      <p>No hay comentarios aún.</p>
                    )}
                  </div>
                </li>
              </div>
            </div>
          ))}
        </ul>
      </div>
    </div>
  );
}
