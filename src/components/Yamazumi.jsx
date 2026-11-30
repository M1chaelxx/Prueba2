import { buildYamazumi, TIPOS_ACC, tipoOf } from '../utils/yamazumi';

const clip = (t, n) => (t.length > n ? `${t.slice(0, n - 1)}…` : t);
const niceStep = max => { const raw = max / 5; const p = 10 ** Math.floor(Math.log10(raw)); const m = raw / p; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * p; };

// Gráfico Yamazumi: una barra apilada por puesto, con sus acciones coloreadas por clasificación
export default function Yamazumi({ rows, taktTime }) {
  const y = buildYamazumi(rows);
  const bars = y.bars;
  if (!bars.some(b => b.total > 0)) return null;

  const n = bars.length;
  const W = Math.max(360, n * 96 + 70), H = 380, L = 46, R = 14, T = 28, B = 58;
  const maxV = Math.max(...bars.map(b => b.total), taktTime || 0, 1) * 1.12;
  const step = niceStep(maxV);
  const yy = v => H - B - (v / maxV) * (H - B - T);
  const bw = (W - L - R) / n;
  const ticks = []; for (let v = 0; v <= maxV; v += step) ticks.push(v);

  return (
    <div className="yama">
      <div className="yama-scroll">
        <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ minWidth: Math.min(W, n * 62 + 60) }} role="img" aria-label="Gráfico Yamazumi">
          {ticks.map(v => (
            <g key={v}>
              <line x1={L} x2={W - R} y1={yy(v)} y2={yy(v)} stroke="var(--border)" />
              <text x={L - 6} y={yy(v) + 4} fontSize="11" textAnchor="end" fill="var(--text2)">{v}s</text>
            </g>
          ))}
          {bars.map((b, i) => {
            const x = L + i * bw + bw * 0.16, w = bw * 0.68;
            let acc = 0;
            const over = taktTime && b.total > taktTime;
            return (
              <g key={b.num}>
                {b.segs.map((g, k) => {
                  const y0 = yy(acc + g.s), h = yy(acc) - y0; acc += g.s;
                  return (
                    <g key={k}>
                      <rect x={x} y={y0} width={w} height={h} fill={tipoOf(g.tipo).color} stroke="#fff" strokeWidth="1.5">
                        <title>{`${g.label}: ${g.s.toFixed(2)} s · ${tipoOf(g.tipo).label}`}</title>
                      </rect>
                      {h >= 15 && <text x={x + w / 2} y={y0 + h / 2 - (h >= 28 ? 2 : -4)} fontSize="10" fontWeight="600" textAnchor="middle" fill="#fff">{clip(g.label, Math.max(6, Math.floor(w / 6.2)))}</text>}
                      {h >= 28 && <text x={x + w / 2} y={y0 + h / 2 + 11} fontSize="10" textAnchor="middle" fill="#fff">{g.s.toFixed(1)}s</text>}
                    </g>
                  );
                })}
                {b.total > 0 && <text x={x + w / 2} y={yy(b.total) - 7} fontSize="13" fontWeight="800" textAnchor="middle" fill={over ? '#dc2626' : 'var(--text)'}>{b.total.toFixed(1)}s{over ? ' ▲' : ''}</text>}
                <text x={x + w / 2} y={H - B + 18} fontSize="12" fontWeight="700" textAnchor="middle" fill="var(--text)">P{String(b.num).padStart(2, '0')}</text>
                <text x={x + w / 2} y={H - B + 33} fontSize="10" textAnchor="middle" fill="var(--text2)">{clip(b.nombre, 14)}</text>
              </g>
            );
          })}
          {taktTime > 0 && (
            <g>
              <line x1={L} x2={W - R} y1={yy(taktTime)} y2={yy(taktTime)} stroke="#2563eb" strokeWidth="2.5" strokeDasharray="7,5" />
              <text x={W - R - 2} y={yy(taktTime) - 6} fontSize="12" fontWeight="800" textAnchor="end" fill="#2563eb">Takt {taktTime} s</text>
            </g>
          )}
        </svg>
      </div>

      <div className="yama-legend">
        {TIPOS_ACC.filter(t => t.id || y.pct.sin > 0).map(t => {
          const k = t.id || 'sin';
          return (
            <span key={k} className="yama-chip">
              <i style={{ background: t.color }} />
              {t.label}{y.total > 0 ? <b> {y.pct[k].toFixed(0)}%</b> : null}
            </span>
          );
        })}
        {taktTime > 0 && <span className="yama-chip takt"><i /> Takt Time</span>}
      </div>

      <div className="yama-kpis">
        {y.balance != null && (
          <div className="yama-kpi"><span>Balanceo de línea</span><strong className={y.balance >= 85 ? 'ok' : y.balance >= 70 ? 'warn' : 'over'}>{y.balance.toFixed(0)}%</strong></div>
        )}
        {y.maxBar && <div className="yama-kpi"><span>Puesto más cargado</span><strong>P{String(y.maxBar.num).padStart(2, '0')} · {y.max.toFixed(1)}s</strong></div>}
        <div className="yama-kpi"><span>Tiempo con valor agregado</span><strong>{y.pct.va.toFixed(0)}%</strong></div>
        <div className="yama-kpi"><span>Desperdicio</span><strong className={y.pct.nva > 0 ? 'over' : ''}>{y.pct.nva.toFixed(0)}%</strong></div>
      </div>
      {y.pct.sin > 50 && <p className="hint">Para aprovechar el Yamazumi, clasificá las acciones como valor agregado, necesaria sin valor o desperdicio en la pantalla de acciones del puesto.</p>}
    </div>
  );
}
