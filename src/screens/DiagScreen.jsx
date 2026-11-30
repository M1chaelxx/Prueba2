import { useEffect, useState, useCallback } from 'react';
import { subscribeProblemas } from '../utils/problemas';
import { thumbSrc } from '../utils/cloudinary';
import { firebaseReady } from '../firebase';

const timeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('tiempo agotado')), ms))]);

// ¿Se puede llegar al sitio? (no-cors: solo importa si hubo o no respuesta de red)
async function reach(url) {
  const t0 = performance.now();
  try { await timeout(fetch(url, { mode: 'no-cors', cache: 'no-store' }), 8000); return { ok: true, ms: Math.round(performance.now() - t0) }; }
  catch (e) { return { ok: false, ms: Math.round(performance.now() - t0), err: String(e.message || e) }; }
}
// ¿Carga esta imagen en el navegador?
function loadImg(url) {
  const t0 = performance.now();
  return new Promise(res => {
    const img = new Image();
    const timer = setTimeout(() => res({ ok: false, ms: 8000, err: 'tiempo agotado' }), 8000);
    img.onload = () => { clearTimeout(timer); res({ ok: true, ms: Math.round(performance.now() - t0), err: `${img.naturalWidth}×${img.naturalHeight}` }); };
    img.onerror = () => { clearTimeout(timer); res({ ok: false, ms: Math.round(performance.now() - t0), err: 'el navegador no pudo cargarla' }); };
    img.src = `${url}${url.includes('?') ? '&' : '?'}diag=${Date.now()}`;
  });
}

function firstPhoto(list) {
  for (const p of list) {
    const m = (p.media || []).find(x => x.tipo === 'image' && x.url?.includes('res.cloudinary.com'));
    if (m) return m;
    for (const k of ['antes', 'despues']) { const u = p.antesDespues?.[k]?.url; if (u?.includes('res.cloudinary.com')) return { url: u, tipo: 'image' }; }
  }
  return null;
}

export default function DiagScreen({ onBack }) {
  const [rows, setRows] = useState([]);
  const [running, setRunning] = useState(false);
  const [copied, setCopied] = useState(false);
  const [detail, setDetail] = useState(false);

  const run = useCallback(async () => {
    setRunning(true); setRows([]); setCopied(false);
    const out = [];
    const add = (label, r, hint) => { out.push({ label, ...r, hint }); setRows([...out]); };

    add('Internet', { ok: navigator.onLine, ms: 0, err: navigator.onLine ? '' : 'sin red' });
    add('Base de datos (estudios y problemas)', await reach('https://firestore.googleapis.com/'), 'Sin esto no se sincronizan estudios ni problemas.');
    add('Subir fotos', await reach('https://api.cloudinary.com/'), 'Sin esto no se pueden subir fotos.');
    add('Ver fotos', await reach('https://res.cloudinary.com/'), 'Sin esto no se ven las fotos guardadas.');
    add('Mostrar imágenes', await loadImg('https://res.cloudinary.com/demo/image/upload/w_120/sample.jpg'), 'Prueba que el navegador pueda mostrar imágenes de Cloudinary.');

    // Una foto real guardada en tus problemas
    let photo = null;
    await new Promise(resolve => {
      let finished = false, un = null;
      const finish = list => { if (finished) return; finished = true; clearTimeout(t); try { un?.(); } catch { /* ignore */ } photo = firstPhoto(list || []); resolve(); };
      const t = setTimeout(() => finish([]), 6000);
      un = subscribeProblemas((l, meta) => { if (!meta?.fromCache) finish(l); }, () => finish([]));
      if (finished) { try { un?.(); } catch { /* ignore */ } }
    });
    if (photo) {
      add('Tus fotos guardadas', await loadImg(photo.url), 'Es la foto tal como se subió.');
      add('Tus fotos guardadas (versión liviana)', await loadImg(thumbSrc(photo)), 'Es la miniatura que muestra la app.');
    } else add('Tus fotos guardadas', { ok: true, ms: 0, err: 'no hay fotos para probar' });
    setRunning(false);
  }, []);

  useEffect(() => { run(); }, [run]);

  const text = () => [
    `Diagnóstico ${new Date().toLocaleString('es-AR')}`,
    `Navegador: ${navigator.userAgent}`, `Firebase configurado: ${firebaseReady ? 'sí' : 'no'}`,
    ...rows.map(r => `${r.ok ? 'OK ' : 'FALLA'} | ${r.label} | ${r.ms} ms${r.err ? ` | ${r.err}` : ''}`),
  ].join('\n');
  const copy = async () => { try { await navigator.clipboard.writeText(text()); setCopied(true); } catch { window.prompt('Copiá este texto:', text()); } };
  const failed = rows.filter(r => !r.ok);

  return (
    <div className="screen diag-screen">
      <header className="app-header row">
        <button className="ghost-btn" onClick={onBack}>← Menú</button>
        <div className="grow"><h1>Diagnóstico de conexión</h1><p className="subtitle">Prueba qué puede alcanzar este dispositivo</p></div>
      </header>
      <div className="prob-body">
        <div className="card form-card">
          {!running && (
            <p className={`diag-sum ${failed.length ? 'bad' : 'ok'}`}>
              {failed.length ? `⚠ ${failed.length} cosa${failed.length > 1 ? 's' : ''} no responde${failed.length > 1 ? 'n' : ''} en este dispositivo.` : '✓ Todo funciona bien en este dispositivo.'}
            </p>
          )}
          {running && <p className="hint">Probando… (puede tardar unos segundos)</p>}
          {rows.map((r, i) => (
            <div className={`diag-row ${r.ok ? 'ok' : 'bad'}`} key={i}>
              <span className="diag-ico">{r.ok ? '✓' : '✗'}</span>
              <div>
                <strong>{r.label}</strong>
                {!r.ok && <small>{r.hint || 'No responde'}</small>}
                {detail && <small className="diag-tech">{r.ms ? `${r.ms} ms` : ''}{r.err ? ` · ${r.err}` : ''}</small>}
              </div>
            </div>
          ))}
          <div className="pdf-actions">
            <button className="ghost-btn" onClick={run} disabled={running}>↻ Repetir pruebas</button>
            <button className="ghost-btn" onClick={copy} disabled={running}>{copied ? '✓ Copiado' : '📋 Copiar resultado'}</button>
            <button className="ghost-btn" onClick={() => setDetail(!detail)}>{detail ? 'Ocultar detalles' : 'Ver detalles técnicos'}</button>
          </div>
          {!!failed.length && <p className="hint">Copiá el resultado y mandáselo a quien administra la app.</p>}
        </div>
      </div>
    </div>
  );
}
