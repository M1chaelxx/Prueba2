// Clasificación de acciones y datos del gráfico Yamazumi (balanceo de línea)
export const TIPOS_ACC = [
  { id: '', label: 'Sin clasificar', short: 'Sin clasificar', color: '#94a3b8', rgb: [148, 163, 184] },
  { id: 'va', label: 'Valor agregado', short: 'VA', color: '#16a34a', rgb: [22, 163, 74] },
  { id: 'nnva', label: 'Necesaria sin valor', short: 'NNVA', color: '#f59e0b', rgb: [245, 158, 11] },
  { id: 'nva', label: 'Desperdicio', short: 'NVA', color: '#dc2626', rgb: [220, 38, 38] },
];
export const tipoOf = id => TIPOS_ACC.find(t => t.id === (id || '')) || TIPOS_ACC[0];

// rows = filas calculadas en Resultados. Devuelve barras apiladas por puesto y totales por clase.
export function buildYamazumi(rows) {
  const totals = { va: 0, nnva: 0, nva: 0, sin: 0 };
  const bars = rows.map(r => {
    const segs = r.pModo === 'puesto'
      ? (r.realTot > 0 ? [{ label: 'Puesto completo', s: r.realTot, tipo: '' }] : [])
      : r.acciones.filter(a => a.realS != null && a.realS > 0).map(a => ({ label: a.desc || `Acción ${a.idx}`, s: a.realS, tipo: a.tipo || '' }));
    segs.forEach(g => { totals[g.tipo || 'sin'] += g.s; });
    return { num: r.num, nombre: r.puesto.nombre, total: segs.reduce((t, g) => t + g.s, 0), segs };
  });
  const total = bars.reduce((t, b) => t + b.total, 0);
  const pct = k => (total > 0 ? (totals[k] / total) * 100 : 0);
  const measured = bars.filter(b => b.total > 0);
  const max = measured.length ? Math.max(...measured.map(b => b.total)) : 0;
  const maxBar = measured.find(b => b.total === max) || null;
  // Balanceo de línea: carga promedio / carga del puesto más cargado
  const balance = measured.length > 1 && max > 0 ? (total / (measured.length * max)) * 100 : null;
  return { bars, totals, total, pct: { va: pct('va'), nnva: pct('nnva'), nva: pct('nva'), sin: pct('sin') }, balance, max, maxBar };
}
