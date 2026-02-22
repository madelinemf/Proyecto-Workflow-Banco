// src/pages/productos/RequisitosEditor.jsx
import React, { useEffect, useState } from 'react';
import { useTheme } from '@mui/material';
import { getProductos } from '../../services/productos';
import { listDocumentoTipos } from '../../services/documentos';
import { listRequisitos, createRequisito, updateRequisito, deleteRequisito } from '../../services/requisitos';

const TIPOS = ['PUBLICO', 'PRIVADO', 'INDEPENDIENTE'];

export default function RequisitosEditor() {
  const theme = useTheme();
  const [productos, setProductos] = useState([]);
  const [docTipos, setDocTipos] = useState([]);
  const [producto, setProducto] = useState('');
  const [tipo, setTipo] = useState('');
  const [rows, setRows] = useState([]);
  const [adding, setAdding] = useState({ documento: '', obligatorio: true });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const [p, d] = await Promise.all([getProductos(), listDocumentoTipos()]);
        setProductos(p);
        setDocTipos(d);
      } catch (e) { setErr('No se pudieron cargar catálogos.'); }
    })();
  }, []);

  const load = async () => {
    if (!producto || !tipo) { setRows([]); return; }
    setBusy(true);
    try {
      const data = await listRequisitos({ producto, tipo_trabajador: tipo });
      setRows(data);
    } finally { setBusy(false); }
  };

  useEffect(() => { load(); /* eslint-disable-next-line */ }, [producto, tipo]);

  const onAdd = async (e) => {
    e.preventDefault();
    if (!producto || !tipo || !adding.documento) return;
    setBusy(true);
    try {
      await createRequisito({
        producto: Number(producto),
        tipo_trabajador: tipo,
        documento: Number(adding.documento),
        obligatorio: !!adding.obligatorio
      });
      setAdding({ documento: '', obligatorio: true });
      await load();
    } catch (e) { setErr('No se pudo crear el requisito'); }
    finally { setBusy(false); }
  };

  const toggleOblig = async (r) => {
    setBusy(true);
    try {
      await updateRequisito(r.id, { obligatorio: !r.obligatorio });
      await load();
    } finally { setBusy(false); }
  };

  const remove = async (r) => {
    if (!window.confirm('¿Eliminar este requisito?')) return;
    setBusy(true);
    try {
      await deleteRequisito(r.id);
      await load();
    } finally { setBusy(false); }
  };

  const headerStyle = {
    color: theme.palette.mode === 'dark' ? '#ffffff' : theme.palette.text.primary,
    fontWeight: 700,
    letterSpacing: '-0.5px'
  };

  return (
    <div style={{ maxWidth: 900 }}>
      <h2 style={{ ...headerStyle, textAlign: 'center', marginBottom: '24px' }}>Editor de requisitos por producto</h2>

      <div className="panel" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div>
          <label>Producto</label>
          <select value={producto} onChange={e => setProducto(e.target.value)}>
            <option value="">-- Selecciona --</option>
            {productos.map(p => <option key={p.id} value={p.id}>{p.nombre} ({p.tipo})</option>)}
          </select>
        </div>
        <div>
          <label>Tipo de Trabajador</label>
          <select value={tipo} onChange={e => setTipo(e.target.value)}>
            <option value="">-- Selecciona --</option>
            {TIPOS.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
      </div>

      {!!producto && !!tipo && (
        <>
          <div className="panel">
            <h4 style={{ ...headerStyle, margin: '0 0 16px 0' }}>Requisitos configurados</h4>
            {busy ? <div style={{ color: theme.palette.text.secondary }}>Cargando…</div> : (
              <table className="table">
                <thead>
                  <tr>
                    <th>Documento</th>
                    <th>Vigencia (días)</th>
                    <th>Obligatorio</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map(r => (
                    <tr key={r.id}>
                      <td>{r.documento?.nombre} <span style={{ opacity: .6 }}>({r.documento?.codigo})</span></td>
                      <td>{r.documento?.vigencia_dias ?? '-'}</td>
                      <td>
                        <button className={`badge ${r.obligatorio ? 'bg-success' : 'bg-secondary'}`} onClick={() => toggleOblig(r)}>
                          {r.obligatorio ? 'Sí' : 'No'}
                        </button>
                      </td>
                      <td>
                        <button className="badge bg-danger" onClick={() => remove(r)}>Eliminar</button>
                      </td>
                    </tr>
                  ))}
                  {!rows.length && <tr><td colSpan={4} style={{ color: theme.palette.text.secondary }}>Sin requisitos aún</td></tr>}
                </tbody>
              </table>
            )}
          </div>

          <form onSubmit={onAdd} className="panel" style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: 12 }}>
            <select value={adding.documento} onChange={e => setAdding(a => ({ ...a, documento: e.target.value }))} required>
              <option value="">-- Añadir documento --</option>
              {docTipos.map(d => <option key={d.id} value={d.id}>{d.nombre} ({d.codigo})</option>)}
            </select>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, color: theme.palette.text.primary, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={adding.obligatorio}
                onChange={e => setAdding(a => ({ ...a, obligatorio: e.target.checked }))}
                style={{ width: 16, height: 16, accentColor: theme.palette.primary.main }}
              />
              Obligatorio
            </label>
            <button className="btn" disabled={busy}>Agregar</button>
          </form>
        </>
      )}

      {err && <div style={{ color: theme.palette.error.main, marginTop: 12 }}>{err}</div>}

      <style>{`
        .panel {
           background: ${theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.02)' : '#fff'};
           padding: 20px;
           border-radius: 12px;
           margin: 20px 0;
           border: 1px solid ${theme.palette.divider};
           color: ${theme.palette.text.primary};
        }
        select {
           padding: 10px 12px;
           border: 1px solid ${theme.palette.divider};
           border-radius: 8px;
           width: 100%;
           background-color: ${theme.palette.background.paper};
           color: ${theme.palette.text.primary};
           font-family: inherit;
           font-size: 0.95rem;
           outline: none;
        }
        select:focus {
           border-color: ${theme.palette.primary.main};
        }
        label {
           color: ${theme.palette.text.secondary};
           margin-bottom: 6px;
           display: block;
           font-size: 0.9rem;
           font-weight: 500;
        }
        .table { width:100%; border-collapse:collapse; }
        .table th {
           border-bottom: 2px solid ${theme.palette.divider};
           padding: 12px;
           text-align: left;
           font-weight: 600;
           color: ${theme.palette.text.secondary};
           font-size: 0.9rem;
        }
        .table td {
           border-bottom: 1px solid ${theme.palette.divider};
           padding: 12px;
           color: ${theme.palette.text.primary};
        }
        .btn {
           background: ${theme.palette.success.main};
           color: #fff;
           border: none;
           border-radius: 8px;
           padding: 10px 16px;
           font-weight: 600;
           cursor: pointer;
           transition: opacity 0.2s;
        }
        .btn:hover { opacity: 0.9; }
        .badge {
           padding: 6px 12px;
           border: none;
           border-radius: 20px;
           color: #fff;
           cursor: pointer;
           font-size: 0.8rem;
           font-weight: 600;
           transition: opacity 0.2s;
        }
        .badge:hover { opacity: 0.85; }
        .bg-success { background: ${theme.palette.success.main}; }
        .bg-secondary { background: ${theme.palette.grey[500]}; }
        .bg-danger { background: ${theme.palette.error.main}; }
      `}</style>
    </div>
  );
}
