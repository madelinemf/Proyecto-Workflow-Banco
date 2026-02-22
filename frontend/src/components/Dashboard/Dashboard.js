import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/http";
import {
  Container,
  Grid,
  Card,
  Typography,
  Box,
  CircularProgress,
  Alert,
  useTheme,
  Paper,
  Button,
} from "@mui/material";
import {
  Group,
  Assignment,
  Security,
  AddCircleOutline,
  CloudUpload,
} from "@mui/icons-material";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip as RechartsTooltip,
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

export default function Dashboard() {
  const navigate = useNavigate();
  const [counts, setCounts] = useState({
    usuarios: 0,
    solicitudes: 0,
    roles: 0,
  });
  const [solicitudesData, setSolicitudesData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const theme = useTheme();

  useEffect(() => {
    const load = async () => {
      try {
        const [u, s, r] = await Promise.all([
          api.get("/users/"),
          api.get("/solicitudes/"),
          api.get("/roles/"),
        ]);

        const users = Array.isArray(u.data) ? u.data : u.data?.results || [];
        const sols = Array.isArray(s.data) ? s.data : s.data?.results || [];
        const roles = Array.isArray(r.data) ? r.data : r.data?.results || [];

        const mappings = {
          'DRAFT': 'PENDIENTE',
          'ENVIADA': 'PENDIENTE',
          'EVALUADA': 'EN REVISIÓN',
          'APROBADA': 'EVALUADA',
          'RECHAZADA': 'EVALUADA'
        };

        const initialStats = {
          'PENDIENTE': 0,
          'EN REVISIÓN': 0,
          'EVALUADA': 0
        };

        const statusCounts = sols.reduce((acc, curr) => {
          const raw = curr.estado || 'DRAFT';
          const label = mappings[raw] || 'PENDIENTE';
          acc[label] = (acc[label] || 0) + 1;
          return acc;
        }, initialStats);

        const pieData = Object.keys(statusCounts).map((key) => ({
          name: key,
          value: statusCounts[key],
        }));

        setCounts({
          usuarios: users.length,
          solicitudes: sols.length,
          roles: roles.length,
        });
        setSolicitudesData(pieData);
      } catch (err) {
        console.error(err);
        setError("Error cargando los datos del dashboard.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading)
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        height="100vh"
        bgcolor="#f4f6f8"
      >
        <CircularProgress />
      </Box>
    );

  if (error)
    return (
      <Container sx={{ mt: 4 }}>
        <Alert severity="error" sx={{ borderRadius: 2 }}>{error}</Alert>
      </Container>
    );

  // Status Specific Colors
  const STATUS_COLORS = {
    'PENDIENTE': '#B0BEC5',   // Gray
    'EN REVISIÓN': '#1E88E5', // Darker Blue
    'EVALUADA': '#29B6F6',    // Light Blue
  };

  // Mock Data for Area Chart (Payment History)
  const historyData = [
    { name: 'Ene', pago: 400 },
    { name: 'Feb', pago: 300 },
    { name: 'Mar', pago: 600 },
    { name: 'Abr', pago: 400 },
    { name: 'May', pago: 700 },
    { name: 'Jun', pago: 500 },
  ];

  const StatCard = ({ title, value, icon, gradient }) => (
    <Card
      elevation={0}
      sx={{
        height: "100%",
        display: "flex",
        alignItems: "center",
        p: 3,
        borderRadius: 4,
        boxShadow: "0px 4px 20px rgba(0,0,0,0.05)",
        transition: "transform 0.2s ease-in-out, box-shadow 0.2s ease-in-out",
        "&:hover": {
          transform: "translateY(-4px)",
          boxShadow: "0px 12px 24px rgba(0,0,0,0.1)",
        },
      }}
    >
      <Box
        sx={{
          p: 2,
          borderRadius: "16px",
          background: gradient, // Gradient background for icon
          mr: 3,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
        }}
      >
        {React.cloneElement(icon, { sx: { color: "#fff", fontSize: 32 } })}
      </Box>
      <Box>
        <Typography variant="h3" fontWeight="800" color="text.primary" sx={{ mb: 0.5 }}>
          {value}
        </Typography>
        <Typography variant="body1" fontWeight="500" color="text.secondary">
          {title}
        </Typography>
      </Box>
    </Card>
  );

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default", py: 4, px: 2 }}>
      <Container maxWidth="xl">
        <Typography
          variant="h4"
          gutterBottom
          fontWeight="800"
          color="text.primary"
          sx={{ mb: 4, letterSpacing: "-0.5px" }}
        >
          Bienvenidos a MiCredito
        </Typography>

        {/* Summary Cards */}
        <Grid container spacing={4} sx={{ mb: 6 }}>
          <Grid item xs={12} sm={6} md={4}>
            <StatCard
              title="Usuarios Totales"
              value={counts.usuarios}
              icon={<Group />}
              gradient="linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <StatCard
              title="Solicitudes Activas"
              value={counts.solicitudes}
              icon={<Assignment />}
              gradient="linear-gradient(135deg, #ff9a9e 0%, #fecfef 99%, #fecfef 100%)"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <StatCard
              title="Roles Configurados"
              value={counts.roles}
              icon={<Security />}
              gradient="linear-gradient(135deg, #84fab0 0%, #8fd3f4 100%)"
            />
          </Grid>
        </Grid>

        {/* 3-Column Layout: Charts & Actions */}
        <Grid container spacing={4}>
          {/* Card 1: Status Donut */}
          <Grid item xs={12} md={4}>
            <Paper
              elevation={0}
              sx={{
                p: 3,
                height: 400,
                borderRadius: 4,
                boxShadow: "0px 4px 20px rgba(0,0,0,0.05)",
                display: 'flex', flexDirection: 'column'
              }}
            >
              <Typography variant="h6" fontWeight="700" gutterBottom align="center">
                Estado de Solicitudes
              </Typography>
              <Box flexGrow={1} display="flex" justifyContent="center" alignItems="center">
                {solicitudesData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={solicitudesData}
                        cx="50%"
                        cy="50%"
                        innerRadius="60%"
                        outerRadius="80%"
                        paddingAngle={5}
                        dataKey="value"
                        label={false}
                      >
                        {solicitudesData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={STATUS_COLORS[entry.name] || '#999'} stroke="none" />
                        ))}
                      </Pie>
                      <text x="50%" y="50%" textAnchor="middle" dominantBaseline="middle">
                        <tspan x="50%" dy="-10" fontSize="32" fontWeight="800" fill={theme.palette.text.primary}>{counts.solicitudes}</tspan>
                        <tspan x="50%" dy="25" fontSize="14" fontWeight="500" fill={theme.palette.text.secondary}>Total</tspan>
                      </text>
                      <RechartsTooltip contentStyle={{ borderRadius: 8, border: "none" }} />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <Typography color="textSecondary">Sin datos</Typography>
                )}
              </Box>
              <Typography variant="body2" color="primary" fontWeight="bold" align="center" sx={{ mt: 1 }}>
                Pendiente / En Revisión / Evaluada
              </Typography>
            </Paper>
          </Grid>

          {/* Card 2: Payment History (Area Chart) */}
          <Grid item xs={12} md={4}>
            <Paper
              elevation={0}
              sx={{
                p: 3,
                height: 400,
                borderRadius: 4,
                boxShadow: "0px 4px 20px rgba(0,0,0,0.05)",
                display: 'flex', flexDirection: 'column'
              }}
            >
              <Typography variant="h6" fontWeight="700" gutterBottom>
                Historial de Pagos
              </Typography>
              <Box flexGrow={1} width="100%">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={historyData} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorPago" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#00C49F" stopOpacity={0.2} />
                        <stop offset="95%" stopColor="#00C49F" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E0E0E0" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#9e9e9e', fontSize: 12 }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#9e9e9e', fontSize: 12 }} />
                    <RechartsTooltip contentStyle={{ borderRadius: 8, border: "none" }} />
                    <Area type="monotone" dataKey="pago" stroke="#00C49F" strokeWidth={3} fillOpacity={1} fill="url(#colorPago)" />
                  </AreaChart>
                </ResponsiveContainer>
              </Box>
            </Paper>
          </Grid>

          {/* Card 3: Actions */}
          <Grid item xs={12} md={4}>
            <Paper
              elevation={0}
              sx={{
                p: 3,
                height: 400,
                borderRadius: 4,
                boxShadow: "0px 4px 20px rgba(0,0,0,0.05)",
                display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center',
                position: 'relative'
              }}
            >
              <Box position="absolute" top={16} right={16}>
                <Typography variant="caption" color="textSecondary" sx={{ cursor: 'pointer' }}>✕</Typography>
              </Box>

              <Typography variant="h6" fontWeight="700" align="center" gutterBottom sx={{ mb: 3 }}>
                Solicitar Nuevo Crédito
              </Typography>

              <Button
                variant="contained"
                startIcon={<AddCircleOutline />}
                fullWidth
                sx={{
                  mb: 2,
                  borderRadius: 3,
                  bgcolor: '#00C49F',
                  py: 1.5,
                  boxShadow: '0 4px 12px rgba(0, 196, 159, 0.4)',
                  fontSize: '1rem',
                  fontWeight: 600,
                  textTransform: 'none',
                  '&:hover': { bgcolor: '#00a887' }
                }}
                onClick={() => navigate('/solicitudes/nueva')}
              >
                Ver Detalles
              </Button>

              <Button
                variant="outlined"
                startIcon={<CloudUpload />}
                fullWidth
                sx={{
                  borderRadius: 3,
                  py: 1.5,
                  borderColor: '#E0E0E0',
                  color: '#666',
                  fontSize: '1rem',
                  fontWeight: 600,
                  textTransform: 'none',
                  '&:hover': { borderColor: '#BDBDBD', bgcolor: '#F5F5F5' }
                }}
                onClick={() => navigate('/solicitudes')}
              >
                Subir Documentos
              </Button>
            </Paper>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
}
