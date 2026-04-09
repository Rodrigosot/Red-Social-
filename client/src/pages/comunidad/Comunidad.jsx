import React, { useState, useEffect, useCallback } from 'react';
import Topbar from '../../components/topbar/Topbar';
import FeedComunidad from '../../components/feedComunidad/Feed';
import InfoComunidad from '../../components/infoComunidad/InfoComunidad';
import TarjetaComunidad from '../../components/tarjetaComunidad/TarjetaComunidad';
import AccessCodeModal from '../../components/accesModal/AccessCodeModal';
import { useParams } from 'react-router-dom';
import './Comunidad.css';

export default function Comunidad() {
    const { id } = useParams();
    const [isJoined, setIsJoined] = useState(false);
    const [community, setCommunity] = useState(null);
    const [isCreator, setIsCreator] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [joinError, setJoinError] = useState(''); // New state for error message

    const checkIfJoined = useCallback(() => {
        const token = localStorage.getItem('token');
        if (token) {
            fetch(`http://localhost:5000/api/communities/${id}`)
                .then(response => response.json())
                .then(data => {
                    if (data && Array.isArray(data.members)) {
                        const userId = localStorage.getItem('userId');
                        const isUserInCommunity = data.members.some(member => member._id === userId);
                        setIsJoined(isUserInCommunity);
                        setCommunity(data);
                        if(data.creator._id === userId) {
                            setIsCreator(true);
                        }
                    } else {
                        console.error('Unexpected data format:', data);
                        setCommunity(null); // Set community to null if the data format is invalid
                    }
                })
                .catch(error => {
                    console.error('Error fetching community data:', error);
                    setCommunity(null); // Handle API errors gracefully
                });
        }
    }, [id]);


    useEffect(() => {
        checkIfJoined();
    }, [checkIfJoined]);

    const handleJoinClick = async () => {
        if (community && community.privacity === 'private' && !isJoined) {
            setIsModalOpen(true);
            return;
        }

        await joinCommunity();
    };

    const joinCommunity = async (code = null) => {
        const token = localStorage.getItem('token');
        const userId = localStorage.getItem('userId');

        try {
            const endpoint = isJoined ? 'leave' : 'join';
            const response = await fetch(`http://localhost:5000/api/communities/${id}/${endpoint}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify({ userId, accessCode: code })
            });

            if (response.ok) {
                const updatedCommunity = { ...community };
                if (isJoined) {
                    setIsJoined(false);
                    updatedCommunity.members = updatedCommunity.members.filter(member => member._id !== userId);
                } else {
                    setIsJoined(true);
                    updatedCommunity.members.push({ _id: userId });
                }
                setCommunity(updatedCommunity);
                setJoinError(''); // Clear any error messages if successful
                checkIfJoined(); // Update the community data to reflect the changes
            } else {
                const errorData = await response.json();
                setJoinError(errorData.error); // Set the error message from backend
            }
        } catch (error) {
            console.error('Error:', error);
        }
    };

    const handleAccessCodeSubmit = async (code) => {
        setIsModalOpen(false);
        await joinCommunity(code);
    };

    return (
        <>
            <Topbar />
            <div className='homeContainer'>
                <div className='mainContainer'>
                    {community ? (
                        <TarjetaComunidad community={community} isJoined={isJoined} />
                    ) : (
                        <div>Loading...</div>
                    )}

                    {!isCreator ? (
                        <div className="buttonContainer" style={{ display: 'flex', justifyContent: 'flex-end', paddingRight: '16px'}}>
                        <button
                            className={`${isJoined ? 'seguidoButtonMobile' : 'unirseButtonMobile'}`}
                            onClick={handleJoinClick}
                        >
                            {isJoined ? 'Siguiendo' : 'Unirse'}
                        </button>
                    </div>
                    ) : (null)}
                    <div className='contentWrapper'>
                        {isJoined ? (
                            <FeedComunidad />
                        ) : (
                            <div className="notMemberMessage">
                                Tienes que ser miembro para ver el contenido
                            </div>
                        )}
                         {community && <InfoComunidad community={community} currentUser={localStorage.userId} />}
                    </div>
                </div>
            </div>

            <AccessCodeModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSubmit={handleAccessCodeSubmit}
                errorMessage={joinError} // Pass the error message to the modal
            />
        </>
    );
}
