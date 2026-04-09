import React, { useState } from 'react';
import Topbar from "../../components/topbar/Topbar";
import './crearComunidad.css';
import { uploadImageToCloudinary } from "../../api";
import { useNavigate } from "react-router-dom";

export default function CrearComunidad() {
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [prompt, setPrompt] = useState('');
    const [generatedImage, setGeneratedImage] = useState('');
    const [loadingImage, setLoadingImage] = useState(false);
    const [tipoComunidad, setTipoComunidad] = useState('public');
    const [codigoInvitacion, setCodigoInvitacion] = useState('');
    const [mostrarCodigo, setMostrarCodigo] = useState(false);
    const userId = localStorage.getItem('userId');
    const navigate = useNavigate();

    const handleGenerateImage = async (e) => {
        e.preventDefault();
        setLoadingImage(true);

        try {
            const response = await fetch('http://localhost:5000/openai', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ prompt }),
            });

            if (!response.ok) {
                throw new Error('Error al generar la imagen');
            }

            const data = await response.json();
            setGeneratedImage(data.image);
        } catch (error) {
            console.error(error);
        }
        setLoadingImage(false);
    };

    const generarCodigoInvitacion = () => {
        const codigo = Math.random().toString(36).substr(2, 8).toUpperCase();
        setCodigoInvitacion(codigo);
    };

    const handleTipoComunidadChange = (event) => {
        const tipo = event.target.value;
        setTipoComunidad(tipo);
        if (tipo === 'private') {
            setMostrarCodigo(true);
        } else {
            setMostrarCodigo(false);
            setCodigoInvitacion('');
        }
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        let imgCloud = '';

        if (generatedImage) {
            try {
                imgCloud = await uploadImageToCloudinary(generatedImage);
            } catch (error) {
                console.error('Error uploading image:', error);
                return;
            }
        }

        const communityData = {
            name,
            description,
            privacity: tipoComunidad,
            code: tipoComunidad === 'private' ? codigoInvitacion : "",
            imageUrl: imgCloud,
            userId,
            members: [userId],
            moderators: [userId],
        };

        try {
            const response = await fetch('http://localhost:5000/api/communities/create', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`,
                },
                body: JSON.stringify(communityData),
            });

            if (!response.ok) {
                throw new Error('Error al crear la comunidad');
            }

            const data = await response.json();
            console.log('Community created:', data);
            navigate(`/community/${data._id}`);
        } catch (error) {
            console.error('Error al crear la comunidad:', error);
        }
    };

    return (
        <>
            <Topbar />
            <div className='feed-Editar' id="animar">
                <div className='createContainer'>
                    <h2 className='titulo'>Crear Comunidad</h2>
                    <form className='createForm' onSubmit={handleSubmit} id="animar">
                        <div className='formGroup'>
                            <label htmlFor='name'>Nombre:</label>
                            <input
                                type='text'
                                id='name'
                                placeholder='Escribe el nombre de tu Comunidad'
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                            />
                        </div>
                        <div className='formGroup'>
                            <label htmlFor='description'>Descripción:</label>
                            <textarea
                                id='description'
                                placeholder='Escribe una descripción'
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                required
                            />
                        </div>

                        <div className='profileCard'>
                            <div className='profileCard__infoContainer'>
                                <h2 className='profileCard__title'>Generar imagen</h2>
                                <p className='profileCard__subtitle'>Generar prompt</p>
                                <div className='profileCard__flexContainer'>
                                    <div className='profileCard__inputContainer'>
                                        <input
                                            type='text'
                                            className='profileCard__input'
                                            placeholder='Introduce tu prompt aquí'
                                            onChange={(e) => setPrompt(e.target.value)}
                                            value={prompt}
                                        />
                                        <button className='profileCard__button' onClick={handleGenerateImage}>
                                            {loadingImage ? 'Generando...' : 'Generar'}
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <div className='profileCard__imageContainer'>
                                <img
                                    src={generatedImage || 'https://png.pngtree.com/png-clipart/20230927/original/pngtree-circle-with-empty-set-symbol-png-image_13140778.png'}
                                    alt='Imagen generada'
                                    className='profileCard__image'
                                />
                            </div>
                        </div>

                        <div className='card'>
                            <h3 className='titulo'>Privacidad de la Comunidad</h3>
                            <label>
                                <input
                                    type="radio"
                                    name="communityType"
                                    value="public"
                                    checked={tipoComunidad === 'public'}
                                    onChange={handleTipoComunidadChange}
                                />
                                Pública
                            </label>
                            <label>
                                <input
                                    type="radio"
                                    name="communityType"
                                    value="private"
                                    checked={tipoComunidad === 'private'}
                                    onChange={handleTipoComunidadChange}
                                />
                                Privada
                            </label>
                        </div>

                        {mostrarCodigo && (
                            <div className={`fade-section ${mostrarCodigo ? 'visible' : 'hidden'}`}>
                                <div className='card'>
                                    <div className='cardCodigo'>
                                        <input
                                            type="text"
                                            id="invitationCode"
                                            name="invitationCode"
                                            value={codigoInvitacion}
                                            placeholder="Generar código de invitación"
                                            readOnly
                                        />
                                        <button type="button" className='profileCard__button' onClick={generarCodigoInvitacion}>
                                            Generar Código
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className='boton'>
                            <button type='submit' className='btn-submit'>Crear Comunidad</button>
                        </div>
                    </form>
                </div>
            </div>
        </>
    );
}
