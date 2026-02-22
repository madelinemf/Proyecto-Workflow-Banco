
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    Box,
    Typography,
    Chip,
    CircularProgress,
    Button,
    Container,
    Grid,
    TextField,
    MenuItem,
    Card,
    CardContent,
    CardHeader,
    Divider,
    Alert,
    Paper
} from '@mui/material';
import { getReclamo, atenderReclamo } from '../../services/reclamos';
import Swal from 'sweetalert2';

const ReclamoDetailMUI = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [reclamo, setReclamo] = useState(null);
    const [loading, setLoading] = useState(true);

    // Form handling
    const [estado, setEstado] = useState('');
    const [resolucion, setResolucion] = useState('');
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        fetchData();
    }, [id]);

    const fetchData = async () => {
        try {
            setLoading(true);
            const data = await getReclamo(id);
            setReclamo(data);
            setEstado(data.estado);
            setResolucion(data.resolucion || '');
        } catch (error) {
            Swal.fire('Error', 'No se pudo cargar el reclamo', 'error');
            navigate('/reclamos');
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        try {
            setSaving(true);
            await atenderReclamo(id, { estado, resolucion });
            Swal.fire('Guardado', 'El reclamo ha sido actualizado', 'success');
            fetchData(); // Recargar datos
        } catch (error) {
            Swal.fire('Error', 'No se pudo actualizar el reclamo', 'error');
        } finally {
            setSaving(false);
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

    if (!reclamo) return null;

    return (
        <Container maxWidth="md" sx={{ py: 4 }}>
            <Button
                variant="text"
                onClick={() => navigate('/reclamos')}
                sx={{ mb: 2 }}
            >
                &larr; Volver a la lista
            </Button>

            <Card sx={{ mb: 3 }} elevation={3}>
                <CardHeader
                    title={
                        <Box display="flex" justifyContent="space-between" alignItems="center">
                            <Typography variant="h6">Reclamo #{reclamo.id}</Typography>
                            <Chip
                                label={reclamo.estado}
                                color={getStatusColor(reclamo.estado)}
                            />
                        </Box>
                    }
                    subheader={`Creado el ${new Date(reclamo.fecha_creacion).toLocaleDateString()}`}
                />
                <Divider />
                <CardContent>
                    <Grid container spacing={2}>
                        <Grid item xs={12}>
                            <Typography variant="subtitle2">Cliente</Typography>
                            <Typography variant="body1">{reclamo.cliente_nombre}</Typography>
                        </Grid>
                        <Grid item xs={12}>
                            <Typography variant="subtitle2">Tipo de Reclamo</Typography>
                            <Typography variant="body1">{reclamo.tipo}</Typography>
                        </Grid>
                        <Grid item xs={12}>
                            <Paper variant="outlined" sx={{ p: 2, bgcolor: 'background.default' }}>
                                <Typography variant="subtitle2" gutterBottom>Descripción</Typography>
                                <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap' }}>
                                    {reclamo.descripcion}
                                </Typography>
                            </Paper>
                        </Grid>
                        {reclamo.atendido_por && (
                            <Grid item xs={12}>
                                <Typography variant="caption" color="textSecondary">
                                    Ultima actualización por: {reclamo.atendido_nombre}
                                </Typography>
                            </Grid>
                        )}
                    </Grid>
                </CardContent>
            </Card>

            <Card elevation={3}>
                <CardHeader title="Resolución / Gestión" />
                <CardContent>
                    <Grid container spacing={3}>
                        <Grid item xs={12}>
                            <TextField
                                select
                                label="Estado"
                                fullWidth
                                value={estado}
                                onChange={(e) => setEstado(e.target.value)}
                            >
                                <MenuItem value="PENDIENTE">PENDIENTE</MenuItem>
                                <MenuItem value="EN_PROCESO">EN PROCESO</MenuItem>
                                <MenuItem value="RESUELTO">RESUELTO</MenuItem>
                                <MenuItem value="CERRADO">CERRADO</MenuItem>
                            </TextField>
                        </Grid>

                        <Grid item xs={12}>
                            <TextField
                                label="Resolución / Respuesta"
                                multiline
                                rows={4}
                                fullWidth
                                value={resolucion}
                                onChange={(e) => setResolucion(e.target.value)}
                                placeholder="Ingrese la respuesta o resolución del caso..."
                            />
                        </Grid>

                        <Grid item xs={12} display="flex" justifyContent="flex-end">
                            <Button
                                variant="contained"
                                color="primary"
                                onClick={handleSave}
                                disabled={saving}
                            >
                                {saving ? 'Guardando...' : 'Guardar Cambios'}
                            </Button>
                        </Grid>
                    </Grid>
                </CardContent>
            </Card>
        </Container>
    );
};

export default ReclamoDetailMUI;
