import { useRef, useState } from 'react';
import SafeImg from './SafeImg';
import { COLORS, TOOLS, sizes, arrowHead, photoSrc } from '../utils/annotate';

// Dibuja las formas sobre un SVG con el mismo tamaño que la foto
export function ShapesSvg({ shapes, w, h, draft }) {
  const { sw, font, head, nr } = sizes(w);
  const all = draft ? [...shapes, draft] : shapes;
  return (
    <>
      {all.map((s, i) => {
        if (s.t === 'arrow') {
          const [x1, y1, x2, y2] = [s.x1 * w, s.y1 * h, s.x2 * w, s.y2 * h];
          const hd = arrowHead(x1, y1, x2, y2, head);
          return <g key={i}><line x1={x1} y1={y1} x2={x2} y2={y2} stroke={s.c} strokeWidth={sw} strokeLinecap="round" /><polygon points={hd.map(p => p.join(',')).join(' ')} fill={s.c} /></g>;
        }
        if (s.t === 'circle') return <ellipse key={i} cx={s.x * w} cy={s.y * h} rx={Math.max(2, s.rx * w)} ry={Math.max(2, s.ry * h)} fill="none" stroke={s.c} strokeWidth={sw} />;
        if (s.t === 'rect') return <rect key={i} x={s.x * w} y={s.y * h} width={s.w * w} height={s.h * h} fill="none" stroke={s.c} strokeWidth={sw} strokeLinejoin="round" />;
        if (s.t === 'num') return (
          <g key={i}>
            <circle cx={s.x * w} cy={s.y * h} r={nr} fill={s.c} />
            <text x={s.x * w} y={s.y * h} fontSize={nr * 1.2} fontWeight="700" textAnchor="middle" dominantBaseline="central" fill={s.c === '#ffffff' ? '#111827' : '#fff'}>{s.n}</text>
          </g>
        );
        if (s.t === 'text') return <text key={i} x={s.x * w} y={s.y * h} fontSize={font} fontWeight="700" dominantBaseline="central" fill={s.c} stroke={s.c === '#111827' ? '#fff' : '#000'} strokeWidth={font * 0.18} paintOrder="stroke">{s.s}</text>;
        return null;
      })}
    </>
  );
}

// Foto con sus señalizaciones (solo lectura)
export function AnnotatedImage({ url, shapes, onClick }) {
  const [dim, setDim] = useState(null);
  return (
    <div className={`ann-wrap${onClick ? ' clickable' : ''}`} onClick={onClick}>
      <SafeImg src={photoSrc(url)} fallback={url} alt="" onLoad={e => setDim({ w: e.target.naturalWidth, h: e.target.naturalHeight })} />
      {dim && shapes?.length > 0 && (
        <svg viewBox={`0 0 ${dim.w} ${dim.h}`} className="ann-svg" aria-hidden="true"><ShapesSvg shapes={shapes} w={dim.w} h={dim.h} /></svg>
      )}
    </div>
  );
}

// Editor de señalizaciones a pantalla completa
export default function PhotoAnnotator({ url, shapes: initial, title, onSave, onClose }) {
  const [shapes, setShapes] = useState(initial || []);
  const [tool, setTool] = useState('arrow');
  const [color, setColor] = useState(COLORS[0]);
  const [draft, setDraft] = useState(null);
  const [dim, setDim] = useState(null);
  const svgRef = useRef(null), start = useRef(null);

  const pt = e => {
    const r = svgRef.current.getBoundingClientRect();
    return { x: Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), y: Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)) };
  };
  const nextNum = () => shapes.filter(s => s.t === 'num').length + 1;

  const down = e => {
    if (!dim) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    const p = pt(e);
    if (tool === 'num') { setShapes(s => [...s, { t: 'num', x: p.x, y: p.y, n: nextNum(), c: color }]); return; }
    if (tool === 'text') {
      const s = window.prompt('Texto de la señalización:');
      if (s && s.trim()) setShapes(sh => [...sh, { t: 'text', x: p.x, y: p.y, s: s.trim().slice(0, 40), c: color }]);
      return;
    }
    start.current = p;
  };
  const shapeFrom = (a, b) => {
    if (tool === 'arrow') return { t: 'arrow', x1: a.x, y1: a.y, x2: b.x, y2: b.y, c: color };
    if (tool === 'circle') return { t: 'circle', x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, rx: Math.abs(b.x - a.x) / 2, ry: Math.abs(b.y - a.y) / 2, c: color };
    return { t: 'rect', x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), w: Math.abs(b.x - a.x), h: Math.abs(b.y - a.y), c: color };
  };
  const move = e => { if (start.current) setDraft(shapeFrom(start.current, pt(e))); };
  const up = e => {
    if (!start.current) return;
    const a = start.current, b = pt(e); start.current = null; setDraft(null);
    if (Math.hypot(b.x - a.x, b.y - a.y) < 0.02) return; // toque suelto: no dibuja
    setShapes(s => [...s, shapeFrom(a, b)]);
  };

  return (
    <div className="ann-modal">
      <div className="ann-top">
        <button type="button" onClick={onClose}>Cancelar</button>
        <strong>{title || 'Señalizar foto'}</strong>
        <button type="button" className="ann-save" onClick={() => onSave(shapes)}>💾 Listo</button>
      </div>
      <div className="ann-stage">
        <div className="ann-wrap editing">
          <SafeImg src={photoSrc(url)} fallback={url} alt="" draggable="false" onLoad={e => setDim({ w: e.target.naturalWidth, h: e.target.naturalHeight })} />
          {dim && (
            <svg ref={svgRef} viewBox={`0 0 ${dim.w} ${dim.h}`} className="ann-svg draw" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={() => { start.current = null; setDraft(null); }}>
              <ShapesSvg shapes={shapes} w={dim.w} h={dim.h} draft={draft} />
            </svg>
          )}
        </div>
      </div>
      <div className="ann-tools">
        <div className="ann-row">
          {TOOLS.map(t => <button type="button" key={t.id} className={tool === t.id ? 'sel' : ''} onClick={() => setTool(t.id)}>{t.label}</button>)}
        </div>
        <div className="ann-row">
          {COLORS.map(c => <button type="button" key={c} className={`ann-color${color === c ? ' sel' : ''}`} style={{ background: c }} onClick={() => setColor(c)} aria-label={`Color ${c}`} />)}
          <button type="button" onClick={() => setShapes(s => s.slice(0, -1))} disabled={!shapes.length}>↩ Deshacer</button>
          <button type="button" onClick={() => { if (window.confirm('¿Borrar todas las señalizaciones de esta foto?')) setShapes([]); }} disabled={!shapes.length}>🗑 Borrar todo</button>
        </div>
        <p className="ann-hint">{tool === 'num' ? 'Tocá la foto para poner un número.' : tool === 'text' ? 'Tocá donde querés escribir.' : 'Arrastrá sobre la foto para dibujar.'}</p>
      </div>
    </div>
  );
}
