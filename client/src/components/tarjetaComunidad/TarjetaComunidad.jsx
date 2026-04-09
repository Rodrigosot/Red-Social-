import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ModalLogin from '../modalLogin/ModalLogin';
import { fetchCommunityById, updateCommunity, deleteCommunity } from '../../api';
import { uploadImageToCloudinary } from "../../api";
import './tarjetaComunidad.css';

const TarjetaComunidad = ({ community: communityProp }) => {
	const [community, setCommunity] = useState(communityProp || null);
	const [showModal, setShowModal] = useState(false);
	const [showEditModal, setShowEditModal] = useState(false);
	const [isCreator, setIsCreator] = useState(false);
	const [editData, setEditData] = useState({ name: '', description: '', imageUrl: '' });
	const navigate = useNavigate();
	const { id } = useParams();
	const [prompt, setPrompt] = useState('');
	const [generatedImage, setGeneratedImage] = useState('');
    const [loadingImage, setLoadingImage] = useState(false);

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

	// Fetch community data if not provided via props
	const loadCommunity = useCallback(async () => {
		if (communityProp) {
			try {
				const communityData = await fetchCommunityById(id);
				setCommunity(communityData);

				// Verificar si el usuario logueado es el creador
				const userId = localStorage.getItem('userId');
				if (communityData.creator._id === userId) {
					setIsCreator(true);
				}
			} catch (error) {
				console.error('Error loading community:', error);
			}
		}
	}, [id, communityProp]);

	useEffect(() => {
		loadCommunity();
	}, [loadCommunity]);

	const handleEditClick = () => {
		setEditData({
			name: community.name,
			description: community.description,
			imageUrl: community.imageUrl || '',
		});
		setShowEditModal(true);
	};

	const handleEditSubmit = async (e) => {
		e.preventDefault();
		let imgCloud = editData.imageUrl;
	
		if (generatedImage) {
			try {
				imgCloud = await uploadImageToCloudinary(generatedImage);
			} catch (error) {
				console.error('Error uploading image:', error);
				alert('Error al subir la imagen.');
				return;
			}
		}
	
		try {
			const updatedCommunity = await updateCommunity(id, {
				...editData,
				imageUrl: imgCloud,
			});
			setCommunity(updatedCommunity);
			setShowEditModal(false);
			loadCommunity();
		} catch (error) {
			console.error('Error updating community:', error);
			alert('Error al actualizar la comunidad.');
		}
	};
	
	const handleDelete = async () => {
		if (window.confirm('¿Estás seguro de que deseas eliminar esta comunidad? Esta acción no se puede deshacer.')) {
			try {
				await deleteCommunity(id);
				alert('Comunidad eliminada exitosamente');
				navigate('/'); // Redirige al usuario a la lista de comunidades
			} catch (error) {
				console.error('Error deleting community:', error);
				alert('Error al eliminar la comunidad.');
			}
		}
	};

	if (!community) {
		return <div>Loading community data...</div>;
	}

	return (
		<>
			<div className="mainWrapper">
				<div className="headerBanner"></div>
				<div className="headerContainer">
					<div className="headerContent">
						<div className="containerFlex">
							<div className="profileImageWrapper">
								{community.imageUrl && (
									<img src={community.imageUrl} alt={community.name} style={{ maxWidth: '100%' }} />
								)}
							</div>
							<div className="headerText">
								<div className="containerFlex">
									<h1 className="titleText">{community.name}</h1>
								</div>
								<h5 className="subText">{community.description}</h5>
							</div>
						</div>
						{/* Botones de Editar y Eliminar visibles solo para el creador */}
						{isCreator ? (
							<div className="actionButtons">
								<button className="editButton" onClick={handleEditClick}>
									Editar
								</button>
								<button className="deleteButton" onClick={handleDelete}>
									Eliminar
								</button>
							</div>
						) : ( null )}
					</div>
				</div>
			</div>
			{showEditModal && (
				<div className="modal">
					<div className="modalContent">
						<h2>Editar Comunidad</h2>
						<form onSubmit={handleEditSubmit}>
							<div className="formGroup">
								<label htmlFor="name">Nombre:</label>
								<input
									type="text"
									id="name"
									value={editData.name}
									onChange={(e) => setEditData({ ...editData, name: e.target.value })}
								/>
							</div>
							<div className="formGroup">
								<label htmlFor="description">Descripción:</label>
								<textarea
									id="description"
									value={editData.description}
									onChange={(e) => setEditData({ ...editData, description: e.target.value })}
								/>
							</div>
							<div className="formGroup">
								<label htmlFor="imageUrl">Generar imagen</label>
								<input
									type="text"
									className="profileCard__input"
									placeholder="Introduce tu prompt aquí"
									onChange={(e) => setPrompt(e.target.value)}
									value={prompt}
								/>
								<button
									className="profileCard__button"
									type="button"
									onClick={handleGenerateImage}
									disabled={loadingImage}
								>
									{loadingImage ? 'Generando...' : 'Generar'}
								</button>
								<div className="profileCard__imageContainer">
									<img
										src={generatedImage || editData.imageUrl || 'https://via.placeholder.com/150'}
										alt="Imagen generada o existente"
										className="profileCard__image"
									/>
								</div>
							</div>

							<div className="modalActions">
								<button type="submit" className="saveButton">
									Guardar
								</button>
								<button
									type="button"
									className="cancelButton"
									onClick={() => {
										setShowEditModal(false);
										setPrompt('');
										setGeneratedImage('');
									}}
								>
									Cancelar
								</button>
							</div>
						</form>
					</div>
				</div>
			)}
			{showModal && <ModalLogin onClose={() => setShowModal(false)} />}
		</>
	);
};

export default TarjetaComunidad;
