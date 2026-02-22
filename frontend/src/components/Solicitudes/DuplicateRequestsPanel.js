import React, { useEffect, useState } from 'react';
import {
    Box,
    Typography,
    Card,
    CardContent,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    CircularProgress,
    Alert,
    Chip,
    Button
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import api from '../../config/axios';

const DuplicateRequestsPanel = () => {
    const [duplicates, setDuplicates] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        fetchDuplicates();
    }, []);

    const fetchDuplicates = async () => {
        try {
            const response = await api.get('/solicitudes/duplicates/');
            setDuplicates(response.data);
            setLoading(false);
        } catch (err) {
            console.error("Error al obtener duplicados:", err);
            setError("No se pudieron cargar las solicitudes duplicadas.");
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="50vh">
                <CircularProgress />
            </Box>
        );
    }

    if (error) {
        return (
            <Box m={3}>
                <Alert severity="error">{error}</Alert>
            </Box>
        );
    }

    if (!duplicates || duplicates.length === 0) {
        return (
            <Box m={3}>
                <Alert severity="info">No se encontraron clientes con solicitudes duplicadas activas.</Alert>
            </Box>
        );
    }

    return (
        <Box p={3}>
            <Typography variant="h4" gutterBottom color="primary">
                Panel de Solicitudes Duplicadas
            </Typography>
            <Typography variant="body1" paragraph>
                Clientes que poseen multiples solicitudes en estado ENVIADA o EVALUADA.
            </Typography>

            {duplicates.map((item, index) => (
                <Card key={item.cliente.id} sx={{ mb: 3, boxShadow: 3 }}>
                    <CardContent>
                        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                            <Box>
                                <Typography variant="h6">
                                    {item.cliente.nombre}
                                </Typography>
                                <Typography variant="body2" color="textSecondary">
                                    Documento: {item.cliente.documento}
                                </Typography>
                            </Box>
                            <Chip
                                label={`${item.cantidad_activas} Solicitudes Activas`}
                                color="warning"
                                variant="filled"
                            />
                        </Box>

                        <TableContainer component={Paper} variant="outlined">
                            <Table size="small">
                                <TableHead>
                                    <TableRow sx={{ backgroundColor: '#f5f5f5' }}>
                                        <TableCell>ID</TableCell>
                                        <TableCell>Producto</TableCell>
                                        <TableCell>Monto</TableCell>
                                        <TableCell>Estado</TableCell>
                                        <TableCell>Fecha Creación</TableCell>
                                        <TableCell>Oficial</TableCell>
                                        <TableCell>Acciones</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {item.solicitudes.map((sol) => (
                                        <TableRow key={sol.id}>
                                            <TableCell>{sol.id}</TableCell>
                                            <TableCell>{sol.producto}</TableCell>
                                            <TableCell>{sol.moneda} {sol.monto}</TableCell>
                                            <TableCell>
                                                <Chip
                                                    label={sol.estado}
                                                    size="small"
                                                    color={sol.estado === 'EVALUADA' ? 'primary' : 'default'}
                                                />
                                            </TableCell>
                                            <TableCell>
                                                {new Date(sol.created_at).toLocaleDateString()}
                                            </TableCell>
                                            <TableCell>{sol.oficial}</TableCell>
                                            <TableCell>
                                                <Button
                                                    variant="outlined"
                                                    size="small"
                                                    onClick={() => navigate(`/solicitudes/${sol.id}`)}
                                                >
                                                    Ver
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </CardContent>
                </Card>
            ))}
        </Box>
    );
};

export default DuplicateRequestsPanel;
