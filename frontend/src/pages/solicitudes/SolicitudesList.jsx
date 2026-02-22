import React, { useEffect, useMemo, useState } from 'react';
import { listSolicitudes } from '../../services/solicitudes';
import { Link } from 'react-router-dom';
import { useTheme } from '@mui/material';

const ESTADOS = ['TODOS', 'DRAFT', 'ENVIADA', 'EVALUADA', 'APROBADA', 'RECHAZADA'];

export default function SolicitudesList() {
  const [loading, setLoading] = useState(true);
  const [rows, setRows] = useState([]);
  const [err, setErr] = useState('');

  const [q, setQ] = useState('');              // búsqueda
  const [estado, setEstado] = useState('TODOS'); // filtro estado
  const [slaFilter, setSlaFilter] = useState(false); // filtro SLA (CU SLA)

  const theme = useTheme();

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setLoading(true);
        const data = await listSolicitudes(); // Trae sla_info gracias al serializer actualizado
        if (!mounted) return;
        setRows(data);
      } catch (e) {
        setErr('No se pudo cargar solicitudes');
      } finally {
        setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, []);

  const filtered = useMemo(() => {
    const qn = q.trim().toLowerCase();
    return rows.filter((r) => {
      const matchEstado = estado === 'TODOS' ? true : (r.estado || '').toUpperCase() === estado;

      // Filtro SLA: Si está activo, solo mostramos los que tienen > 80% consumido
      const matchSla = !slaFilter || (r.sla_info && r.sla_info.proximo_vencer);

      const nombre =
        r.cliente_panel?.nombre
        || `${r.cliente_info?.user_info?.first_name || ''} ${r.cliente_info?.user_info?.last_name || ''}`.trim()
        || r.cliente_nombre
        || `Cliente #${r.cliente}`;

      const doc =
        r.cliente_panel?.documento
        || r.cliente_info?.numero_documento
        || '';

      const matchQ =
        !qn ||
        nombre.toLowerCase().includes(qn) ||
        doc.toLowerCase().includes(qn) ||
        (r.id || '').toLowerCase().includes(qn);

      return matchEstado && matchQ && matchSla;
    });
  }, [rows, estado, q, slaFilter]);

  return (
    <div>
      <h2 style={{ color: theme.palette.text.primary }}>Solicitudes</h2>

      <div className="toolbar">
        <div className="left">
          <input
            className="input"
            placeholder="Buscar por cliente, documento o ID…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <select className="input" value={estado} onChange={(e) => setEstado(e.target.value)}>
            {ESTADOS.map((x) => (
              <option key={x} value={x}>{x}</option>
            ))}
          </select>

          {/* CU SLA Toggle */}
          <label style={{ display: 'flex', alignItems: 'center', gap: '5px', cursor: 'pointer', color: theme.palette.text.primary }}>
            <input
              type="checkbox"
              checked={slaFilter}
              onChange={(e) => setSlaFilter(e.target.checked)}
            />
            ⏰ Próximos a Vencer SLA
          </label>
        </div>
        <Link className="btn" to="/solicitudes/nueva">+ Nueva solicitud</Link>
      </div>

      {loading && <div style={{ color: theme.palette.text.secondary }}>Cargando...</div>}
      {err && <div style={{ color: 'crimson' }}>{err}</div>}
      {!loading && !filtered.length && <div style={{ color: theme.palette.text.secondary }}>No hay solicitudes que coincidan.</div>}

      {!!filtered.length && (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>ID</th><th>Cliente</th><th>Doc.</th>
                <th>Monto</th><th>Plazo</th><th>Tasa</th>
                <th>Estado</th><th>SLA</th><th>Creada</th><th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => {
                const nombre =
                  r.cliente_panel?.nombre
                  || `${r.cliente_info?.user_info?.first_name || ''} ${r.cliente_info?.user_info?.last_name || ''}`.trim()
                  || r.cliente_nombre
                  || `Cliente #${r.cliente}`;

                const doc =
                  r.cliente_panel?.documento
                  || r.cliente_info?.numero_documento
                  || '';

                // SLA Indicator
                let slaBadge = null;
                if (r.sla_info) {
                  if (r.sla_info.vencido) {
                    slaBadge = <span title={`Vencido (${r.sla_info.horas_transcurridas}h / ${r.sla_info.limite_horas}h)`} style={{ color: 'red' }}>⛔ {r.sla_info.porcentaje}%</span>;
                  } else if (r.sla_info.proximo_vencer) {
                    slaBadge = <span title={`Próximo a vencer (${r.sla_info.horas_transcurridas}h / ${r.sla_info.limite_horas}h)`} style={{ color: 'orange', fontWeight: 'bold' }}>⚠️ {r.sla_info.porcentaje}%</span>;
                  } else {
                    slaBadge = <span title={`${r.sla_info.horas_transcurridas}h / ${r.sla_info.limite_horas}h`} style={{ color: 'green' }}>✅ {r.sla_info.porcentaje}%</span>;
                  }
                } else {
                  slaBadge = <span style={{ color: '#aaa' }}>-</span>;
                }

                return (
                  <tr key={r.id}>
                    <td style={{ fontFamily: 'monospace' }}>{r.id.substring(0, 8)}...</td>
                    <td>{nombre}</td>
                    <td>{doc || '—'}</td>
                    <td>{r.monto}</td>
                    <td>{r.plazo_meses}</td>
                    <td>{r.tasa_nominal_anual}%</td>
                    <td><strong>{r.estado}</strong></td>
                    <td style={{ textAlign: 'center' }}>{slaBadge}</td>
                    <td>{new Date(r.created_at).toLocaleDateString()}</td>
                    <td><Link className="btn" to={`/solicitudes/${r.id}`}>Ver</Link></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}


      <style>{`
        .toolbar { display:flex; justify-content:space-between; align-items:center; margin:12px 0; gap:12px; }
        .left { display:flex; gap:8px; }
        .input { padding:8px; border:1px solid ${theme.palette.divider}; border-radius:6px; background: ${theme.palette.background.paper}; color: ${theme.palette.text.primary}; }
        .btn { background:#198754;color:#fff;padding:8px 12px;border-radius:6px;text-decoration:none; }
        .table-wrap { overflow:auto; }
        .table { width:100%; border-collapse: collapse; background: transparent; border-radius:8px; color: ${theme.palette.text.primary}; }
        .table th, .table td { padding:10px; border-bottom:1px solid ${theme.palette.divider}; text-align:left; }
      `}</style>
    </div>
  );
}
