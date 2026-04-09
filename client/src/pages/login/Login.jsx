import "./login.css";
import React, { useState } from 'react';
import { useNavigate } from "react-router-dom";

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
      e.preventDefault();
      try {
          const response = await fetch('http://localhost:5000/api/auth/login', {
              method: 'POST',
              headers: {
                  'Content-Type': 'application/json',
              },
              body: JSON.stringify({ username, password }),
          });
          if (response.ok) {
              const { token } = await response.json();
              localStorage.setItem('token', token); // Guardar token en localStorage
              console.log('Logged in successfully with token: ', token);
              localStorage.setItem('name', username);               // Prueba para  el nombre de usuario en localStorage
              navigate('/'); // Redirigir a la página principal
          } else {
              console.error('Error logging in');
          }
      } catch (error) {
          console.error('Error logging in:', error);
      }
  };

  const handleRegisterRedirect = () => {
      navigate('/registro'); // Redirigir a la página de registro
  };


  return (
    <div className="htmlLogin">
      <div className="htmlLogin">
        <div className="container" id="animar-login">
          <div className="container-form" id="animar">
            <form className="sign-in" onSubmit={handleSubmit} >
              <h2>Iniciar Sesión</h2>
                <span>Use su ususario y contraseña</span>
              <div className="container-input" id="prompt-hover">
                <input type="text" placeholder="Usuario" value={username} onChange={(e) => setUsername(e.target.value)} required />
              </div>
              <div className="container-input" id="prompt-hover">
                <input type="password" placeholder="Contraseña" value={password} onChange={(e) => setPassword(e.target.value)} required/>
              </div>
                <button type="submit" className="button" id="btn-hover">INICIAR SESIÓN</button>
            </form>
          </div>
        
          <div className="container-welcome" >
            <div className="welcome" id="animar">
              <h3>Bienvenido</h3>
              <p>Ingrese sus datos personales para todas las funciones del sitio</p>
              <button className="button" id="btn-hover" onClick={handleRegisterRedirect}>REGISTRARSE</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;