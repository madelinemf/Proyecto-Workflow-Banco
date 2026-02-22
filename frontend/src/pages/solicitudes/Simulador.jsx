// src/pages/solicitudes/Simulador.jsx
import React, { useState } from 'react';
import { useTheme } from '@mui/material';
import { simular } from '../../services/simulador';

export default function Simulador() {
  const theme = useTheme();
  const [monto, setMonto] = useState(85000);
  const [plazo, setPlazo] = useState(48);
  const [tna, setTna] = useState(12.49);
  const [data, setData] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    // Validaciones simples en front
    if (!monto || monto <= 0) return setError('El monto debe ser mayor a 0.');
    if (!plazo || plazo < 1) return setError('El plazo debe ser al menos 1 mes.');
    if (!tna || tna <= 0) return setError('La TNA debe ser mayor a 0.');

    setBusy(true);
    try {
      const res = await simular({
        monto: Number(monto),
        plazo_meses: Number(plazo),
        tasa_nominal_anual: Number(tna),
      });
      setData(res);
    } catch (err) {
      // Mensaje legible al usuario
      const apiMsg =
        err?.response?.data?.detail ||
        err?.response?.data?.error ||
        err?.message ||
        'No se pudo calcular la simulación.';
      setError(String(apiMsg));
      setData(null);
    } finally {
      setBusy(false);
    }
  };

  const headerStyle = {
    color: theme.palette.mode === 'dark' ? '#ffffff' : theme.palette.text.primary,
    fontWeight: 700,
    letterSpacing: '-0.5px'
  };

  return (
    <div style={{ maxWidth: 900 }}>
      <h2 style={{ ...headerStyle, textAlign: 'center', marginBottom: '24px' }}>Simulador de Crédito</h2>

      <form
        onSubmit={onSubmit}
        className="panel"
        style={{ display: 'grid', gap: 16, gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}
      >
        <label className="field">
          <span>Monto</span>
          <input
            type="number"
            className="input"
            value={monto}
            onChange={(e) => setMonto(+e.target.value)}
            placeholder="Ej: 85000"
            aria-label="Monto a financiar"
          />
        </label>

        <label className="field">
          <span>Plazo (meses)</span>
          <input
            type="number"
            className="input"
            value={plazo}
            onChange={(e) => setPlazo(+e.target.value)}
            placeholder="Ej: 48"
            aria-label="Plazo en meses"
          />
        </label>

        <label className="field">
          <span>TNA (%)</span>
          <input
            type="number"
            step="0.01"
            className="input"
            value={tna}
            onChange={(e) => setTna(+e.target.value)}
            placeholder="Ej: 12.49"
            aria-label="Tasa nominal anual"
          />
        </label>

        <button className="btn" disabled={busy} style={{ gridColumn: '1 / -1', marginTop: 8 }}>
          {busy ? 'Calculando…' : 'Simular'}
        </button>
      </form>

      {/* Resultados de Resumen - fuera del form logicamente, pero dentro visualmente si se quiere */}
      {data?.resumen && (
        <div className="panel" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '16px', marginTop: '20px' }}>
          <div>
            <div style={{ fontSize: 12, color: theme.palette.text.secondary }}>Moneda</div>
            <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>{data.resumen.moneda || 'BOB'}</div>
          </div>
          <div>
            <div style={{ fontSize: 12, color: theme.palette.text.secondary }}>Cuota (ref.)</div>
            <div style={{ fontWeight: 700, fontSize: '1.1rem', color: theme.palette.primary.main }}>
              {Number(data.resumen.cuota ?? 0).toFixed(2)}
            </div>
          </div>
          <div>
            <div style={{ fontSize: 12, color: theme.palette.text.secondary }}>Total capital</div>
            <div style={{ fontWeight: 700 }}>
              {Number(data.resumen.total_capital ?? 0).toFixed(2)}
            </div>
          </div>
          <div>
            <div style={{ fontSize: 12, color: theme.palette.text.secondary }}>Total interés</div>
            <div style={{ fontWeight: 700 }}>
              {Number(data.resumen.total_interes ?? 0).toFixed(2)}
            </div>
          </div>
          <div>
            <div style={{ fontSize: 12, color: theme.palette.text.secondary }}>Total a pagar</div>
            <div style={{ fontWeight: 700 }}>
              {Number(data.resumen.total_cuotas ?? 0).toFixed(2)}
            </div>
          </div>
          {/* Línea inferior con el ajuste total si aplica */}
          <div style={{ gridColumn: '1 / -1', marginTop: 8, fontSize: 12, color: theme.palette.text.secondary, borderTop: `1px solid ${theme.palette.divider}`, paddingTop: 8 }}>
            Ajuste por redondeo: <b>{Number(data.resumen.redondeo_ajuste_total ?? 0).toFixed(2)}</b>
          </div>
        </div>
      )}

      {error && (
        <div className="panel" style={{ color: theme.palette.error.main, background: theme.palette.error.light + '20', borderColor: theme.palette.error.main }}>
          {error}
        </div>
      )}

      {data && (
        <div className="panel">
          <h3 style={{ ...headerStyle, margin: '0 0 16px 0', fontSize: '1.2rem' }}>Tabla de Amortización</h3>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Vencimiento</th>
                  <th>Capital</th>
                  <th>Interés</th>
                  <th>Cuota</th>
                  <th>Saldo</th>
                </tr>
              </thead>
              <tbody>
                {data.cuotas?.map((c) => (
                  <tr key={c.nro_cuota}>
                    <td>{c.nro_cuota}</td>
                    <td>{c.fecha_vencimiento}</td>
                    <td>{Number(c.capital).toFixed(2)}</td>
                    <td>{Number(c.interes).toFixed(2)}</td>
                    <td>{Number(c.cuota).toFixed(2)}</td>
                    <td>{Number(c.saldo).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <style>{`
        .panel {
           background: ${theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.02)' : '#fff'};
           padding: 20px;
           border-radius: 12px;
           margin: 20px 0;
           border: 1px solid ${theme.palette.divider};
           color: ${theme.palette.text.primary};
           box-shadow: ${theme.shadows[1]};
        }
        .field { display:flex; flex-direction:column; gap:8px; color: ${theme.palette.text.secondary}; font-weight: 500; font-size: 0.9rem; }
        .input {
           padding: 10px 12px;
           border: 1px solid ${theme.palette.divider};
           border-radius: 8px;
           background-color: ${theme.palette.background.paper};
           color: ${theme.palette.text.primary};
           font-family: inherit;
           font-size: 1rem;
           outline: none;
           transition: border-color 0.2s;
        }
        .input:focus {
           border-color: ${theme.palette.primary.main};
        }
        .btn {
           background: ${theme.palette.primary.main};
           color: #fff;
           border: none;
           border-radius: 8px;
           padding: 12px 20px;
           font-weight: 600;
           cursor: pointer;
           transition: background-color 0.2s;
        }
        .btn:hover { background-color: ${theme.palette.primary.dark}; }
        .btn:disabled { opacity: 0.6; cursor: not-allowed; }

        .table-wrap { overflow:auto; }
        .table { width:100%; border-collapse:collapse; background: transparent; }
        .table th {
           border-bottom: 2px solid ${theme.palette.divider};
           padding: 12px;
           text-align: left;
           font-weight: 600;
           color: ${theme.palette.text.secondary};
           font-size: 0.85rem;
           text-transform: uppercase;
        }
        .table td {
           border-bottom: 1px solid ${theme.palette.divider};
           padding: 12px;
           color: ${theme.palette.text.primary};
           font-size: 0.95rem;
        }
        .table tr:last-child td { border-bottom: none; }
      `}</style>
    </div>
  );
}
