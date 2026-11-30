import { useState, useEffect } from 'react';
import { subscribeStudies, deleteStudy, readPendingStudies, removePendingStudy, flushPendingStudies } from '../utils/sync';
import { firebaseReady } from '../firebase';

function loadLocal() {
  try { return JSON.parse(localStorage.getItem('saved-studies') || '[]'); } catch { return []; }
}

const normTakes = v => (!v ? [] : Array.isArray(v) ? v : [{ ms: v, val: 100 }]);
const avgMs = takes => (takes.length ? takes.reduce((s, t) => s + t.ms, 0) / takes.length : 0);

function calcEff(study, result) {
  if (!study || !result) return null;
  const { meds = {}, puestoRec = {}, modo = 'elemento' } = result;
  let std = 0;
  let real = 0;
  study.puestos?.forEach(p => {
    p.acciones?.forEach(a => { std += parseFloat(a.tstd) || 0; });
    if (modo === 'puesto') real += avgMs(normTakes(puestoRec[p.id])) / 1000;
    else {
      const pm = meds[p.id] || {};
      p.acciones?.forEach(a => { real += avgMs(normTakes(pm[a.id])) / 1000; });
    }
  });
  return real > 0 && std > 0 ? (std / real) * 100 : null;
}

export default function HomeScreen({ onStudy, onInstructivo, onProblemas, onDiag, onViewSaved }) {
  const [installEvt, setInstallEvt] = useState(null);
  const standalone = window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone;

  useEffect(() => {
    const h = e => { e.preventDefault(); setInstallEvt(e); };
    window.addEventListener('beforeinstallprompt', h);
    return () => window.removeEventListener('beforeinstallprompt', h);
  }, []);

  const install = async () => {
    if (!installEvt) return;
    installEvt.prompt();
    await installEvt.userChoice.catch(() => {});
    setInstallEvt(null);
  };

  const [sync, setSync] = useState(firebaseReady ? 'connecting' : 'local');
  const [cloud, setCloud] = useState([]);
  const [pending, setPending] = useState(() => (firebaseReady ? readPendingStudies() : []));
  const [flushed, setFlushed] = useState(0);

  useEffect(() => {
    if (!firebaseReady) return;
    // Solo se muestra "Sincronizado" cuando los datos llegaron del servidor (no de la memoria del navegador)
    const t = setTimeout(() => setSync(s => (s === 'ok' ? s : 'offline')), 10000);
    const unsub = subscribeStudies(
      (list, meta) => {
        setCloud(list);
        if (!meta?.fromCache) { setSync('ok'); clearTimeout(t); }
      },
      () => { setSync('offline'); clearTimeout(t); }
    );
    return () => { clearTimeout(t); unsub && unsub(); };
  }, []);

  // Al haber conexión, se suben solos los estudios que quedaron guardados solo en este dispositivo
  useEffect(() => {
    if (sync !== 'ok' || !pending.length) return;
    flushPendingStudies().then(n => { if (n) { setFlushed(n); setPending(readPendingStudies()); } });
  }, [sync]); // eslint-disable-line react-hooks/exhaustive-deps

  const cloudIds = new Set(cloud.map(c => c.id));
  const saved = firebaseReady
    ? [...pending.filter(p => !cloudIds.has(p.id)), ...cloud]
    : loadLocal();

  const remove = async id => {
    if (!firebaseReady) {
      const next = loadLocal().filter(s => s.id !== id);
      try { localStorage.setItem('saved-studies', JSON.stringify(next)); } catch { /* ignore */ }
      setLocalTick(x => x + 1); return;
    }
    if (pending.some(p => p.id === id)) { removePendingStudy(id); setPending(readPendingStudies()); return; }
    try { await deleteStudy(id); } catch { /* sin conexión */ }
  };
  const [, setLocalTick] = useState(0);

  return (
    <div className="screen home-screen">
      <header className="home-header">
        <span className="home-logo-icon">⏱</span>
        <div>
          <h1>Estudio de Tiempos en Línea</h1>
          <p>Sistema de medición y análisis de tiempos en línea</p>
        </div>
        {sync !== 'local' && (
          <div className={`sync-badge ${sync}`}>
            {sync === 'connecting' && '🔄 Conectando…'}
            {sync === 'ok' && '☁ Sincronizado'}
            {sync === 'offline' && '⚠ Sin conexión con la nube'}
          </div>
        )}
      </header>

      <main className="home-body">
        {installEvt && !standalone && (
          <button className="install-banner" onClick={install}>📲 Instalar como aplicación (pantalla completa)</button>
        )}

        <button className="home-card primary" onClick={onStudy}>
          <span className="hc-icon">📋</span>
          <div className="hc-text">
            <h2>Toma de Tiempo</h2>
            <p>Configurar puestos, acciones y ejecutar el estudio de tiempos en línea de producción</p>
          </div>
          <span className="hc-arrow">→</span>
        </button>

        <button className="home-card" onClick={onProblemas}>
          <span className="hc-icon">🔎</span>
          <div className="hc-text">
            <h2>Problemas y Análisis</h2>
            <p>5 Porqués, Ishikawa y plan de acción por puesto, con seguimiento del equipo</p>
          </div>
          <span className="hc-arrow">→</span>
        </button>

        <button className="home-card secondary" onClick={onInstructivo}>
          <span className="hc-icon">📖</span>
          <div className="hc-text">
            <h2>Instructivo de Uso</h2>
            <p>Interpretación de resultados, variables del estudio y metodología de análisis</p>
          </div>
          <span className="hc-arrow">→</span>
        </button>

        {sync === 'offline' && (
          <div className="offline-note" role="alert">
            ⚠ Este dispositivo no logra conectarse con la nube. Lo que mides o guardás <strong>no se comparte con el equipo</strong> hasta que haya conexión.
            Probá en <button type="button" className="diag-link" onClick={onDiag}>🔧 Diagnóstico de conexión</button>.
          </div>
        )}
        {flushed > 0 && <div className="ok-note" role="status">☁ Se subieron {flushed} estudio{flushed > 1 ? 's' : ''} que estaban solo en este dispositivo.</div>}

        {saved.length > 0 && (
          <div className="saved-section">
            <h3 className="saved-title">📂 Estudios guardados ({saved.length})</h3>
            <div className="saved-list">
              {saved.map(e => {
                const eff = calcEff(e.study, e.result);
                const d = new Date(e.timestamp);
                const dateStr = d.toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' });
                const timeStr = d.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' });
                return (
                  <div className="saved-card" key={e.id}>
                    <div className="sc-main">
                      <div className="sc-header">
                        <span className="sc-model">{e.study?.modelo} {e.study?.capacidad} · {e.study?.linea}</span>
                        <span className="sc-date">{dateStr} {timeStr}</span>
                      </div>
                      {(e.pending || e._pendingWrite) && <div className="sc-pending">📵 Solo en este dispositivo · se subirá cuando haya conexión</div>}
                      <div className="sc-meta">
                        <span>Analista: {e.study?.analista}</span>
                        {e.study?.taktTime && <span> · TT: {e.study.taktTime}s</span>}
                        {e.study?.puestos?.some(p => p.operario) && (
                          <span> · Ops: {e.study.puestos.filter(p => p.operario).map(p => p.operario).join(', ')}</span>
                        )}
                      </div>
                      {eff != null && (
                        <span className={`sc-eff ${eff >= 95 ? 'ok' : eff >= 80 ? 'warn' : 'over'}`}>
                          Eficiencia: {eff.toFixed(0)}%
                        </span>
                      )}
                    </div>
                    <div className="sc-actions">
                      <button className="primary-btn small" onClick={() => onViewSaved(e)}>Ver</button>
                      <button className="danger-btn small" onClick={() => remove(e.id)}>✕</button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>

      <footer className="home-footer">
        {onDiag && <p><button type="button" className="diag-link" onClick={onDiag}>🔧 Diagnóstico de conexión</button></p>}
        <p>Líneas: OnOff · Inverter · Wrac · Portátil &nbsp;|&nbsp; 09FC · 12FC · 18FC · 22FC · 09FS · 12FS · 18FS</p>
      </footer>
    </div>
  );
}
