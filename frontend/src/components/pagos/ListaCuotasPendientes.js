// components/pagos/ListaCuotasPendientes.js
import React, { useState, useEffect } from 'react';
import { pagoService } from '../../services/pagoService';
import FormularioPagoStripe from './FormularioPagoStripe';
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
  Typography,
  Tabs,
  Tab,
  useTheme,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Chip
} from "@mui/material";

const ListaCuotasPendientes = () => {
  const theme = useTheme();
  const [activeTab, setActiveTab] = useState('pendientes');
  const [activeData, setActiveData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Stripe
  const [cuotaSeleccionada, setCuotaSeleccionada] = useState(null);

  // Manual Payment
  const [modalManualOpen, setModalManualOpen] = useState(false);
  const [cuotaManual, setCuotaManual] = useState(null);
  const [manualData, setManualData] = useState({ metodo: 'EFECTIVO', referencia: '', observacion: '' });
  const [savingManual, setSavingManual] = useState(false);

  useEffect(() => {
    cargarDatos();
  }, [activeTab]);

  const cargarDatos = async () => {
    setLoading(true);
    setError('');
    try {
      let response;
      if (activeTab === 'pendientes') {
        response = await pagoService.getCuotasPendientes();
      } else {
        response = await pagoService.getHistorialPagos();
      }
      setActiveData(response.data || []);
    } catch (err) {
      console.error(err);
      setError('Error al cargar la información. Intente nuevamente.');
    } finally {
      setLoading(false);
    }
  };

  const seleccionarCuota = (cuota) => {
    setCuotaSeleccionada(cuota);
  };

  const abrirPagoManual = (cuota) => {
    setCuotaManual(cuota);
    // Inicializar con el saldo pendiente, no la cuota original
    setManualData({
      metodo: 'EFECTIVO',
      referencia: '',
      observacion: '',
      monto: cuota.saldo
    });
    setModalManualOpen(true);
  };

  const handlePagoExitoso = () => {
    setCuotaSeleccionada(null);
    cargarDatos();
  };

  const handleSaveManual = async () => {
    try {
      setSavingManual(true);
      await pagoService.registrarPagoManual({
        cuota_id: cuotaManual.id,
        ...manualData
      });
      setModalManualOpen(false);
      setCuotaManual(null);
      cargarDatos();
      // Optional: Show success toast
    } catch (error) {
      alert('Error al registrar pago manual');
    } finally {
      setSavingManual(false);
    }
  };

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  // Styles
  const tableHeadStyle = { backgroundColor: theme.palette.primary.main };
  const tableHeaderCellStyle = { color: "#fff", fontWeight: "bold" };

  return (
    <Box sx={{ p: 4, minHeight: "100vh" }}>

      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={activeTab} onChange={handleTabChange}>
          <Tab label="📋 Cuotas Pendientes" value="pendientes" />
          <Tab label="📜 Historial de Pagos" value="historial" />
        </Tabs>
      </Box>

      {loading && <Typography align="center">Cargando información...</Typography>}
      {error && <Typography color="error" sx={{ mb: 2 }}>{error}</Typography>}

      {!loading && !error && activeData.length === 0 && (
        <Paper sx={{ p: 3, textAlign: 'center', backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.05)' : '#f5f5f5' }}>
          <Typography>🎉 No hay registros para mostrar.</Typography>
        </Paper>
      )}

      {/* PENDIENTES */}
      {!loading && !error && activeData.length > 0 && activeTab === 'pendientes' && (
        <TableContainer component={Paper} elevation={2} sx={{ borderRadius: 2 }}>
          <Table sx={{ minWidth: 650 }}>
            <TableHead sx={tableHeadStyle}>
              <TableRow>
                <TableCell sx={tableHeaderCellStyle}>Cliente</TableCell>
                <TableCell sx={tableHeaderCellStyle}>Producto</TableCell>
                <TableCell sx={tableHeaderCellStyle}>Cuota #</TableCell>
                <TableCell sx={tableHeaderCellStyle}>Monto Cuota</TableCell>
                <TableCell sx={tableHeaderCellStyle}>Saldo Pendiente</TableCell>
                <TableCell sx={tableHeaderCellStyle}>Vencimiento</TableCell>
                <TableCell sx={tableHeaderCellStyle}>Estado</TableCell>
                <TableCell sx={tableHeaderCellStyle}>Acciones</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {activeData.map((c) => {
                const clienteNombre = c.plan?.solicitud?.cliente?.user?.first_name || 'Mi Cuota';
                // Calculamos si es pago parcial
                const esPagoParcial = parseFloat(c.saldo) < parseFloat(c.cuota);

                return (
                  <TableRow key={c.id} hover>
                    <TableCell>{clienteNombre}</TableCell>
                    <TableCell>{c.producto_info?.nombre || 'Crédito'}</TableCell>
                    <TableCell>{c.nro_cuota}</TableCell>
                    <TableCell>Bs. {parseFloat(c.cuota).toFixed(2)}</TableCell>
                    <TableCell>
                      <Typography fontWeight="bold" color="error">
                        Bs. {parseFloat(c.saldo).toFixed(2)}
                      </Typography>
                      {esPagoParcial && <Typography variant="caption" color="text.secondary">(Parcial)</Typography>}
                    </TableCell>
                    <TableCell>{new Date(c.fecha_vencimiento).toLocaleDateString()}</TableCell>
                    <TableCell><Chip label="Pendiente" color="warning" size="small" variant="outlined" /></TableCell>
                    <TableCell>
                      <Box display="flex" gap={1}>

                        <Button
                          variant="contained"
                          size="small"
                          color="success"
                          onClick={() => abrirPagoManual(c)}
                        >
                          Manual
                        </Button>
                      </Box>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* HISTORIAL */}
      {!loading && !error && activeData.length > 0 && activeTab === 'historial' && (
        <TableContainer component={Paper} elevation={2} sx={{ borderRadius: 2 }}>
          <Table sx={{ minWidth: 650 }}>
            <TableHead sx={tableHeadStyle}>
              <TableRow>
                <TableCell sx={tableHeaderCellStyle}>Fecha</TableCell>
                <TableCell sx={tableHeaderCellStyle}>Cliente</TableCell>
                <TableCell sx={tableHeaderCellStyle}>Producto</TableCell>
                <TableCell sx={tableHeaderCellStyle}>Cuota #</TableCell>
                <TableCell sx={tableHeaderCellStyle}>Monto Pagado</TableCell>
                <TableCell sx={tableHeaderCellStyle}>Método</TableCell>
                <TableCell sx={tableHeaderCellStyle}>Ref</TableCell>
                <TableCell sx={tableHeaderCellStyle}>Estado</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {activeData.map((t, idx) => (
                <TableRow key={t.id || idx} hover>
                  <TableCell>{new Date(t.fecha).toLocaleDateString()}</TableCell>
                  <TableCell>{t.cliente || 'Yo'}</TableCell>
                  <TableCell>{t.producto}</TableCell>
                  <TableCell>{t.nro_cuota}</TableCell>
                  <TableCell>Bs. {parseFloat(t.monto).toFixed(2)}</TableCell>
                  <TableCell>{t.metodo || '-'}</TableCell>
                  <TableCell>{t.referencia || '-'}</TableCell>
                  <TableCell><Chip label={t.estado} color="success" size="small" variant="outlined" /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* STRIPE MODAL */}
      {cuotaSeleccionada && (
        <FormularioPagoStripe
          cuota={cuotaSeleccionada}
          onCancelar={() => setCuotaSeleccionada(null)}
          onExitoso={handlePagoExitoso}
        />
      )}

      {/* MANUAL PAYMENT MODAL */}
      <Dialog open={modalManualOpen} onClose={() => setModalManualOpen(false)}>
        <DialogTitle>Registrar Pago Manual</DialogTitle>
        <DialogContent>
          <Box component="form" sx={{ mt: 1, display: 'flex', flexDirection: 'column', gap: 2, minWidth: 300 }}>
            <Typography variant="body2">
              Cuota #{cuotaManual?.nro_cuota} -
              <strong> Saldo Pendiente: Bs. {cuotaManual?.saldo}</strong> (Total Cuota: {cuotaManual?.cuota})
            </Typography>

            <TextField
              label="Monto a Pagar (Bs)"
              type="number"
              fullWidth
              value={manualData.monto}
              onChange={(e) => setManualData({ ...manualData, monto: e.target.value })}
              helperText={`Máximo a pagar: ${cuotaManual?.saldo}`}
            />

            <TextField
              select
              label="Método de Pago"
              fullWidth
              value={manualData.metodo}
              onChange={(e) => setManualData({ ...manualData, metodo: e.target.value })}
            >
              <MenuItem value="EFECTIVO">Efectivo</MenuItem>
              <MenuItem value="TRANSFERENCIA">Transferencia Bancaria</MenuItem>
              <MenuItem value="QR">QR Simple</MenuItem>
              <MenuItem value="OTRO">Otro</MenuItem>
            </TextField>
            <TextField
              label="Referencia / Nro. Recibo"
              fullWidth
              value={manualData.referencia}
              onChange={(e) => setManualData({ ...manualData, referencia: e.target.value })}
            />
            <TextField
              label="Observación"
              fullWidth
              multiline
              rows={2}
              value={manualData.observacion}
              onChange={(e) => setManualData({ ...manualData, observacion: e.target.value })}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setModalManualOpen(false)}>Cancelar</Button>
          <Button onClick={handleSaveManual} variant="contained" disabled={savingManual}>
            {savingManual ? 'Registrando...' : 'Registrar Pago'}
          </Button>
        </DialogActions>
      </Dialog>

    </Box>
  );
};

export default ListaCuotasPendientes;