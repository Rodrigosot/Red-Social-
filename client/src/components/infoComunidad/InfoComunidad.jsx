import React, { useState } from 'react';
import { Link } from 'react-router-dom'; // Importa Link de react-router-dom
import './infoComunidad.css';

const InfoComunidad = ({ community, currentUser }) => {
    const [moderators, setModerators] = useState(community.moderators);

    if (!community) {
        return <div>Loading...</div>;
    }

    const isCreator = currentUser === community.creator?._id;

    const assignModerator = async (userId) => {
        try {
            const response = await fetch(`/api/communities/${community._id}/addModerator`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ userId }),
            });
            const data = await response.json();
            if (response.ok) {
                alert('Moderador asignado exitosamente');
                setModerators((prev) => [...prev, userId]);
            } else {
                alert(data.message);
            }
        } catch (error) {
            console.error('Error assigning moderator:', error);
        }
    };

    const removeModerator = async (userId) => {
        try {
            const response = await fetch(`/api/communities/${community._id}/removeModerator`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ userId }),
            });
            const data = await response.json();
            if (response.ok) {
                alert('Moderador removido exitosamente');
                setModerators((prev) => prev.filter((mod) => mod !== userId));
            } else {
                alert(data.message);
            }
        } catch (error) {
            console.error('Error removing moderator:', error);
        }
    };

    const handleModeratorClick = async (userId, isMod) => {
        if (isMod) {
            await removeModerator(userId);
        } else {
            await assignModerator(userId);
        }

    };

    return (
        <div className="infoComunidad">
            <div className="infoHeader">Acerca de la comunidad</div>
            <div className="infoBody">
                <div className="statsContainer">
                    <div className="stat">
                        <p><strong>Miembros:</strong> {community.members.length}</p>
                    </div>
                </div>
                <p>
                    <strong>Creado en:</strong>
                    <span className="creadoEn">
                        {new Date(community.createdAt).toLocaleDateString()}
                    </span>
                    <strong> por:</strong>
                    <span className="creatorName">
                        {community.creator?.username || 'Desconocido'}
                    </span>
                </p>
                
                <div className="membersTable">
                    <h3>Miembros de la comunidad:</h3>
                    <table className='table'>
                        <thead>
                            <tr>
                                <th>Moderadores</th>
                                <th>Miembros</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td>
                                    <ul>
                                        {moderators.map((moderatorId, index) => {
                                            const moderator = community.members.find(member => member._id === moderatorId);
                                            return (
                                                <li key={index}>
                                                    <Link to={`/perfil/${moderatorId}`} >
                                                        <p className='UserProfile'>{moderator?.username || 'Desconocido'}</p>
                                                    </Link>
                                                    {isCreator && (
                                                        <button onClick={() => handleModeratorClick(moderatorId, true)} className="moderatorButton removeMod">
                                                            Quitar Mod
                                                        </button>
                                                    )}
                                                </li>
                                            );
                                        })}
                                    </ul>
                                </td>
                                <td>
                                    <ul>
                                        {community.members.map((member, index) => {
                                            if (moderators.includes(member._id)) return null;
                                            return (
                                                <li key={index}>
                                                    <Link to={`/perfil/${member._id}`}>
                                                    <p className='UserProfile'>{member.username}</p>
                                                    </Link>
                                                    {isCreator && (
                                                        <button
                                                            onClick={() => handleModeratorClick(member._id, false)}
                                                            className="moderatorButton addMod"
                                                        >
                                                            Otorgar Mod
                                                        </button>
                                                    )}
                                                </li>
                                            );
                                        })}
                                    </ul>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default InfoComunidad;
