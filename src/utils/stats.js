// Confiabilidad de las tomas: ¿cuántas mediciones hacen falta para que el promedio sea confiable?
// Criterio clásico de estudio de tiempos: error máximo (precisión) con 95 % de confianza.
// nReq = menor n tal que n ≥ (t(n-1) · CV / precisión)², con CV = desvío estándar / promedio.
export const MIN_TOMAS = 3;
export const MAX_REQ = 99;

// t de Student bilateral al 95 % (gl = 1..30); para más se usa 1,96
const T975 = [0, 12.706, 4.303, 3.182, 2.776, 2.571, 2.447, 2.365, 2.306, 2.262, 2.228, 2.201, 2.179, 2.160, 2.145, 2.131, 2.120, 2.110, 2.101, 2.093, 2.086, 2.080, 2.074, 2.069, 2.064, 2.060, 2.056, 2.052, 2.048, 2.045, 2.042];
const tCrit = df => (df <= 0 ? Infinity : df <= 30 ? T975[df] : 1.96);

export const PRECISIONES = [0.05, 0.1];
export const getPrecision = () => { try { const v = parseFloat(localStorage.getItem('precision')); return PRECISIONES.includes(v) ? v : 0.05; } catch { return 0.05; } };
export const setPrecision = v => { try { localStorage.setItem('precision', String(v)); } catch { /* ignore */ } };

// msList: tiempos en milisegundos de una acción (o de un puesto completo)
export function reliability(msList, precision = 0.05) {
  const xs = (msList || []).filter(x => x > 0);
  const n = xs.length;
  const base = { n, mean: n ? xs.reduce((s, x) => s + x, 0) / n : 0, sd: null, cv: null, nReq: null, falta: 0, outliers: [], precision };
  if (n === 0) return { ...base, status: 'sin', falta: MIN_TOMAS };
  if (n < MIN_TOMAS) return { ...base, status: 'pocas', falta: MIN_TOMAS - n };

  const mean = base.mean;
  const sd = Math.sqrt(xs.reduce((s, x) => s + (x - mean) ** 2, 0) / (n - 1));
  const cv = mean > 0 ? sd / mean : 0;
  let nReq = MAX_REQ;
  for (let k = MIN_TOMAS; k <= MAX_REQ; k++) {
    if (k >= (tCrit(k - 1) * cv / precision) ** 2) { nReq = k; break; }
  }
  const outliers = n >= 4 && sd > 0 ? xs.map((x, i) => (Math.abs(x - mean) > 2 * sd ? i : -1)).filter(i => i >= 0) : [];
  const falta = Math.max(0, nReq - n);
  return { ...base, sd, cv, nReq, falta, outliers, status: falta === 0 ? 'ok' : 'faltan' };
}

export function reliabilityLabel(r) {
  if (r.status === 'sin') return `Sin tomas · mínimo ${MIN_TOMAS}`;
  if (r.status === 'pocas') return `Tomá al menos ${MIN_TOMAS} (${r.n}/${MIN_TOMAS})`;
  if (r.status === 'faltan') return r.nReq >= MAX_REQ ? 'Muy variable · revisá las tomas' : `Faltan ${r.falta} · ${r.n} de ${r.nReq}`;
  return `✓ Confiable · ${r.n} tomas`;
}
// Texto corto para tablas: "tomas hechas / necesarias"
export const reliabilityShort = r => `${r.n}/${r.nReq == null ? `≥${MIN_TOMAS}` : r.nReq >= MAX_REQ ? `${MAX_REQ}+` : r.nReq}`;

// Porcentaje de avance hacia las tomas necesarias (para la barra)
export const reliabilityPct = r => {
  const need = r.nReq || MIN_TOMAS;
  return Math.max(0, Math.min(100, Math.round((r.n / need) * 100)));
};
