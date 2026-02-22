import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import axios from "../../config/axios";
import { useTheme } from "@mui/material/styles";
import { IconButton } from "@mui/material";
import { Brightness4, Brightness7 } from "@mui/icons-material";
import { useColorMode } from "../../context/ThemeContext";
import "./Navigation.css";

const Navigation = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [username, setUsername] = useState("");
  const theme = useTheme();
  const colorMode = useColorMode();

  useEffect(() => {
    // Try to get user info from localStorage if available, or just a placeholder
    const user = localStorage.getItem("user_data"); // Assuming user_data might differ
    // Or just decode token if needed, but for now let's check generic storage
    // If your login logic saves 'username' or similar:
    const storedName = localStorage.getItem("username") || "Usuario";
    setUsername(storedName);
  }, []);

  const handleLogout = async () => {
    try {
      await axios.post(
        `${process.env.REACT_APP_API_BASE_URL}/api/permisos/auth/logout/`,
        {},
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("access_token")}`,
          },
        }
      );
    } catch (error) {
      console.log("Error al cerrar sesión:", error);
    } finally {
      localStorage.removeItem("access_token");
      localStorage.removeItem("refresh_token");
      window.location.href = "/login";
    }
  };

  return (
    <nav className="navigation">
      <div className="nav-header">
        <div className="nav-logo" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{
            backgroundColor: '#00C49F',
            borderRadius: '50%',
            padding: '4px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z" fill="white" />
            </svg>
          </span>
          <span>MiCredito</span>
        </div>

        {/* Theme Toggle */}
        <IconButton onClick={colorMode.toggleColorMode} color="inherit" sx={{ mr: 2 }}>
          {theme.palette.mode === 'dark' ? <Brightness7 /> : <Brightness4 />}
        </IconButton>

        {/* User Greeting (Hidden on very small screens if needed) */}
        <span className="nav-user" style={{ marginLeft: "auto", marginRight: "1rem", color: "white", fontWeight: "500" }}>
          Hola, {username}
        </span>

        {/* Botón hamburguesa */}
        <button
          className={`menu-toggle ${menuOpen ? "open" : ""}`}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          ☰
        </button>
      </div>

      <ul className={`nav-links ${menuOpen ? "show" : ""}`}>
        <li>
          <Link
            to="/dashboard"
            className={location.pathname === "/dashboard" ? "active" : ""}
            onClick={() => setMenuOpen(false)}
          >
            Dashboard
          </Link>
        </li>
        <li>
          <Link
            to="/users"
            className={location.pathname === "/users" ? "active" : ""}
            onClick={() => setMenuOpen(false)}
          >
            Usuarios
          </Link>
        </li>
        <li>
          <Link to="/clientes" onClick={() => setMenuOpen(false)}>
            Clientes
          </Link>
        </li>
        <li>
          <Link to="/empleados" onClick={() => setMenuOpen(false)}>
            Empleados
          </Link>
        </li>
        <li>
          <Link
            to="/roles"
            className={location.pathname === "/roles" ? "active" : ""}
            onClick={() => setMenuOpen(false)}
          >
            Roles y Permisos
          </Link>
        </li>
        <li>
          <button className="logout-button" onClick={handleLogout}>
            Cerrar Sesión
          </button>
        </li>
      </ul>
    </nav>
  );
};

export default Navigation;
