import React from "react";
import Sidebar from "../Sidebar/Sidebar";
import "./Layout.css";
import { useTheme } from "@mui/material/styles";
import { IconButton, Box, Typography } from "@mui/material";
import { Brightness4, Brightness7 } from "@mui/icons-material";
import { useColorMode } from "../../context/ThemeContext";
import { useState, useEffect } from "react";

/**
 * Layout base con Sidebar + contenedor para las páginas.
 * Ajusta el padding-left según el ancho del sidebar (por CSS).
 */
export default function Layout({ children }) {
  const theme = useTheme();
  const colorMode = useColorMode();
  const [username, setUsername] = useState("Usuario");

  useEffect(() => {
    const stored = localStorage.getItem("username");
    if (stored) setUsername(stored);
  }, []);

  return (
    <div className="app-layout">
      <Sidebar />
      <Box
        component="main"
        className="app-main"
        sx={{
          bgcolor: 'background.default',
          color: 'text.primary',
          minHeight: '100vh',
          width: '100%'
        }}
      >
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'flex-end',
            alignItems: 'center',
            p: 2,
            position: 'sticky',
            top: 0,
            zIndex: 10,
            bgcolor: 'background.default', // Ensure sticky header has bg
            borderBottom: 1,
            borderColor: 'divider'
          }}
        >
          <IconButton onClick={colorMode.toggleColorMode} color="inherit" sx={{ mr: 2 }}>
            {theme.palette.mode === 'dark' ? <Brightness7 /> : <Brightness4 />}
          </IconButton>
          <Typography variant="subtitle1" fontWeight="500" color="text.primary">
            Hola, {username}
          </Typography>
        </Box>
        <div className="app-main__inner">
          {children}
        </div>
      </Box>
    </div>
  );
}
