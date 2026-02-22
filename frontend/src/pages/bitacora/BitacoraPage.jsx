import React, { useState, useEffect } from "react";
import {
  Box,
  Button,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
  useTheme
} from "@mui/material";
import { Download as DownloadIcon } from "@mui/icons-material";
import api from "../../config/axios";

const BitacoraPage = () => {
  const theme = useTheme();
  const [bitacora, setBitacora] = useState([]);
  const [desde, setDesde] = useState("");
  const [hasta, setHasta] = useState("");

  useEffect(() => {
    const fetchBitacora = async () => {
      try {
        const response = await api.get("/bitacora/");
        setBitacora(response.data.results || response.data);
      } catch (error) {
        console.error("Error al cargar bitácora:", error);
      }
    };
    fetchBitacora();
  }, []);

  const exportarPDF = () => {
    const url = `${api.defaults.baseURL}/bitacora/reporte/?desde=${desde}&hasta=${hasta}`;
    window.open(url, "_blank");
  };

  const headerStyle = {
    color: theme.palette.mode === 'dark' ? '#ffffff' : theme.palette.text.primary,
    fontWeight: 700,
    letterSpacing: '-0.5px'
  };

  return (
    <Box sx={{ p: 4, minHeight: "100vh" }}>
      <Typography
        variant="h5"
        fontWeight="bold"
        align="center"
        sx={{ mb: 3, ...headerStyle }}
      >
        Registro de Bitácora
      </Typography>

      {/* Controles de filtro */}
      <Paper
        elevation={3}
        sx={{
          p: 3,
          mb: 4,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: 2,
          flexWrap: "wrap",
          backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.02)' : '#ffffff',
          borderRadius: 2,
          border: `1px solid ${theme.palette.divider}`,
        }}
      >
        <TextField
          label="Desde"
          type="date"
          size="small"
          value={desde}
          onChange={(e) => setDesde(e.target.value)}
          InputLabelProps={{ shrink: true }}
          sx={{
            '& .MuiInputBase-root': {
              color: theme.palette.text.primary,
            },
            '& .MuiInputLabel-root': {
              color: theme.palette.text.secondary,
            },
            '& .MuiOutlinedInput-notchedOutline': {
              borderColor: theme.palette.divider,
            }
          }}
        />
        <TextField
          label="Hasta"
          type="date"
          size="small"
          value={hasta}
          onChange={(e) => setHasta(e.target.value)}
          InputLabelProps={{ shrink: true }}
          sx={{
            '& .MuiInputBase-root': {
              color: theme.palette.text.primary,
            },
            '& .MuiInputLabel-root': {
              color: theme.palette.text.secondary,
            },
            '& .MuiOutlinedInput-notchedOutline': {
              borderColor: theme.palette.divider,
            }
          }}
        />
        <Button
          variant="contained"
          startIcon={<DownloadIcon />}
          onClick={exportarPDF}
          sx={{
            backgroundColor: theme.palette.primary.main,
            "&:hover": { backgroundColor: theme.palette.primary.dark },
            borderRadius: 2,
            px: 3,
          }}
        >
          Exportar PDF
        </Button>
      </Paper>

      {/* Tabla de bitácora */}
      <TableContainer component={Paper} elevation={2} sx={{ borderRadius: 2, backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.02)' : '#ffffff', border: `1px solid ${theme.palette.divider}` }}>
        <Table>
          <TableHead sx={{ backgroundColor: theme.palette.primary.main }}>
            <TableRow>
              <TableCell sx={{ color: "#fff", fontWeight: "bold" }}>
                #
              </TableCell>
              <TableCell sx={{ color: "#fff", fontWeight: "bold" }}>
                Usuario
              </TableCell>
              <TableCell sx={{ color: "#fff", fontWeight: "bold" }}>
                Acción
              </TableCell>
              <TableCell sx={{ color: "#fff", fontWeight: "bold" }}>
                Ruta
              </TableCell>
              <TableCell sx={{ color: "#fff", fontWeight: "bold" }}>
                Método
              </TableCell>
              <TableCell sx={{ color: "#fff", fontWeight: "bold" }}>
                IP
              </TableCell>
              <TableCell sx={{ color: "#fff", fontWeight: "bold" }}>
                Estado
              </TableCell>
              <TableCell sx={{ color: "#fff", fontWeight: "bold" }}>
                Fecha
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {bitacora.map((log, index) => (
              <TableRow
                key={index}
                sx={{
                  "&:nth-of-type(odd)": { backgroundColor: theme.palette.action.hover },
                  "&:hover": { backgroundColor: theme.palette.action.selected },
                }}
              >
                <TableCell sx={{ color: theme.palette.text.primary }}>{index + 1}</TableCell>
                <TableCell sx={{ color: theme.palette.text.primary }}>{log.usuario || "Sistema"}</TableCell>
                <TableCell sx={{ color: theme.palette.text.primary }}>{log.accion}</TableCell>
                <TableCell sx={{ color: theme.palette.text.primary }}>{log.ruta}</TableCell>
                <TableCell sx={{ color: theme.palette.text.primary }}>{log.metodo}</TableCell>
                <TableCell sx={{ color: theme.palette.text.primary }}>{log.ip}</TableCell>
                <TableCell sx={{ color: theme.palette.text.primary }}>{log.estado_http}</TableCell>
                <TableCell sx={{ color: theme.palette.text.primary }}>
                  {new Date(log.creado_en).toLocaleString()}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default BitacoraPage;
