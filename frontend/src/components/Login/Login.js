// src/components/Login/Login.js
import React, { useState } from 'react';
import api from '../../config/axios'; // <-- Importación corregida
import './Login.css';

const Login = ({ onLoginSuccess }) => {
  const [credentials, setCredentials] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e) => {
    setCredentials({ ...credentials, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      // Usa correctamente la instancia api con la ruta relativa
      const { data } = await api.post('/auth/login/', credentials);

      const { access, refresh } = data;

      // Guardar tokens
      localStorage.setItem('access_token', access);
      localStorage.setItem('refresh_token', refresh);

      // Opcional: setear Authorization manualmente
      api.defaults.headers.common['Authorization'] = `Bearer ${access}`;

      if (onLoginSuccess) onLoginSuccess();
    } catch (err) {
      console.error('Login error:', err);
      setError('Credenciales inválidas. Por favor, intente nuevamente.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-wrapper">
      <div className="login-container">
        <h1 className="login-title">MiCredito</h1>

        <form className="login-form" onSubmit={handleSubmit}>
          {error && <div className="error-message">{error}</div>}

          <div className="form-group">
            <input
              id="username"
              name="username"
              value={credentials.username}
              onChange={handleChange}
              required
              autoComplete="username"
              placeholder="Teléfono, usuario o correo electrónico"
            />
          </div>

          <div className="form-group">
            <input
              type="password"
              id="password"
              name="password"
              value={credentials.password}
              onChange={handleChange}
              required
              autoComplete="current-password"
              placeholder="Contraseña"
            />
          </div>

          <button type="submit" className="login-button" disabled={isLoading}>
            {isLoading ? 'Iniciando sesión...' : 'Iniciar sesión'}
          </button>

          <div className="separator">
            <div className="line"></div>
            <div className="or-text">O</div>
            <div className="line"></div>
          </div>

          {/* Opcional: Login con FB/Google si existiera */}

          <div className="forgot-password">
            <a href="/reset-password">¿Olvidaste tu contraseña?</a>
          </div>
        </form>
      </div>

      <div className="signup-box">
        <span className="signup-text">¿No tienes una cuenta?</span>
        <a href="/register" className="signup-link">Regístrate</a>
      </div>
    </div>
  );
};

export default Login;
