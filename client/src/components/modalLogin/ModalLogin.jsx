import React, { useEffect } from 'react';
import './modalLogin.css';
import { Link } from 'react-router-dom';

const ModalLogin = ({ onClose }) => {
	useEffect(() => {
		const handleOutsideClick = (e) => {
			if (e.target.classList.contains('modalOverlay')) {
				onClose();
			}
		};

		document.addEventListener('mousedown', handleOutsideClick);

		return () => {
			document.removeEventListener('mousedown', handleOutsideClick);
		};
	}, [onClose]);

	return (
		<div className='modalOverlay'>
			<div className='modalContainer'>
				<button className='modalCloseButton' onClick={onClose}>
					×
				</button>

				<div className='modalHeader'>
					<h3>¡Inicia sesión para unirte a esta comunidad!</h3>
				</div>
				<div className='modalBody'>
					<p>
						Para unirte a esta comunidad, necesitas estar autenticado. Si aún no tienes una cuenta, puedes registrarte.
					</p>
				</div>
				<div className='modalFooter'>
					<Link to='/login' className='modalButton'>
						Iniciar sesión
					</Link>
					<Link to='/registro' className='modalButton'>
						Registrarse
					</Link>
				</div>
			</div>
		</div>
	);
};

export default ModalLogin;
