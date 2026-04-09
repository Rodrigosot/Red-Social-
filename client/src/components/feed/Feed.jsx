import React, { useEffect, useState, useCallback } from "react";
import { useLocation, useParams, useNavigate } from "react-router-dom";
import { fetchPostsWithoutCommunity, deletePost, updatePost, createComment } from "../../api";
import { formatDistanceToNow } from "date-fns";
import Compartir from "../compartir/Compartir";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import "./feed.css";

export default function Feed({ searchTerm }) {
  const [postsWithoutCommunity, setPostsWithoutCommunity] = useState([]);
  const [menuVisibility, setMenuVisibility] = useState(null);
  const [editingPost, setEditingPost] = useState(null);
  const [commentContents, setCommentContents] = useState({});
  const [showCommentForm, setShowCommentForm] = useState({});
  const [showComments, setShowComments] = useState({});

  const location = useLocation();
  const { userId } = useParams();
  const idUser = localStorage.getItem("userId");
  const navigate = useNavigate();

  // Función para cargar los posts
  const loadPostsWithoutCommunity = useCallback(async () => {
    try {
      const response = await fetch(
        searchTerm
          ? `http://localhost:5000/api/posts/filter?tag=${encodeURIComponent(searchTerm)}`
          : `http://localhost:5000/api/posts`
      );
      if (!response.ok) throw new Error("Error al obtener publicaciones");
      const posts = await response.json();

      const filteredPosts = userId
        ? posts.filter((post) => post.creator?._id === userId)
        : posts;

      setPostsWithoutCommunity(filteredPosts);
    } catch (error) {
      console.error("Error loading posts:", error);
    }
  }, [userId, searchTerm]);

  // Llamada inicial al cargar o cambiar de ruta
  useEffect(() => {
    loadPostsWithoutCommunity();
  }, [loadPostsWithoutCommunity, location.pathname]);

  const handleProfileClick = (postuserId) => {
    window.scrollTo(0, 0);
    navigate(`/perfil/${postuserId}`);
  };

  const handleDeletePost = async (postId) => {
    try {
      await deletePost(postId, idUser);
      loadPostsWithoutCommunity();
    } catch (error) {
      console.error("Error deleting post:", error);
    }
  };

  const handleEditPost = (postId) => {
    if (editingPost === null) {
      const postToEdit = postsWithoutCommunity.find((post) => post._id === postId);
      setEditingPost(postToEdit);
    } else {
      setEditingPost(null);
    }
  };

  const handleSaveEdit = async () => {
    if (!editingPost) return;
    try {
      const token = localStorage.getItem("token");
      const updatedPost = await updatePost(editingPost._id, editingPost, token);
      setPostsWithoutCommunity((prevPosts) =>
        prevPosts.map((post) =>
          post._id === updatedPost._id ? updatedPost : post
        )
      );
      setEditingPost(null);
      loadPostsWithoutCommunity();
    } catch (error) {
      console.error("Error saving post edit:", error);
    }
  };

  const toggleMenu = (postId) => {
    setMenuVisibility((prevState) => (prevState === postId ? null : postId));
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
    const content = commentContents[postId] || "";
    if (content.trim() === "") return;

    try {
      await createComment(postId, { content, idUser });
      setCommentContents((prev) => ({ ...prev, [postId]: "" }));
      loadPostsWithoutCommunity();
      toggleCommentForm(postId);
      toggleCommentsVisibility(postId);
    } catch (error) {
      console.error("Error creating comment:", error);
    }
  };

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
      loadPostsWithoutCommunity();
    } catch (error) {
      console.error("Error creating reply:", error);
    }
  };


  return (
    <div className="feed">
      <div className="feedWrapper">
        {(location.pathname === "/" || location.pathname === `/perfil/${idUser}`) && (
          <Compartir onPostCreated={loadPostsWithoutCommunity} />
        )}
        <ul>
          {postsWithoutCommunity.map((post) => (
            <div className="post" id="animar" key={post._id}>
              <div className="postContenedor">
                <li>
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
                        {safeFormatDistanceToNow(post.createdAt)}
                      </span>
                    </div>
                    <div
                      className="postTopDer"
                      onClick={() => toggleMenu(post._id)}
                    >
                      <MoreVertIcon />
                    </div>
                  </div>
                  <div
                    className={`postMenu ${
                      menuVisibility === post._id ? "show" : ""
                    }`}
                  >
                    <button onClick={() => handleEditPost(post._id)}>Modificar</button>
                    <button onClick={() => handleDeletePost(post._id)}>Borrar</button>
                  </div>
                  {editingPost && editingPost._id === post._id && (
                    <div className="postEditForm">
                      <input
                        type="text"
                        value={editingPost.title}
                        onChange={(e) =>
                          setEditingPost({ ...editingPost, title: e.target.value })
                        }
                        placeholder="Nuevo título"
                      />
                      <textarea
                        value={editingPost.content}
                        onChange={(e) =>
                          setEditingPost({ ...editingPost, content: e.target.value })
                        }
                        placeholder="Nuevo contenido"
                      />
                      <button onClick={handleSaveEdit}>Guardar cambios</button>
                    </div>
                  )}
                  <div className="postCentro">
                      <h4 className="postTexto">{post.title}</h4>
                      <span className="postTexto">{post.content}</span>
                      {post.image && (
                        <img src={post.image} alt="" style={{ maxWidth: "100%" }} />
                      )}
                      {post.tags && post.tags.length > 0 && (
                        <div className="postTags">
                          {post.tags.map((tag, index) => (
                            <span key={index} className="postTag">
                              #{tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  <div className="Comentar">
                    <button
                      className="toggleCommentButton"
                      onClick={() => toggleCommentForm(post._id)}
                    >
                      {showCommentForm[post._id] ? "Ocultar formulario" : "Comentar"}
                    </button>
                    <button
                      className="toggleCommentButton"
                      onClick={() => toggleCommentsVisibility(post._id)}
                    >
                      {showComments[post._id]
                        ? "Ocultar comentarios"
                        : "Ver comentarios"}
                    </button>
                  </div>
                  <div
                    className={`comentar ${
                      showCommentForm[post._id] ? "show" : "hide"
                    }`}
                    id="formContainer"
                  >
                    <input
                      type="text"
                      className="postComentario"
                      value={commentContents[post._id] || ""}
                      onChange={(e) => handleCommentChange(post._id, e.target.value)}
                      placeholder="Escribe un comentario..."
                    />
                    <button
                      className="btnComentar"
                      onClick={() => handleCommentSubmit(post._id)}
                    >
                      Comentar
                    </button>
                  </div>
                  <div
                    className={`comments ${
                      showComments[post._id] ? "show" : "hide"
                    }`}
                  >
                    {post.comments && post.comments.length > 0 ? (
                      post.comments.map((comment) => (
                        <div key={comment._id} className="commentSection">
                          <div className="commentTop">
                            <img
                              src={
                                comment.creator?.profilePicture ||
                                "/assets/person/noAvatar.png"
                              }
                              alt=""
                              className="postImgPerfil"
                              onClick={() =>
                                handleProfileClick(comment.creator?._id)
                              }
                            />
                          </div>
                          <div className="commentCentro">
                            <span className="commentUsuario">
                              {comment.creator?.username || "Usuario desconocido"}
                            </span>
                            <p>{comment.content}</p>
                            <small>
                              {safeFormatDistanceToNow(comment.createdAt)}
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