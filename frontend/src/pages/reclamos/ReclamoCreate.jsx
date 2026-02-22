import React, { useState, useEffect } from 'react';
import {
    Box,
    Typography,
    Container,
    Paper,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    TextField,
    Button,
    CircularProgress,
    Alert
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { fetchClientes } from '../../services/clientes';
import { createReclamo } from '../../services/reclamos';
import Swal from 'sweetalert2';

const ReclamoCreate = () => {
    const navigate = useNavigate();
    const [clientes, setClientes] = useState([]);
    const [loadingClientes, setLoadingClientes] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState(null);

    const [formData, setFormData] = useState({
        cliente: '',
        tipo: 'ATENCION',
        descripcion: ''
    });

    useEffect(() => {
        loadClientes();
    }, []);

    const loadClientes = async () => {
        try {
            setLoadingClientes(true);
            const data = await fetchClientes();
            setClientes(data);
            setError(null);
        } catch (err) {
            console.error("Error cargando clientes", err);
            setError("No se pudieron cargar los clientes.");
        } finally {
            setLoadingClientes(false);
        }
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.cliente || !formData.descripcion) {
            Swal.fire('Campos incompletos', 'Por favor complete todos los campos requeridos.', 'warning');
            return;
        }

        try {
            setSubmitting(true);
            await createReclamo(formData);
            await Swal.fire({
                title: 'Reclamo Registrado',
                text: 'El reclamo se ha registrado exitosamente.',
                icon: 'success',
                confirmButtonColor: '#20c997'
            });
            // Opcional: redirigir a la lista o limpiar el formulario
            setFormData({ cliente: '', tipo: 'ATENCION', descripcion: '' });
            navigate('/reclamos');
        } catch (err) {
            console.error("Error al crear reclamo", err);
            const errorMessage = err.response?.data
                ? JSON.stringify(err.response.data)
                : 'Hubo un problema al registrar el reclamo.';
            Swal.fire('Error', errorMessage, 'error');
        } finally {
            setSubmitting(false);
        }
    };

    if (loadingClientes) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" height="50vh">
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Container maxWidth="md" sx={{ py: 4 }}>
            <Paper elevation={3} sx={{ p: 4, borderRadius: 2 }}>
                <Typography variant="h5" component="h1" gutterBottom sx={{ mb: 3, fontWeight: 'bold' }}>
                    Nuevo Reclamo
                </Typography>

                {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

                <Box component="form" onSubmit={handleSubmit} noValidate>
                    <FormControl fullWidth margin="normal">
                        <InputLabel id="cliente-label">Cliente</InputLabel>
                        <Select
                            labelId="cliente-label"
                            name="cliente"
                            value={formData.cliente}
                            label="Cliente"
                            onChange={handleChange}
                        >
                            {clientes.map((c) => {
                                const nombre = c.user_info
                                    ? `${c.user_info.first_name} ${c.user_info.last_name}`
                                    : (c.user ? `${c.user.first_name} ${c.user.last_name}` : `Cliente ${c.id}`);
                                return (
                                    <MenuItem key={c.id} value={c.id}>
                                        {nombre}
                                    </MenuItem>
                                );
                            })}
                        </Select>
                    </FormControl>

                    <FormControl fullWidth margin="normal">
                        <InputLabel id="tipo-label">Tipo de Reclamo</InputLabel>
                        <Select
                            labelId="tipo-label"
                            name="tipo"
                            value={formData.tipo}
                            label="Tipo de Reclamo"
                            onChange={handleChange}
                        >
                            <MenuItem value="ATENCION">Atención al Cliente</MenuItem>
                            <MenuItem value="PRODUCTO">Producto Financiero</MenuItem>
                            <MenuItem value="SISTEMA">Falla de Sistema</MenuItem>
                            <MenuItem value="OTRO">Otro</MenuItem>
                        </Select>
                    </FormControl>

                    <TextField
                        margin="normal"
                        label="Descripción"
                        name="descripcion"
                        multiline
                        rows={6}
                        value={formData.descripcion}
                        onChange={handleChange}
                        fullWidth
                        placeholder="Describa el detalle del reclamo..."
                    />

                    <Box sx={{ mt: 4, display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                        <Button
                            variant="outlined"
                            color="inherit"
                            onClick={() => navigate('/reclamos')}
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="submit"
                            variant="contained"
                            color="primary"
                            disabled={submitting}
                            sx={{ minWidth: 150 }}
                        >
                            {submitting ? 'Guardando...' : 'Guardar Reclamo'}
                        </Button>
                    </Box>
                </Box>
            </Paper>
        </Container>
    );
};

export default ReclamoCreate;
