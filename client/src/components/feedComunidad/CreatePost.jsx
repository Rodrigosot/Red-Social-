import "../compartir/compartir.css"
import PermMediaIcon from '@mui/icons-material/PermMedia';

import React, { useState } from 'react';
import { createPost, uploadImageToCloudinary } from '../../api';

const CrearPost = ({ communityId, onPostCreated }) => {
    const [newPost, setNewPost] = useState({ title: '', content: '', image: null });
    const [imagePreview, setImagePreview] = useState(null); // Para mostrar la vista previa de la imagen

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setNewPost({ ...newPost, [name]: value });
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setNewPost({ ...newPost, image: file }); // Guarda el archivo de la imagen en el estado
            setImagePreview(URL.createObjectURL(file)); // Crea una URL para la vista previa
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const userId = localStorage.getItem('userId'); // Obtener el ID del usuario
        let imageUrl = '';

        // Si hay una imagen, sube a Cloudinary
        if (newPost.image) {
            try {
                imageUrl = await uploadImageToCloudinary(newPost.image);
            } catch (error) {
                console.error('Error uploading image:', error);
                return; // Detén el proceso si hay un error
            }
        }

        try {
            const createdPost = await createPost({
                title: newPost.title,
                content: newPost.content,
                community: communityId, // ID de la comunidad
                createdBy: userId,
                image: imageUrl.secure_url // Asegúrate de que esto sea la URL de la imagen
            });
            onPostCreated(createdPost); // Asegúrate de pasar el post creado completo
            // Limpiar el formulario y la vista previa
            setNewPost({ title: '', content: '', image: null });
            setImagePreview(null); // Limpiar la vista previa de la imagen
        } catch (error) {
            console.error('Error creating post:', error);
        }
    };

    return (
        <div className="compartir" id="animar">
            <div className="contenedorCompartir">
                <div className="compartirContenedor">
                    <form onSubmit={handleSubmit} >
                        <div className="compartirParteSuperior">
                            {/*<img className="compartirFotoPerfil" src="/assets/person/1.jpg" alt="" />*/}
                            <input
                            className="compartirInput" id="prompt-hover"
                                type="text"
                                name="title"
                                placeholder="Título"
                                value={newPost.title}
                                onChange={handleInputChange}
                                required
                            />
                            <textarea
                            className="compartirInput" id="prompt-hover"
                                name="content"
                                placeholder="Contenido"
                                value={newPost.content}
                                onChange={handleInputChange}
                                required
                            />
                            {imagePreview && <img src={imagePreview} alt="Vista previa" style={{ width: '100%', maxHeight: '300px', objectFit: 'cover' }} />} {/* Vista previa de la imagen */}
                        </div>
                        <hr className="compartirSeparador" />
                        <div className="compartirParteInferior">
                            <div className="compartirOpciones">
                                <div className="compartirOpcion" id="prompt-hover" onClick={() => document.getElementById('fileInput').click()}>
                                    <PermMediaIcon htmlColor="tomato" className="compartirIcono" />
                                    <span className="compartirTextoOpcion">Foto o Video</span>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={handleImageChange} // Manejar el cambio de archivo
                                        id="fileInput"
                                        style={{ display: 'none' }} // Ocultar el input de archivo
                                    />
                                </div>
                            </div>
                            <button type="submit" className="compartirBoton" id="prompt-hover">PUBLICAR</button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default CrearPost;
