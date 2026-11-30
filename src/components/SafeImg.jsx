import { useEffect, useState } from 'react';

// Imagen con plan B: si la versión optimizada no carga, prueba la original; si tampoco, avisa.
export default function SafeImg({ src, fallback, alt = '', ...rest }) {
  const [step, setStep] = useState(0); // 0 = principal · 1 = original · 2 = falló
  useEffect(() => { setStep(0); }, [src]);
  if (step === 2) {
    return (
      <span className="img-failed" role="img" aria-label="Foto no disponible">
        🖼 No se pudo cargar la foto
        <a href={fallback || src} target="_blank" rel="noreferrer" onClick={e => e.stopPropagation()}>Abrir enlace</a>
      </span>
    );
  }
  return (
    <img
      {...rest} alt={alt} src={step === 0 ? src : fallback}
      onError={() => setStep(s => (s === 0 && fallback && fallback !== src ? 1 : 2))}
    />
  );
}
