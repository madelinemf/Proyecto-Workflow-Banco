import React, { createContext, useState, useMemo, useEffect, useContext } from 'react';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import { CssBaseline } from '@mui/material';

// Contexto
const ColorModeContext = createContext({ toggleColorMode: () => { }, mode: 'light' });

// Hook personalizado para usar el contexto
export const useColorMode = () => useContext(ColorModeContext);

// Proveedor
export const ColorModeProvider = ({ children }) => {
    // Leer preferencia del localStorage o default 'light'
    const [mode, setMode] = useState(() => {
        return localStorage.getItem('themeMode') || 'light';
    });

    const colorMode = useMemo(
        () => ({
            // Toggle function
            toggleColorMode: () => {
                setMode((prevMode) => {
                    const newMode = prevMode === 'light' ? 'dark' : 'light';
                    localStorage.setItem('themeMode', newMode);
                    return newMode;
                });
            },
            mode,
        }),
        [mode]
    );

    // Definición del tema
    const theme = useMemo(
        () =>
            createTheme({
                palette: {
                    mode,
                    ...(mode === 'light'
                        ? {
                            // Light Mode Palette
                            primary: { main: '#00C49F' },
                            background: { default: '#f4f6f8', paper: '#ffffff' },
                            text: { primary: '#2d3748', secondary: '#718096' },
                        }
                        : {
                            // Dark Mode Palette
                            primary: { main: '#00C49F' },
                            background: { default: '#1A2027', paper: '#252B32' },
                            text: { primary: '#ffffff', secondary: '#B0B8C4' },
                        }),
                },
                typography: {
                    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
                    h4: { fontWeight: 700 },
                    h6: { fontWeight: 600 },
                },
                components: {
                    MuiCard: {
                        styleOverrides: {
                            root: {
                                borderRadius: 16,
                                boxShadow: mode === 'light'
                                    ? '0px 4px 20px rgba(0,0,0,0.05)'
                                    : '0px 4px 20px rgba(0,0,0,0.4)',
                            },
                        },
                    },
                    MuiPaper: {
                        styleOverrides: {
                            root: {
                                backgroundImage: 'none', // Remove weird overlay in dark mode
                            }
                        }
                    }
                },
            }),
        [mode]
    );

    return (
        <ColorModeContext.Provider value={colorMode}>
            <ThemeProvider theme={theme}>
                <CssBaseline />
                {children}
            </ThemeProvider>
        </ColorModeContext.Provider>
    );
};
