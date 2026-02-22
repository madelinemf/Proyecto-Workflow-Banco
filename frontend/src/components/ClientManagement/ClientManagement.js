// src/components/ClientManagement/ClientManagement.js
import React, { useEffect, useMemo, useState } from 'react';
import { useTheme } from '@mui/material';
import api from '../../api/http';
import './ClientManagement.css';

export default function ClientManagement() {
  const [rows, setRows] = useState([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const [filters, setFilters] = useState({
    q: '',
    tipo_documento: '',
    preferencial: '',
  });

  useEffect(() => {
    const load = async () => {
      setBusy(true);
      setErr('');
      try {
        // Traemos clientes desde la API
        const { data } = await api.get('/clientes/');
        // data puede venir paginado o como array
        const clients = Array.isArray(data) ? data : data?.results || [];
        setRows(clients);
      } catch (e) {
        console.error('Fetch clients error:', e);
        setErr('Error al cargar los clientes');
        setRows([]);
      } finally {
        setBusy(false);
      }
    };
    load();
  }, []);

  const filtered = useMemo(() => {
    const q = filters.q.toLowerCase().trim();
    return rows.filter((c) => {
      const user = c.user_info || {};
      const matchQ =
        user.username?.toLowerCase().includes(q) ||
        user.first_name?.toLowerCase().includes(q) ||
        user.last_name?.toLowerCase().includes(q) ||
        (c.numero_documento || '').toLowerCase().includes(q);

      const matchTipo =
        !filters.tipo_documento || c.tipo_documento === filters.tipo_documento;

      const pref = c.es_cliente_preferencial === true;
      const matchPref =
        filters.preferencial === '' ||
        (filters.preferencial === 'true' && pref) ||
        (filters.preferencial === 'false' && !pref);

      return matchQ && matchTipo && matchPref;
    });
  }, [rows, filters]);

  const theme = useTheme();

  if (busy) return <div style={{ padding: '20px', textAlign: 'center', color: theme.palette.text.secondary }}>Cargando clientes…</div>;

  const headerStyle = {
    color: theme.palette.mode === 'dark' ? '#ffffff' : theme.palette.text.primary,
    fontWeight: 700,
    letterSpacing: '-0.5px'
  };

  return (
    <div className="client-management-container">
      <h2 style={headerStyle}>Gestión de Clientes</h2>

      {err && <div className="error-message" style={{ color: theme.palette.error.main, background: theme.palette.error.light + '20' }}>{err}</div>}

      <div className="filters">
        <input
          type="text"
          name="q"
          placeholder="Buscar por nombre, usuario o documento"
          value={filters.q}
          onChange={(e) => setFilters({ ...filters, q: e.target.value })}
          className="search-input"
        />

        <select
          name="tipo_documento"
          value={filters.tipo_documento}
          onChange={(e) => setFilters({ ...filters, tipo_documento: e.target.value })}
        >
          <option value="">Todos los documentos</option>
          <option value="CI">Cédula de Identidad</option>
          <option value="PAS">Pasaporte</option>
          <option value="NIT">NIT</option>
        </select>

        <select
          name="preferencial"
          value={filters.preferencial}
          onChange={(e) => setFilters({ ...filters, preferencial: e.target.value })}
        >
          <option value="">Todos</option>
          <option value="true">Preferenciales</option>
          <option value="false">Regulares</option>
        </select>
      </div>

      <div className="clients-list">
        <h3 style={headerStyle}>Lista de Clientes</h3>
        {filtered.length === 0 ? (
          <p style={{ color: theme.palette.text.secondary }}>No hay clientes registrados que coincidan.</p>
        ) : (
          <div className="table-wrapper">
            <table className="clients-table">
              <thead>
                <tr>
                  <th>Usuario</th>
                  <th>Nombre</th>
                  <th>Email</th>
                  <th>Documento</th>
                  <th>Teléfono</th>
                  <th>Ingresos</th>
                  <th>Preferencial</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((c) => {
                  const user = c.user_info || {};
                  return (
                    <tr key={c.id}>
                      <td style={{ fontWeight: 600 }}>{user.username || '—'}</td>
                      <td>{`${user.first_name || ''} ${user.last_name || ''}`.trim() || '—'}</td>
                      <td>{user.email || '—'}</td>
                      <td style={{ fontFamily: 'monospace', letterSpacing: '0.5px' }}>{c.numero_documento || '—'}</td>
                      <td>{c.telefono || '—'}</td>
                      <td>{c.ingresos_mensuales ?? '—'}</td>
                      <td>
                        <span
                          className={`client-type ${c.es_cliente_preferencial ? 'preferential' : 'regular'}`}
                          style={{
                            padding: '4px 12px',
                            borderRadius: '20px',
                            fontSize: '0.85rem',
                            fontWeight: 600,
                            backgroundColor: c.es_cliente_preferencial ? theme.palette.primary.main + '20' : theme.palette.action.hover,
                            color: c.es_cliente_preferencial ? theme.palette.primary.main : theme.palette.text.secondary
                          }}
                        >
                          {c.es_cliente_preferencial ? 'Sí' : 'No'}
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
        .client-management-container {
          color: ${theme.palette.text.primary};
          font-family: ${theme.typography.fontFamily};
        }
        h2, h3 {
           color: ${theme.palette.mode === 'dark' ? '#ffffff' : theme.palette.text.primary};
           font-weight: 700;
           letter-spacing: -0.5px;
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
        .clients-table {
           width: 100%;
           border-collapse: collapse;
        }
        .clients-table th {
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
        .clients-table td {
           padding: 16px;
           border-bottom: 1px solid ${theme.palette.divider};
           color: ${theme.palette.text.primary};
           font-size: 0.95rem;
        }
        .clients-table tr:last-child td {
           border-bottom: none;
        }
      `}</style>
    </div>
  );
}
