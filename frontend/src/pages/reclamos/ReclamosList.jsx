
import React, { useState, useEffect } from 'react';
import { listReclamos } from '../../services/reclamos';
import {
    Box,
    Typography,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Chip,
    CircularProgress,
    Button,
    Container
} from '@mui/material';
import { useNavigate } from 'react-router-dom';

const ReclamosList = () => {
    const [reclamos, setReclamos] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        fetchReclamos();
    }, []);

    const fetchReclamos = async () => {
        try {
            setLoading(true);
            const data = await listReclamos();
            setReclamos(data);
        } catch (error) {
            console.error("Error cargando reclamos", error);
        } finally {
            setLoading(false);
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'PENDIENTE': return 'warning';
            case 'EN_PROCESO': return 'info';
            case 'RESUELTO': return 'success';
            case 'CERRADO': return 'default';
            default: return 'default';
        }
    };

    if (loading) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" height="50vh">
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Container maxWidth="xl" sx={{ py: 4 }}>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
                <Typography variant="h4" component="h1">
                    Gestión de Reclamos
                </Typography>
                <Button variant="contained" color="primary" onClick={() => navigate('/reclamos/nuevo')}>
                    Nuevo Reclamo
                </Button>
            </Box>

            <TableContainer component={Paper}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell>ID</TableCell>
                            <TableCell>Fecha</TableCell>
                            <TableCell>Cliente</TableCell>
                            <TableCell>Tipo</TableCell>
                            <TableCell>Estado</TableCell>
                            <TableCell>Acciones</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {reclamos.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} align="center" sx={{ py: 5 }}>
                                    <Typography color="textSecondary">No hay reclamos registrados.</Typography>
                                </TableCell>
                            </TableRow>
                        ) : (
                            reclamos.map((rec) => (
                                <TableRow key={rec.id} hover>
                                    <TableCell>#{rec.id}</TableCell>
                                    <TableCell>{new Date(rec.fecha_creacion).toLocaleDateString()}</TableCell>
                                    <TableCell sx={{ fontWeight: 'bold' }}>{rec.cliente_nombre || 'N/A'}</TableCell>
                                    <TableCell>
                                        <Chip label={rec.tipo} color="secondary" variant="outlined" size="small" />
                                    </TableCell>
                                    <TableCell>
                                        <Chip
                                            label={rec.estado}
                                            color={getStatusColor(rec.estado)}
                                            size="small"
                                        />
                                    </TableCell>
                                    <TableCell>
                                        <Button
                                            variant="contained"
                                            size="small"
                                            onClick={() => navigate(`/reclamos/${rec.id}`)}
                                        >
                                            Ver Detalle
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </TableContainer>
        </Container>
    );
};

export default ReclamosList;
