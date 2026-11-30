import { Component, useEffect, useRef, useState } from 'react';
import HomeScreen from './screens/HomeScreen';
import InstructivoScreen from './screens/InstructivoScreen';
import SetupScreen from './screens/SetupScreen';
import PuestosEditor from './screens/PuestosEditor';
import StudyScreen from './screens/StudyScreen';
import ResultsScreen from './screens/ResultsScreen';
import ProblemasScreen from './screens/ProblemasScreen';
import DiagScreen from './screens/DiagScreen';
import UploadTray from './components/UploadTray';
import { setPuestoHandler } from './utils/uploadQueue';
import { getMedia } from './utils/cloudinary';

class ErrorBoundary extends Component {
  state = { error: null };
  static getDerivedStateFromError(error) { return { error }; }
  render() {
    if (this.state.error) {
      return (
        <div style={{ padding: 40, fontFamily: 'monospace' }}>
          <h2 style={{ color: '#b91c1c' }}>Error en la aplicación</h2>
          <pre style={{ background: '#fee2e2', padding: 16, borderRadius: 8, whiteSpace: 'pre-wrap', fontSize: 13 }}>
            {this.state.error.message}
          </pre>
          <button onClick={() => this.setState({ error: null })} style={{ marginTop: 16, padding: '8px 16px' }}>Reintentar</button>
        </div>
      );
    }
    return this.props.children;
  }
}

function Main() {
  const [screen, setScreen] = useState('home');
  const [study, setStudy] = useState(null);
  const [result, setResult] = useState(null);
  const [fromSaved, setFromSaved] = useState(false);
  const [prefill, setPrefill] = useState(null); // problema nuevo precargado desde Resultados
  const [draft, setDraft] = useState(null);
  const studyRef = useRef(null); studyRef.current = study;

  // Salir al menú con un estudio en curso: se borra todo (con aviso previo)
  const hasMeasurements = () => !!draft && (
    Object.values(draft.meds || {}).some(pm => Object.values(pm || {}).some(t => t?.length)) ||
    Object.values(draft.puestoRec || {}).some(t => t?.length)
  );
  const hasConfig = () => !!study && (study.puestos.length > 1 || study.puestos.some(p => p.acciones.length || getMedia(p).length));
  const leaveToMenu = () => {
    if (hasMeasurements() || hasConfig()) {
      const msg = hasMeasurements()
        ? 'Si salís al menú se borrarán todas las mediciones realizadas hasta el momento y la configuración del estudio.\n\n¿Querés salir igual?'
        : 'Si salís al menú se borrará la configuración del estudio en curso (puestos y acciones).\n\n¿Querés salir igual?';
      if (!window.confirm(msg)) return;
    }
    setStudy(null); setDraft(null); setResult(null); setFromSaved(false); setPrefill(null);
    setScreen('home');
  };

  // Cuando una subida termina (aunque estés en otra pantalla), el archivo se agrega a su puesto
  useEffect(() => {
    setPuestoHandler((puestoId, item) => {
      if (!studyRef.current?.puestos.some(p => p.id === puestoId)) return false;
      setStudy(s => (s ? { ...s, puestos: s.puestos.map(p => (p.id === puestoId ? { ...p, imagen: null, media: [...getMedia(p), item] } : p)) } : s));
      return true;
    });
  }, []); // mediciones en curso (sobreviven a volver a Config)

  if (screen === 'home') {
    return (
      <HomeScreen
        onStudy={() => setScreen('setup')}
        onInstructivo={() => setScreen('instructivo')}
        onDiag={() => setScreen('diag')}
        onProblemas={() => { setPrefill(null); setScreen('problemas'); }}
        onViewSaved={e => {
          setStudy(e.study);
          setResult({ ...e.result, _savedId: e.id });
          setFromSaved(true);
          setScreen('results');
        }}
      />
    );
  }
  if (screen === 'problemas') return <ProblemasScreen prefill={prefill} onBack={() => (prefill ? (setPrefill(null), setScreen('results')) : setScreen('home'))} />;
  if (screen === 'diag') return <DiagScreen onBack={() => setScreen('home')} />;
  if (screen === 'instructivo') return <InstructivoScreen onBack={() => setScreen('home')} />;
  if (screen === 'setup') {
    return <SetupScreen initial={study} onBack={leaveToMenu} onNext={s => { if (!study) setDraft(null); setStudy(s); setScreen('editor'); }} />;
  }
  if (screen === 'editor') {
    return <PuestosEditor study={study} onChange={setStudy} onBack={() => setScreen('setup')} onStart={() => setScreen('study')} />;
  }
  if (screen === 'study') {
    return <StudyScreen study={study} draft={draft} onDraft={setDraft} onBack={() => setScreen('editor')} onResults={r => { setResult(r); setFromSaved(false); setScreen('results'); }} />;
  }
  return (
    <ResultsScreen
      study={study}
      result={result}
      onBack={() => (fromSaved ? (setFromSaved(false), setScreen('home')) : setScreen('study'))}
      onProblema={pf => { setPrefill(pf); setScreen('problemas'); }}
      backLabel={fromSaved ? '← Estudios guardados' : '← Volver a medir'}
      onNew={() => { setDraft(null); setStudy(null); setResult(null); setFromSaved(false); setScreen('home'); }}
    />
  );
}

// Aviso cuando se publica una versión nueva con la app abierta (no recarga sola para no perder datos)
const BUILD_ID = typeof __BUILD_ID__ !== 'undefined' ? __BUILD_ID__ : 'dev';
function UpdateBanner() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (!import.meta.env.PROD) return;
    let stop = false;
    const check = async () => {
      if (stop || document.hidden) return;
      try {
        const r = await fetch(`/version.json?t=${Date.now()}`, { cache: 'no-store' });
        if (!r.ok) return;
        const j = await r.json();
        if (j?.id && j.id !== BUILD_ID) setShow(true);
      } catch { /* sin conexión: se reintenta después */ }
    };
    check();
    const t = setInterval(check, 90 * 1000);   // cada 90 segundos
    const onVis = () => { if (!document.hidden) check(); };
    window.addEventListener('focus', check);
    window.addEventListener('online', check);
    document.addEventListener('visibilitychange', onVis);
    return () => { stop = true; clearInterval(t); window.removeEventListener('focus', check); window.removeEventListener('online', check); document.removeEventListener('visibilitychange', onVis); };
  }, []);
  const update = async () => {
    try { const reg = await navigator.serviceWorker?.getRegistration(); await reg?.update(); } catch { /* ignore */ }
    window.location.reload();
  };
  if (!show) return null;
  return (
    <div className="update-banner" role="status">
      <span>🔄 Hay una versión nueva de la app. Guardá lo que estés haciendo y tocá Actualizar.</span>
      <button type="button" onClick={update}>Actualizar</button>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <Main />
      <UploadTray />
      <UpdateBanner />
    </ErrorBoundary>
  );
}
