import React, { useState, useEffect } from 'react';
import Topbar from '../../components/topbar/Topbar';
import { useNavigate } from 'react-router-dom';
import './Editperfil.css'; // Asegúrate de tener el archivo CSS enlazado
import { uploadImageToCloudinary } from '../../api'; 

export default function Editperfil() {
	const [name, setName] = useState('');
	const [lastname, setLastname] = useState('');
	const [description, setDescription] = useState('');
	const [coverImage, setCoverImage] = useState(null); 
	const [profilePicture, setProfilePicture] = useState(null);
	const [success, setSuccess] = useState(false);
	const [prompt, setPrompt] = useState('');
	const [generatedImage, setGeneratedImage] = useState('');
	const [loadingImage, setLoadingImage] = useState(false);
	const userId = localStorage.getItem('userId');

	const [imagePreview, setImagePreview] = useState(null); // Para mostrar la vista previa de la imagen

	const navigate = useNavigate();

	// Obtener datos del perfil al cargar el componente
	useEffect(() => {
		const fetchUserProfile = async () => {
			try {
				const response = await fetch(`http://localhost:5000/api/users/profile/${userId}`);
				if (!response.ok) {
					throw new Error('Error al obtener los datos del perfil');
				}
				const data = await response.json();
				console.log('data:', data);
				setName(data.name); 
				setLastname(data.lastname);
				setDescription(data.description);
				setProfilePicture(data.profilePicture); 
				setCoverImage(data.coverPicture); 
			} catch (error) {
				console.error(error);
			}
		};

		fetchUserProfile();
	}, [userId]); // El efecto solo se ejecutará cuando el userId cambie

	const handleImageChange = (e) => {
		const file = e.target.files[0];
		if (file) {
			setCoverImage(file);
			setImagePreview(URL.createObjectURL(file)); // Crea una URL para la vista previa
		}
	};

	const handleSubmit = async (e) => {
		e.preventDefault();
		let imgCloudinary = '';
		let imgCover = '';

		if (generatedImage) {
			try {
				imgCloudinary = await uploadImageToCloudinary(generatedImage);
			} catch (error) {
				console.error('Error uploading image:', error);
				return;
			}
		}
		else {
			imgCloudinary = profilePicture;
		}

		if (coverImage) {
			try {
				imgCover = await uploadImageToCloudinary(coverImage);
				console.log('imgCover:', imgCover);
			} catch (error) {
				console.error('Error uploading image:', error);
				return;
			}
		}
		else {
			imgCover = coverImage;
		}

		try {
			const response = await fetch(`http://localhost:5000/api/users/editprofile/${userId}`, {
				method: 'PUT',
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify({
					userId: userId, 
					name: name,
					lastname: lastname,
					description,
					profilePicture: imgCloudinary,
					coverPicture: imgCover,
				}),
			});
	
			if (response.ok) {
				setSuccess(true); // Mostrar el mensaje de éxito
			} else {
				throw new Error('Error al guardar los cambios');
			}
		} catch (error) {
			console.error(error);
		}
	};

	const handleBackToProfile = () => {
		navigate('/perfil/' + userId);
	};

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

	return (
		<>
			<Topbar />
			<div className='feed-Editar'>
				<div className='editProfileContainer' id="animar">
					<h2 className='titulo'>Editar Perfil</h2>
					{!success ? (
						<form className='editProfileForm' onSubmit={handleSubmit} id="animar">
							<div className='formGroup'>
								<label htmlFor='name'>Nombre:</label>
								<input
									type='text'
									id='name'
									value={name}
									onChange={(e) => setName(e.target.value)}
									placeholder='Escribe tu nombre'
								/>
							</div>
							<div className='formGroup'>
								<label htmlFor='name'>Apellidos:</label>
								<input
									type='text'
									id='lastname'
									value={lastname}
									onChange={(e) => setLastname(e.target.value)}
									placeholder='Escribe tus apellidos'
								/>
							</div>
							<div className='formGroup'>
								<label htmlFor='description'>Descripción:</label>
								<textarea
									id='description'
									value={description}
									onChange={(e) => setDescription(e.target.value)}
									placeholder='Escribe una descripción'
								></textarea>
							</div>
							<div className='formGroup' onClick={() => document.getElementById('fileInput').click()}>
								<label htmlFor='fileInput'>Cambiar Imagen de Portada:</label>
								<input
									type="file"
									accept="image/*"
									onChange={handleImageChange} // Manejar el cambio de archivo
									id="fileInput"
                            	/>
								{imagePreview && <img src={imagePreview} alt="Vista previa" style={{ width: '100%', maxHeight: '300px', objectFit: 'cover' }} />} {/* Vista previa de la imagen */}
							</div> 

							<div className='profileCard'>
								<div className='profileCard__infoContainer'>
									<h2 className='profileCard__title'>Generar imagen de perfil </h2>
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
										src={generatedImage || profilePicture || 'https://png.pngtree.com/png-clipart/20230927/original/pngtree-circle-with-empty-set-symbol-png-image_13140778.png'}
										alt='Imagen generada'
										className='profileCard__image'
									/>
								</div>
							</div>
							<div className='boton'>
								<button type='submit' className='btn-submit'>Guardar Cambios</button>
							</div>
							
						</form>
					) : (
						<div className='successMessage'>
							<h3>Cambios guardados correctamente</h3>
							<button className='backToProfileButton' onClick={handleBackToProfile}>
								Regresar al Perfil
							</button>
						</div>
					)}
				</div>
			</div>
		</>
	);
}
