'use client';

import { useEffect, useRef } from 'react';

interface GifTransparentProps {
  src: string;
  alt?: string;
  className?: string;
  /** Tolerância para considerar um pixel "branco" (0–255). Default: 240 */
  threshold?: number;
}

/**
 * Renderiza um GIF num <canvas> e remove pixels brancos/quase-brancos frame a frame.
 * Funciona desenhando cada frame de um <img> animado a cada ~16ms num canvas
 * e zerando o alpha de pixels cujos canais R, G, B são todos >= threshold.
 */
export function GifTransparent({ src, alt = '', className = '', threshold = 240 }: GifTransparentProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    imgRef.current = img;

    function drawFrame() {
      if (!canvas || !ctx || !img.complete || img.naturalWidth === 0) {
        rafRef.current = requestAnimationFrame(drawFrame);
        return;
      }

      // Ajusta tamanho do canvas à imagem (uma vez)
      if (canvas.width !== img.naturalWidth) {
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);

      // Remove pixels brancos/quase-brancos
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;
      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        if (r >= threshold && g >= threshold && b >= threshold) {
          data[i + 3] = 0; // alpha → 0 (transparente)
        }
      }
      ctx.putImageData(imageData, 0, 0);

      rafRef.current = requestAnimationFrame(drawFrame);
    }

    img.onload = () => {
      rafRef.current = requestAnimationFrame(drawFrame);
    };

    img.onerror = () => {
      // fallback: renderiza como img normal se CORS bloquear
      if (canvas) {
        const fallback = document.createElement('img');
        fallback.src = src;
        fallback.alt = alt;
        fallback.className = canvas.className;
        canvas.replaceWith(fallback);
      }
    };

    img.src = src;

    return () => {
      cancelAnimationFrame(rafRef.current);
    };
  }, [src, threshold, alt]);

  return (
    <canvas
      ref={canvasRef}
      aria-label={alt}
      className={className}
    />
  );
}
