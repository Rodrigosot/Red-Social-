import React, { useEffect, useState } from 'react';
import { fetchJoinedCommunities } from '../../api';
import { Link } from 'react-router-dom';

import './comunidadesSeguidas.css';

const ComunidadesSeguidas = () => {
	const userId = localStorage.getItem('userId');
	const [communities, setCommunities] = useState([]);
	const [loading, setLoading] = useState(false);

	useEffect(() => {
		const loadCommunities = async () => {
			setLoading(true);

			try {
				const data = await fetchJoinedCommunities();
				setCommunities(data);
			} catch (error) {
				console.error('Error loading communities:', error);
			}
		
			setLoading(false);
		};

		loadCommunities();

		const token = localStorage.getItem('token');
		if (token) {
			const decodedUser = JSON.parse(atob(token.split('.')[1]));
			localStorage.setItem('userId', decodedUser.userId);
		}
	}, [userId]);

	return (
		<div className='card-comunidades'>
			<h2 className='titulo'>Mis Comunidades</h2>
			<div className='lista-comunidades'>
				{loading ? (
					<div className='loading'>Cargando...</div>
				) : communities.length > 0 ? (
					communities.map((comunidad) => (
						<Link to={`community/${comunidad._id}`} key={comunidad._id} className='elemento-comunidad'>
							<img
								src={comunidad.imageUrl || 'assets/person/noAvatar.png'}
								alt={comunidad.name}
								className='avatar-comunidad'
							/>
							<div className='info-comunidad'>
								<span className='nombre-comunidad'>{comunidad.name}</span>
								<span className='miembros-comunidad'>
								{comunidad.members?.length ? comunidad.members.length : '1'} miembro(s)
								</span>
							</div>
						</Link>
					))
				) : (
					<div className='mensaje-no-comunidades'>No estás unido a ninguna comunidad.</div>
				)}
			</div>
		</div>
	);
};

export default ComunidadesSeguidas;
