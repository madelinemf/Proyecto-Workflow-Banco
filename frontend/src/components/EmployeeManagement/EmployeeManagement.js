import React, { useEffect, useMemo, useState } from 'react';
import { useTheme } from '@mui/material';
import api from '../../api/http';
import './EmployeeManagement.css';

export default function EmployeeManagement() {
  const [rows, setRows] = useState([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const [filters, setFilters] = useState({
    q: '',
    departamento: '',
    puede_aprobar: '',
  });

  const theme = useTheme();

  useEffect(() => {
    const load = async () => {
      setBusy(true); setErr('');
      try {
        const { data } = await api.get('/users/');
        const onlyEmployees = (Array.isArray(data) ? data : data?.results || [])
          .filter(u => !!u.empleado_info);
        setRows(onlyEmployees);
      } catch (e) {
        console.error('Fetch employees error:', e);
        setErr('Error al cargar los empleados');
        setRows([]);
      } finally {
        setBusy(false);
      }
    };
    load();
  }, []);

  const filtered = useMemo(() => {
    const q = filters.q.toLowerCase().trim();
    return rows.filter(u => {
      const ei = u.empleado_info || {};
      const ui = ei.user_info || u;

      const matchQ =
        ui.username?.toLowerCase().includes(q) ||
        ui.first_name?.toLowerCase().includes(q) ||
        ui.last_name?.toLowerCase().includes(q) ||
        ei.codigo_empleado?.toLowerCase().includes(q);

      const matchDep = !filters.departamento || ei.departamento === filters.departamento;

      const matchApr =
        filters.puede_aprobar === '' ||
        (filters.puede_aprobar === 'true' && ei.puede_aprobar_creditos) ||
        (filters.puede_aprobar === 'false' && !ei.puede_aprobar_creditos);

      return matchQ && matchDep && matchApr;
    });
  }, [rows, filters]);

  const headerStyle = {
    color: theme.palette.mode === 'dark' ? '#ffffff' : theme.palette.text.primary,
    fontWeight: 700,
    letterSpacing: '-0.5px'
  };

  if (busy) return <div style={{ padding: '20px', textAlign: 'center', color: theme.palette.text.secondary }}>Cargando empleados…</div>;

  return (
    <div className="employee-management-container">
      <h2 style={headerStyle}>Gestión de Personal</h2>

      {err && <div className="error-message" style={{ color: theme.palette.error.main, background: theme.palette.error.light + '20' }}>{err}</div>}

      <div className="filters">
        <input
          type="text"
          name="q"
          placeholder="Buscar por nombre, usuario o código"
          value={filters.q}
          onChange={(e) => setFilters({ ...filters, q: e.target.value })}
          className="search-input"
        />
        <select
          name="departamento"
          value={filters.departamento}
          onChange={(e) => setFilters({ ...filters, departamento: e.target.value })}
        >
          <option value="">Todos los departamentos</option>
          <option value="CREDITO">Crédito</option>
          <option value="ADMIN">Administración</option>
          <option value="TESORERIA">Tesorería</option>
          <option value="ATENCION">Atención al Cliente</option>
        </select>
        <select
          name="puede_aprobar"
          value={filters.puede_aprobar}
          onChange={(e) => setFilters({ ...filters, puede_aprobar: e.target.value })}
        >
          <option value="">Todos</option>
          <option value="true">Puede aprobar</option>
          <option value="false">No puede aprobar</option>
        </select>
      </div>

      <div className="employees-list">
        <h3 style={headerStyle}>Lista de Empleados</h3>
        {filtered.length === 0 ? (
          <p style={{ color: theme.palette.text.secondary }}>No hay empleados registrados.</p>
        ) : (
          <div className="table-wrapper">
            <table className="employees-table">
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Usuario</th>
                  <th>Nombre</th>
                  <th>Email</th>
                  <th>Departamento</th>
                  <th>Salario</th>
                  <th>Supervisor</th>
                  <th>Aprobar Créditos</th>
                  <th>Límite</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(u => {
                  const ei = u.empleado_info || {};
                  const ui = ei.user_info || u;
                  return (
                    <tr key={u.id}>
                      <td style={{ fontFamily: 'monospace', fontWeight: 600 }}>{ei.codigo_empleado || '—'}</td>
                      <td>{ui.username}</td>
                      <td>{`${ui.first_name || ''} ${ui.last_name || ''}`.trim() || '—'}</td>
                      <td>{ui.email}</td>
                      <td>{ei.departamento || '—'}</td>
                      <td>{ei.salario ?? '—'}</td>
                      <td>{ei.es_supervisor ? 'Sí' : 'No'}</td>
                      <td>{ei.puede_aprobar_creditos ? 'Sí' : 'No'}</td>
                      <td>{ei.limite_aprobacion ?? '—'}</td>
                      <td>
                        <span style={{
                          padding: '4px 8px', borderRadius: '4px', fontSize: '0.85rem',
                          backgroundColor: ui.is_active ? theme.palette.success.main + '20' : theme.palette.error.main + '20',
                          color: ui.is_active ? theme.palette.success.main : theme.palette.error.main
                        }}>
                          {ui.is_active ? 'Activo' : 'Inactivo'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <style>{`
        .employee-management-container {
          color: ${theme.palette.text.primary};
          font-family: ${theme.typography.fontFamily};
        }
        .filters {
           display: flex;
           gap: 12px;
           margin-bottom: 24px;
           flex-wrap: wrap;
        }
        .filters input, .filters select {
           padding: 10px 16px;
           border-radius: 8px;
           border: 1px solid ${theme.palette.divider};
           background-color: ${theme.palette.background.paper};
           color: ${theme.palette.text.primary};
           font-family: inherit;
           font-size: 0.95rem;
           outline: none;
           transition: border-color 0.2s;
        }
        .filters input:focus, .filters select:focus {
           border-color: ${theme.palette.primary.main};
        }
        .table-wrapper {
           overflow-x: auto;
           border-radius: 12px;
           border: 1px solid ${theme.palette.divider};
           background: ${theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.02)' : '#fff'};
        }
        .employees-table {
           width: 100%;
           border-collapse: collapse;
        }
        .employees-table th {
           background-color: ${theme.palette.mode === 'dark' ? 'rgba(0,0,0,0.2)' : '#f8f9fa'};
           color: ${theme.palette.text.secondary};
           font-weight: 600;
           text-transform: uppercase;
           font-size: 0.75rem;
           letter-spacing: 1px;
           padding: 16px;
           text-align: left;
           border-bottom: 1px solid ${theme.palette.divider};
        }
        .employees-table td {
           padding: 16px;
           border-bottom: 1px solid ${theme.palette.divider};
           color: ${theme.palette.text.primary};
           font-size: 0.9rem;
        }
        .employees-table tr:last-child td {
           border-bottom: none;
        }
      `}</style>
    </div>
  );
}
