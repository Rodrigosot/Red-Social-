import React, { useState } from 'react';
import './AccessCodeModal.css';

const AccessCodeModal = ({ isOpen, onClose, onSubmit, errorMessage }) => {
    const [accessCode, setAccessCode] = useState('');

    if (!isOpen) return null;

    const handleSubmit = () => {
        onSubmit(accessCode);
        setAccessCode(''); // Clear the input after submission
    };

    return (
        <div className="modalOverlay">
            <div className="modalContent">
                <h2>Acceso Privado</h2>
                <p>Introduce el código de acceso para unirte a esta comunidad privada.</p>
                <input
                    type="text"
                    value={accessCode}
                    onChange={(e) => setAccessCode(e.target.value)}
                    placeholder="Código de acceso"
                />
                {errorMessage && <p className="errorMessage">{errorMessage}</p>}
                <div className="modalButtons">
                    <button onClick={handleSubmit}>Enviar</button>
                    <button onClick={onClose}>Cancelar</button>
                </div>
            </div>
        </div>
    );
};

export default AccessCodeModal;