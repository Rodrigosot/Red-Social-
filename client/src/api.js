// src/api.js
export const fetchCommunities = async () => {
	const token = localStorage.getItem('token');
	const response = await fetch('http://localhost:5000/api/communities', {
		method: 'GET',
		headers: {
			'Content-Type': 'application/json',
			Authorization: `Bearer ${token}`,
		},
	});
	if (!response.ok) {
		throw new Error('Error fetching communities');
	}
	return response.json();
};

// Obtener comunidades seguidas por el usuario y/o creadas por el usuario
export const fetchJoinedCommunities = async () => {
	const token = localStorage.getItem('token');
	const response = await fetch('http://localhost:5000/api/communities/joined', {
		method: 'GET',
		headers: {
			'Content-Type': 'application/json',
			Authorization: `Bearer ${token}`,
		},
	});

	if (!response.ok) {
		throw new Error('Error fetching communities');
	}
	return response.json();
};

//obtener post sin comunidades
export const fetchPostsWithoutCommunity = async () => {
	const response = await fetch('http://localhost:5000/api/posts/'); // Ajusta la URL según sea necesario

	if (!response.ok) {
		throw new Error('Error fetching posts without community');
	}
	return response.json();
};

// Nueva función para obtener una comunidad por ID
export const fetchCommunityById = async (id) => {
	const response = await fetch(`http://localhost:5000/api/communities/${id}`);
	if (!response.ok) {
		throw new Error('Error fetching community');
	}

	return response.json();
};

export const fetchPostsByCommunityId = async (communityId) => {
	const response = await fetch(`http://localhost:5000/api/posts/${communityId}`);
	if (!response.ok) {
		throw new Error('Error fetching posts');
	}
	return response.json();
};

//crear post
export const createPost = async (postData, token) => {
	const response = await fetch('http://localhost:5000/api/posts/create', {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
			Authorization: `Bearer ${token}`,
		},
		body: JSON.stringify(postData), // Envía los datos como JSON
	});

	if (!response.ok) {
		throw new Error('Error fetching posts');
	}

	return await response.json(); // Devuelve el post creado
};

export const createPostWithoutCommunity = async (postData, token) => {
	const response = await fetch('http://localhost:5000/api/posts/create/without-community', {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
			Authorization: `Bearer ${token}`, // Agrega el token de autorización
		},
		body: JSON.stringify(postData), // Envía los datos como JSON
	});

	if (!response.ok) {
		throw new Error('Error creating post without community');
	}

	return await response.json(); // Devuelve el post creado
};

// Función para subir imagen a Cloudinary
export const uploadImageToCloudinary = async (imageFile) => {
	if (!imageFile) {
		throw new Error('No image file provided');
	}

	const CLOUD_NAME = 'diyginpmf';
	const UPLOAD_PRESET = 'post_images';
	const formData = new FormData();

	// Verifica si la imagen es base64 (cadena) o un archivo
	if (typeof imageFile === 'string' && imageFile.startsWith('data:image')) {
		formData.append('file', imageFile); // Base64 se agrega como está
	} else {
		formData.append('file', imageFile); // Si es un archivo, lo agrega como archivo
	}
	formData.append('upload_preset', UPLOAD_PRESET);

	try {
		const response = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, {
			method: 'POST',
			body: formData,
		});

		if (!response.ok) {
			const errorResponse = await response.json();
			console.error('Upload error response:', errorResponse);
			throw new Error(`Error uploading image: ${errorResponse.message || 'Unknown error'}`);
		}

		const data = await response.json();
		return data.secure_url; // Retorna solo la URL de la imagen
	} catch (error) {
		console.error('Error uploading image:', error);
		throw error;
	}
};

// Función para crear un comentario en un post
export const createComment = async (postId, commentData) => {
	const token = localStorage.getItem('token');

	const response = await fetch(`http://localhost:5000/api/posts/${postId}/comments`, {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
			Authorization: `Bearer ${token}`,
		},
		body: JSON.stringify(commentData),
	});

	if (!response.ok) {
		throw new Error('Error creating comment');
	}

	return response.json();
};


export const updatePost = async (postId, updatedPost, userId) => {
    const token = localStorage.getItem('token');

    const response = await fetch(`http://localhost:5000/api/posts/update/${postId}/${userId}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
			Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(updatedPost),
    });

    if (!response.ok) {
        throw new Error('Error updating post');
    }

    return await response.json();
};

export const deletePost = async (postId, userId) => {
    const token = localStorage.getItem('token');
    console.log(token);
    const response = await fetch(`http://localhost:5000/api/posts/delete/${postId}/${userId}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
		Authorization: `Bearer ${token}`,
	},
    });

    if (!response.ok) {
      throw new Error('Error deleting post');
    }

    return await response.json();
};

// Función para actualizar una comunidad
export const updateCommunity = async (communityId, updatedCommunity) => {
    const token = localStorage.getItem('token');
    const response = await fetch(`http://localhost:5000/api/communities/${communityId}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(updatedCommunity),
    });

    if (!response.ok) {
        throw new Error('Error updating community');
    }

    return response.json(); // Retorna la comunidad actualizada
};

// Función para eliminar una comunidad
export const deleteCommunity = async (communityId) => {
    const token = localStorage.getItem('token');
    const response = await fetch(`http://localhost:5000/api/communities/${communityId}`, {
        method: 'DELETE',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
        },
    });

    if (!response.ok) {
        throw new Error('Error deleting community');
    }

    return response.json(); // Devuelve una respuesta sobre la eliminación
};
