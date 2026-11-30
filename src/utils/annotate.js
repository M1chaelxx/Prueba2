// Señalizaciones sobre una foto. Las formas se guardan en coordenadas relativas (0 a 1),
// así se ven igual en cualquier tamaño de pantalla y se pueden seguir editando.
export const COLORS = ['#ef4444', '#f59e0b', '#22c55e', '#3b82f6', '#ffffff', '#111827'];
export const TOOLS = [
  { id: 'arrow', label: '➡ Flecha' },
  { id: 'circle', label: '⭕ Círculo' },
  { id: 'rect', label: '▭ Recuadro' },
  { id: 'num', label: '① Número' },
  { id: 'text', label: '🅰 Texto' },
];

export const sizes = w => ({ sw: Math.max(3, w * 0.006), font: Math.max(14, w * 0.036), head: Math.max(14, w * 0.032), nr: Math.max(13, w * 0.022) });

export function arrowHead(x1, y1, x2, y2, head) {
  const a = Math.atan2(y2 - y1, x2 - x1), k = Math.PI / 7;
  return [[x2, y2], [x2 - head * Math.cos(a - k), y2 - head * Math.sin(a - k)], [x2 - head * Math.cos(a + k), y2 - head * Math.sin(a + k)]];
}

// Dibuja las formas en un canvas (para el PDF)
export function drawShapes(ctx, shapes, W, H) {
  const { sw, font, head, nr } = sizes(W);
  ctx.lineWidth = sw; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.textBaseline = 'middle';
  (shapes || []).forEach(s => {
    ctx.strokeStyle = s.c; ctx.fillStyle = s.c;
    if (s.t === 'arrow') {
      const [x1, y1, x2, y2] = [s.x1 * W, s.y1 * H, s.x2 * W, s.y2 * H];
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      const h = arrowHead(x1, y1, x2, y2, head);
      ctx.beginPath(); ctx.moveTo(...h[0]); ctx.lineTo(...h[1]); ctx.lineTo(...h[2]); ctx.closePath(); ctx.fill();
    } else if (s.t === 'circle') {
      ctx.beginPath(); ctx.ellipse(s.x * W, s.y * H, Math.max(2, s.rx * W), Math.max(2, s.ry * H), 0, 0, Math.PI * 2); ctx.stroke();
    } else if (s.t === 'rect') {
      ctx.strokeRect(s.x * W, s.y * H, s.w * W, s.h * H);
    } else if (s.t === 'num') {
      ctx.beginPath(); ctx.arc(s.x * W, s.y * H, nr, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = s.c === '#ffffff' ? '#111827' : '#ffffff'; ctx.font = `bold ${nr * 1.2}px sans-serif`; ctx.textAlign = 'center';
      ctx.fillText(String(s.n), s.x * W, s.y * H + 1); ctx.textAlign = 'left';
    } else if (s.t === 'text') {
      ctx.font = `bold ${font}px sans-serif`; ctx.lineWidth = font * 0.18; ctx.strokeStyle = s.c === '#111827' ? '#ffffff' : '#000000';
      ctx.strokeText(s.s, s.x * W, s.y * H); ctx.fillStyle = s.c; ctx.fillText(s.s, s.x * W, s.y * H); ctx.lineWidth = sw;
    }
  });
}

// Foto + señalizaciones → imagen JPEG (data URL). Devuelve null si la foto no se puede cargar.
export function renderAnnotatedDataUrl(url, shapes, maxSide = 1200) {
  return new Promise(resolve => {
    if (!url) return resolve(null);
    const img = new Image();
    if (!url.startsWith('data:')) img.crossOrigin = 'anonymous';
    const timer = setTimeout(() => resolve(null), 10000);
    img.onload = () => {
      clearTimeout(timer);
      try {
        const k = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
        const W = Math.round(img.naturalWidth * k), H = Math.round(img.naturalHeight * k);
        const c = document.createElement('canvas'); c.width = W; c.height = H;
        const ctx = c.getContext('2d'); ctx.drawImage(img, 0, 0, W, H); drawShapes(ctx, shapes, W, H);
        resolve({ data: c.toDataURL('image/jpeg', 0.85), w: W, h: H });
      } catch { resolve(null); }
    };
    img.onerror = () => { clearTimeout(timer); resolve(null); };
    img.src = url;
  });
}

// URL de entrega: foto reducida (Cloudinary) o la propia si es local
export function photoSrc(url, w = 1400, forCanvas = false) {
  if (!url || url.startsWith('data:') || !url.includes('res.cloudinary.com')) return url;
  return url.replace('/upload/', `/upload/${forCanvas ? 'f_jpg' : 'f_auto'},q_auto,w_${w},c_limit/`);
}
