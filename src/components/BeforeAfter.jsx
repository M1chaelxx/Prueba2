import { useRef, useState } from 'react';
import PhotoAnnotator, { AnnotatedImage } from './PhotoAnnotator';
import { uploadMedia, resizeImage, blobToDataUrl, isLocalMedia } from '../utils/cloudinary';

function Slot({ k, label, slot, onChange, flash, onEdit }) {
  const gal = useRef(null), cam = useRef(null);
  const [busy, setBusy] = useState(false);

  const pick = async e => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBusy(true);
    try {
      const item = await uploadMedia(file, {});
      onChange({ ...(slot || {}), url: item.url, shapes: slot?.shapes || [] });
    } catch (err) {
      try { // sin conexión: queda solo en este dispositivo
        const small = await resizeImage(file, 1400, 0.8);
        onChange({ ...(slot || {}), url: await blobToDataUrl(small), shapes: slot?.shapes || [] });
        flash(`No se pudo subir a la nube (${err.message}). La foto quedó solo en este dispositivo.`);
      } catch { flash(err.message); }
    }
    setBusy(false);
  };

  return (
    <div className="card form-card ba-slot">
      <span className={`ba-title ${k}`}>{label}</span>
      <input ref={gal} type="file" accept="image/*" hidden onChange={pick} />
      <input ref={cam} type="file" accept="image/*" capture="environment" hidden onChange={pick} />

      {slot?.url ? (
        <>
          <AnnotatedImage url={slot.url} shapes={slot.shapes} onClick={onEdit} />
          {isLocalMedia({ url: slot.url }) && <p className="media-error">📵 Esta foto está solo en este dispositivo (no se guarda en la nube).</p>}
          <div className="ba-btns">
            <button type="button" className="ghost-btn" onClick={onEdit}>✏ Señalizar</button>
            <button type="button" className="ghost-btn" onClick={() => gal.current.click()} disabled={busy}>🔁 Cambiar</button>
            <button type="button" className="ghost-btn" onClick={() => cam.current.click()} disabled={busy}>📸 Otra foto</button>
          </div>
          <label>Descripción<textarea rows={2} value={slot.nota || ''} onChange={e => onChange({ ...slot, nota: e.target.value })} placeholder={k === 'antes' ? 'Cómo estaba (el problema)' : 'Cómo quedó (la solución)'} /></label>
          <button type="button" className="danger-btn" onClick={() => { if (window.confirm('¿Quitar esta foto y sus señalizaciones?')) onChange(null); }}>🗑 Quitar foto</button>
        </>
      ) : (
        <div className="ba-empty">
          <span style={{ fontSize: '1.8rem' }}>{k === 'antes' ? '⚠️' : '✅'}</span>
          <span>{busy ? 'Subiendo foto…' : k === 'antes' ? 'Foto de cómo estaba' : 'Foto de cómo quedó'}</span>
          {!busy && (
            <div className="ba-btns">
              <button type="button" className="ghost-btn" onClick={() => gal.current.click()}>🖼 Galería</button>
              <button type="button" className="ghost-btn" onClick={() => cam.current.click()}>📸 Cámara</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function BeforeAfter({ value, onChange, flash }) {
  const [editing, setEditing] = useState(null);
  const setSlot = (k, v) => onChange({ ...value, [k]: v });
  return (
    <>
      <div className="ba-grid">
        <Slot k="antes" label="ANTES" slot={value.antes} onChange={v => setSlot('antes', v)} flash={flash} onEdit={() => value.antes?.url && setEditing('antes')} />
        <Slot k="despues" label="DESPUÉS" slot={value.despues} onChange={v => setSlot('despues', v)} flash={flash} onEdit={() => value.despues?.url && setEditing('despues')} />
      </div>
      <div className="card form-card">
        <label>¿Qué se cambió?
          <textarea rows={3} value={value.cambio || ''} onChange={e => onChange({ ...value, cambio: e.target.value })} placeholder="Resumen de la mejora aplicada y su resultado" />
        </label>
      </div>
      {editing && value[editing]?.url && (
        <PhotoAnnotator
          url={value[editing].url} shapes={value[editing].shapes} title={editing === 'antes' ? 'Señalizar ANTES' : 'Señalizar DESPUÉS'}
          onSave={shapes => { setSlot(editing, { ...value[editing], shapes }); setEditing(null); }} onClose={() => setEditing(null)}
        />
      )}
    </>
  );
}
