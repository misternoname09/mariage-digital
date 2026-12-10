'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { type WeddingConfig } from '@/config/wedding';
import { formatWeddingDate } from '@/lib/wedding-helpers';

interface ScratchTileProps {
  value: string;
  label: string;
  revealed: boolean;
  onReveal: () => void;
  testId: string;
}

function ScratchTile({
  value,
  label,
  revealed,
  onReveal,
  testId,
}: ScratchTileProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const strokesCountRef = useRef(0);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);

  // Peint la couche dorée métallique à gratter sur le canvas
  const paintFoil = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, w, h);

    // Dégradé beige satiné / sable nacré
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#EFE7DC');
    grad.addColorStop(0.35, '#D7C7B2');
    grad.addColorStop(0.65, '#E4D8C7');
    grad.addColorStop(1, '#BDA990');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Fine texture scintillante diagonale
    ctx.strokeStyle = 'rgba(255, 252, 240, 0.28)';
    ctx.lineWidth = 1.5;
    for (let i = -h; i < w + h; i += 14) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i - h * 0.55, h);
      ctx.stroke();
    }

    // Petit motif central subtil « ✦ » indiquant qu'on peut gratter
    ctx.fillStyle = 'rgba(255, 252, 242, 0.85)';
    ctx.font = '600 22px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('✦', w / 2, h / 2);
  }, []);

  useEffect(() => {
    if (!revealed) {
      strokesCountRef.current = 0;
      paintFoil();
    }
  }, [revealed, paintFoil]);

  const checkScratchedPercent = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    try {
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let transparentPixels = 0;
      const step = 16; // échantillonnage rapide
      let sampled = 0;
      for (let i = 3; i < data.length; i += 4 * step) {
        sampled += 1;
        if (data[i] < 128) transparentPixels += 1;
      }
      if (sampled > 0 && transparentPixels / sampled >= 0.36) {
        onReveal();
      }
    } catch {
      onReveal();
    }
  }, [onReveal]);

  const scratchAt = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;

    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 34;

    if (lastPointRef.current) {
      ctx.beginPath();
      ctx.moveTo(lastPointRef.current.x, lastPointRef.current.y);
      ctx.lineTo(x, y);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(x, y, 18, 0, Math.PI * 2);
      ctx.fill();
    }

    lastPointRef.current = { x, y };
    strokesCountRef.current += 1;
    if (strokesCountRef.current % 6 === 0) {
      checkScratchedPercent();
    }
  };

  return (
    <div className="flex flex-col items-center">
      <div
        data-testid={testId}
        data-revealed={revealed ? 'true' : 'false'}
        className="relative flex aspect-square w-full select-none items-center justify-center overflow-hidden rounded-xl border border-gold/55 bg-surface shadow-sm"
      >
        {/* Valeur révélée sous la feuille dorée */}
        <span className="px-1.5 font-serif text-xl font-medium tracking-wide text-ink sm:text-2xl">
          {value}
        </span>

        {/* Couche interactive à gratter */}
        {!revealed && (
          <canvas
            ref={canvasRef}
            width={160}
            height={160}
            role="button"
            tabIndex={0}
            aria-label={`Gratter la case ${label}`}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onReveal();
              }
            }}
            onClick={() => {
              // Si l'invité touche simplement sans glisser (tap rapide), révéler au bout de 2 taps ou immédiatement si déjà entamé
              if (strokesCountRef.current <= 2) {
                onReveal();
              }
            }}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              isDrawingRef.current = true;
              lastPointRef.current = null;
              scratchAt(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (!isDrawingRef.current) return;
              scratchAt(e.clientX, e.clientY);
            }}
            onPointerUp={() => {
              isDrawingRef.current = false;
              lastPointRef.current = null;
              checkScratchedPercent();
            }}
            onPointerCancel={() => {
              isDrawingRef.current = false;
              lastPointRef.current = null;
            }}
            className="absolute inset-0 h-full w-full cursor-pointer touch-none transition-opacity duration-500"
          />
        )}
      </div>

      <span className="mt-2 text-[10px] font-medium uppercase tracking-[0.22em] text-ink-muted">
        {label}
      </span>
    </div>
  );
}

interface ScratchDateCardProps {
  wedding: WeddingConfig;
}

export function ScratchDateCard({ wedding }: ScratchDateCardProps) {
  const formattedDate = formatWeddingDate(wedding);
  const [revealed, setRevealed] = useState<[boolean, boolean, boolean]>([
    false,
    false,
    false,
  ]);

  const allRevealed = revealed[0] && revealed[1] && revealed[2];

  const revealIndex = (idx: 0 | 1 | 2) => {
    setRevealed((prev) => {
      if (prev[idx]) return prev;
      const next: [boolean, boolean, boolean] = [...prev];
      next[idx] = true;
      return next;
    });
  };

  const revealAll = () => setRevealed([true, true, true]);

  return (
    <div data-testid="scratch-date-card">
      <p className="text-sm text-ink-muted">{wedding.texts.scratchDate.prompt}</p>

      <div className="mt-5 grid grid-cols-3 gap-2.5 sm:gap-3">
        <ScratchTile
          value={formattedDate.dayNumber}
          label={wedding.texts.scratchDate.dayLabel}
          revealed={revealed[0]}
          onReveal={() => revealIndex(0)}
          testId="scratch-tile-day"
        />
        <ScratchTile
          value={formattedDate.monthName}
          label={wedding.texts.scratchDate.monthLabel}
          revealed={revealed[1]}
          onReveal={() => revealIndex(1)}
          testId="scratch-tile-month"
        />
        <ScratchTile
          value={formattedDate.yearNumber}
          label={wedding.texts.scratchDate.yearLabel}
          revealed={revealed[2]}
          onReveal={() => revealIndex(2)}
          testId="scratch-tile-year"
        />
      </div>

      <div className="mt-5 min-h-[32px]">
        {allRevealed ? (
          <p
            data-testid="scratch-date-revealed"
            className="font-serif text-lg font-medium tracking-wide text-accent transition-opacity duration-500"
          >
            {formattedDate.fullDate}
          </p>
        ) : (
          <button
            type="button"
            onClick={revealAll}
            data-testid="scratch-reveal-all"
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full px-4 text-xs font-medium text-gold-dark underline decoration-gold/50 underline-offset-4 transition hover:text-accent"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{wedding.texts.scratchDate.revealAll}</span>
          </button>
        )}
      </div>
    </div>
  );
}
