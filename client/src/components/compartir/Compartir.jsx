import "./compartir.css"
import React, { useState } from 'react'
import { createPostWithoutCommunity, uploadImageToCloudinary } from "../../api";

import PermMediaIcon from '@mui/icons-material/PermMedia';

const Compartir = ({ onPostCreated }) => {
    const [newPost, setNewPost] = useState({ title: '', content: '', image: null, tags: '' }); // Agregar tags al estado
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
        const token = localStorage.getItem('token');
        const userId = localStorage.getItem('userId');

        console.log('usuario:', userId);
        let imageUrl = '';

        // Si hay una imagen, sube a Cloudinary
        if (newPost.image) {
            try {
                imageUrl = await uploadImageToCloudinary(newPost.image);
                console.log('imageUrl:', imageUrl);
            } catch (error) {
                console.error('Error uploading image:', error);
                return; // Detén el proceso si hay un error
            }
        }

        try {
            // Si no se proporcionan etiquetas, usa "publico" como predeterminada
            const tags = newPost.tags.trim() ? newPost.tags.split(',').map(tag => tag.trim()) : ['publico'];

            const createdPost = await createPostWithoutCommunity({
                title: newPost.title,
                content: newPost.content,
                createdBy: userId,
                image: imageUrl,
                tags // Pasar las etiquetas al API
            }, token);

            onPostCreated(createdPost);
            // Restablecer el estado del post y la vista previa de la imagen
            setNewPost({ title: '', content: '', image: null, tags: '' });
            setImagePreview(null);
        } catch (error) {
            console.error('Error creating post without community:', error);
        }
    };

    return (
        <div className="compartir" id="animar">
            <div className="contenedorCompartir">
                <div className="compartirContenedor">
                    <form onSubmit={handleSubmit}>
                        <div className="compartirParteSuperior">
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
                            <input
                                className="compartirInput" id="prompt-hover"
                                type="text"
                                name="tags"
                                placeholder="Etiquetas (separadas por comas)"
                                value={newPost.tags}
                                onChange={handleInputChange}
                            />
                            {imagePreview && <img src={imagePreview} alt="Vista previa" style={{ width: '100%', maxHeight: '300px', objectFit: 'cover' }} />}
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
                                        onChange={handleImageChange}
                                        id="fileInput"
                                        style={{ display: 'none' }}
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

export default Compartir;
