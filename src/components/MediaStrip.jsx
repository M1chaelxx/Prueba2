import { useState } from 'react';
import MediaViewer from './MediaViewer';
import SafeImg from './SafeImg';
import { thumbSrc, visibleMedia, mediaWord } from '../utils/cloudinary';

// Fotos y videos en solo lectura (Resultados y estudios guardados)
export default function MediaStrip({ items: all }) {
  const items = visibleMedia(all);
  const [view, setView] = useState(null);
  if (!items.length) return null;
  return (
    <div className="media-strip">
      <span className="media-strip-lbl">📎 {mediaWord() === 'fotos' ? 'Fotos' : 'Fotos y videos'} del puesto ({items.length})</span>
      <div className="media-grid">
        {items.map((m, k) => (
          <button type="button" className="media-thumb media-thumb-sq" key={m.id} onClick={() => setView(k)} aria-label={m.tipo === 'video' ? 'Ver video' : 'Ver foto'}>
            <SafeImg src={m.url?.startsWith('data:') ? m.url : thumbSrc(m)} fallback={m.tipo === 'video' ? undefined : m.url} alt="" loading="lazy" />
            {m.tipo === 'video' && <span className="media-play">▶</span>}
          </button>
        ))}
      </div>
      {view !== null && <MediaViewer items={items} start={view} onClose={() => setView(null)} />}
    </div>
  );
}
