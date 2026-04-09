import "./registro.css";
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Link } from 'react-router-dom';

export default function Registro() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username || !password || !email) {
        setError('Username and password and email are required');
        return;
    }
    console.log(username, email, password);

    try {
        const response = await fetch('http://localhost:5000/api/auth/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ username, email, password }),
            
        });
        if (response.ok) {
            console.log('User registered successfully');
            navigate('/login'); // Redirige al usuario a la página de login
        } else {
            const errorData = await response.json();
            console.error('Error registering:', errorData.message);
            setError(errorData.message); // Muestra el mensaje de error
        }
    } catch (error) {
        console.error('Error registering:', error);
        setError('An error occurred. Please try again.');
    }
};

  return (
    <div className="htmlRegistro">
    <div className="htmlRegistro">
    <div className="contenedor" id="animar-login">
      <div className="contenedor-formulario" id="animar">
        <form className="registrarse" onSubmit={handleSubmit}>
          <h2>Registrarse</h2>
          <span>Use su correo electrónico para registrarse</span>
          <div className="container-input" id="prompt-hover">
            <input type="text" placeholder="Nombre de Usuario" 
            value={username} onChange={(e) => setUsername(e.target.value) } required
            />
          </div>
          <div className="container-input" id="prompt-hover">
            <input type="text" placeholder="Email" 
            value={email} onChange={(e) => setEmail(e.target.value) } required
            />
          </div>
          <div className="container-input" id="prompt-hover">
            <input type="password" placeholder="Password" 
            value={password} onChange={(e) => setPassword(e.target.value) } required
            />
          </div>
          {error && <p style={{ color: 'red' }}>{error}</p>} {/* Muestra el error si hay */}
          <button className="button" id="btn-hover" type="submit">REGISTRARSE</button>
        </form>
      </div>
      <div className="container-Mensaje">
        <div className="welcome-sign-in" id="animar">
          <h3>Hola</h3>
          <p>Registrese con sus datos personales para usar todas las funciones del sitio</p>
          <Link to="/login">
            <button className="button" id="btn-hover">INICIAR SESION</button>
          </Link>
        </div>
      </div>
    </div>
    </div>
    </div>
  )
}