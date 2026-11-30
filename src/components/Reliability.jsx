import { reliabilityLabel, reliabilityPct } from '../utils/stats';

// Indicador "cuántas tomas me faltan" con barra de avance
export default function Reliability({ r, compact }) {
  return (
    <div className={`rel-row${compact ? ' compact' : ''}`}>
      <span className={`rel-chip rel-${r.status}`}>{reliabilityLabel(r)}</span>
      <div className={`rel-meter rel-${r.status}`} aria-hidden="true"><div style={{ width: `${reliabilityPct(r)}%` }} /></div>
      {r.cv != null && !compact && <span className="rel-cv">variación {Math.round(r.cv * 100)}%</span>}
    </div>
  );
}
