'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  Camera,
  Check,
  Image as ImageIcon,
  Loader2,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Upload,
  Wand2,
} from 'lucide-react';
import type { ThemePresetName } from '@/config/wedding';
import {
  compressSingleImageFile,
  DEFAULT_PHOTO_ADJUSTMENT,
  exportCanvasAsOptimizedJpeg,
  loadImageFromFile,
  MONTAGE_STYLES,
  renderCoupleMontage,
  type MontageStyle,
  type PhotoAdjustment,
} from '@/lib/photo-montage';

interface LoadedPortrait {
  image: HTMLImageElement;
  previewUrl: string;
}

interface CouplePhotoStudioProps {
  partner1: string;
  partner2: string;
  accentPreset: ThemePresetName;
  hasCouplePhoto: boolean;
  photoVersion: string;
  photoPlaceholder: string;
  onPhotoUpdated: (next: { hasCouplePhoto: boolean; photoVersion: string }) => void;
  onNotify: (msg: string, isError?: boolean) => void;
}

export function CouplePhotoStudio({
  partner1,
  partner2,
  accentPreset,
  hasCouplePhoto,
  photoVersion,
  photoPlaceholder,
  onPhotoUpdated,
  onNotify,
}: CouplePhotoStudioProps) {
  const [mode, setMode] = useState<'single' | 'montage'>('montage');
  const [uploading, setUploading] = useState(false);

  // État du studio de montage 2 photos (Marié + Mariée)
  const [leftPortrait, setLeftPortrait] = useState<LoadedPortrait | null>(null);
  const [rightPortrait, setRightPortrait] = useState<LoadedPortrait | null>(null);
  const [leftAdj, setLeftAdj] = useState<PhotoAdjustment>(DEFAULT_PHOTO_ADJUSTMENT);
  const [rightAdj, setRightAdj] = useState<PhotoAdjustment>(DEFAULT_PHOTO_ADJUSTMENT);
  const [style, setStyle] = useState<MontageStyle>('fusion');
  const [harmonizeColors, setHarmonizeColors] = useState(true);
  const [showAdjustments, setShowAdjustments] = useState(true);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const label1 =
    partner1 && !partner1.startsWith('TODO_') ? partner1 : 'Marié (Homme)';
  const label2 =
    partner2 && !partner2.startsWith('TODO_') ? partner2 : 'Mariée (Femme)';

  // Libère les URLs objet au démontage
  useEffect(() => {
    return () => {
      if (leftPortrait?.previewUrl) URL.revokeObjectURL(leftPortrait.previewUrl);
      if (rightPortrait?.previewUrl) URL.revokeObjectURL(rightPortrait.previewUrl);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Re-rend le montage en temps réel dès qu'une photo, un style ou un cadrage change
  useEffect(() => {
    if (mode !== 'montage') return;
    if (!leftPortrait || !rightPortrait || !canvasRef.current) return;

    renderCoupleMontage(canvasRef.current, {
      leftImage: leftPortrait.image,
      rightImage: rightPortrait.image,
      leftAdj,
      rightAdj,
      style,
      harmonizeColors,
      accentPreset,
    });
  }, [
    mode,
    leftPortrait,
    rightPortrait,
    leftAdj,
    rightAdj,
    style,
    harmonizeColors,
    accentPreset,
  ]);

  const uploadDataUrl = async (dataUrl: string, successMessage: string) => {
    setUploading(true);
    try {
      const res = await fetch('/api/admin/photo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dataUrl }),
      });
      const payload = (await res.json().catch(() => null)) as {
        ok?: boolean;
        error?: string;
        hasCouplePhoto?: boolean;
        photoVersion?: string;
      } | null;

      if (!res.ok || !payload?.ok) {
        onNotify(payload?.error ?? 'Enregistrement de la photo impossible.', true);
        return;
      }

      onPhotoUpdated({
        hasCouplePhoto: Boolean(payload.hasCouplePhoto),
        photoVersion: payload.photoVersion ?? String(Date.now()),
      });
      onNotify(successMessage);
    } catch {
      onNotify('Erreur réseau lors de l’envoi de la photo.', true);
    } finally {
      setUploading(false);
    }
  };

  const handleSingleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { dataUrl, sizeKb } = await compressSingleImageFile(file);
      await uploadDataUrl(
        dataUrl,
        `Photo des mariés enregistrée (${sizeKb} Ko, optimisée 4G).`
      );
    } catch {
      onNotify('Impossible de traiter cette image.', true);
      setUploading(false);
    } finally {
      e.target.value = '';
    }
  };

  const handleSelectPortrait = async (
    side: 'left' | 'right',
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const { image, objectUrl } = await loadImageFromFile(file);
      if (side === 'left') {
        setLeftPortrait((prev) => {
          if (prev?.previewUrl) URL.revokeObjectURL(prev.previewUrl);
          return { image, previewUrl: objectUrl };
        });
        setLeftAdj(DEFAULT_PHOTO_ADJUSTMENT);
      } else {
        setRightPortrait((prev) => {
          if (prev?.previewUrl) URL.revokeObjectURL(prev.previewUrl);
          return { image, previewUrl: objectUrl };
        });
        setRightAdj(DEFAULT_PHOTO_ADJUSTMENT);
      }
    } catch {
      onNotify('Impossible de charger cette photo.', true);
    } finally {
      e.target.value = '';
    }
  };

  const handleRemovePortrait = (side: 'left' | 'right') => {
    if (side === 'left') {
      setLeftPortrait((prev) => {
        if (prev?.previewUrl) URL.revokeObjectURL(prev.previewUrl);
        return null;
      });
      setLeftAdj(DEFAULT_PHOTO_ADJUSTMENT);
    } else {
      setRightPortrait((prev) => {
        if (prev?.previewUrl) URL.revokeObjectURL(prev.previewUrl);
        return null;
      });
      setRightAdj(DEFAULT_PHOTO_ADJUSTMENT);
    }
  };

  const handleSwapPortraits = () => {
    const prevLeft = leftPortrait;
    const prevRight = rightPortrait;
    const prevLeftAdj = leftAdj;
    const prevRightAdj = rightAdj;
    setLeftPortrait(prevRight);
    setRightPortrait(prevLeft);
    setLeftAdj(prevRightAdj);
    setRightAdj(prevLeftAdj);
  };

  const handleApplyMontage = async () => {
    if (!canvasRef.current || !leftPortrait || !rightPortrait) return;
    const { dataUrl, sizeKb } = exportCanvasAsOptimizedJpeg(canvasRef.current);
    await uploadDataUrl(
      dataUrl,
      `Montage automatique enregistré (${sizeKb} Ko) et appliqué au faire-part & aux affiches !`
    );
  };

  const handlePhotoDelete = async () => {
    if (!window.confirm('Supprimer la photo publiée sur le faire-part ?')) return;
    setUploading(true);
    try {
      const res = await fetch('/api/admin/photo', { method: 'DELETE' });
      const payload = (await res.json().catch(() => null)) as {
        ok?: boolean;
        hasCouplePhoto?: boolean;
        photoVersion?: string;
      } | null;
      if (res.ok && payload?.ok) {
        onPhotoUpdated({
          hasCouplePhoto: Boolean(payload.hasCouplePhoto),
          photoVersion: payload.photoVersion ?? String(Date.now()),
        });
        onNotify('Photo retirée du faire-part.');
      }
    } finally {
      setUploading(false);
    }
  };

  const currentPublishedUrl = hasCouplePhoto
    ? `/api/couple-photo?v=${encodeURIComponent(photoVersion)}`
    : photoPlaceholder;

  return (
    <div className="mt-5 rounded-2xl border border-gold/45 bg-ivory p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="flex items-center gap-2 text-sm font-semibold text-accent">
          <Camera className="h-4 w-4 text-gold-dark" aria-hidden="true" />
          <span>Photo des mariés (en-tête, affiche &amp; aperçu WhatsApp)</span>
        </p>

        {hasCouplePhoto && (
          <button
            type="button"
            onClick={() => void handlePhotoDelete()}
            disabled={uploading}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 text-xs font-medium text-rose-700 hover:bg-rose-100"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Retirer la photo active</span>
          </button>
        )}
      </div>

      {/* Sélecteur des 2 possibilités : 2 photos (Montage auto) ou 1 photo ensemble */}
      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => setMode('montage')}
          className={`flex min-h-[48px] items-center justify-center gap-2 rounded-xl border-2 px-4 py-2.5 text-xs font-semibold transition ${
            mode === 'montage'
              ? 'border-accent bg-accent text-ivory shadow-sm'
              : 'border-gold/45 bg-surface text-accent hover:bg-surface-alt'
          }`}
        >
          <Sparkles className="h-4 w-4 text-gold-light" aria-hidden="true" />
          <span>2 photos (Homme + Femme) · Montage auto</span>
        </button>

        <button
          type="button"
          onClick={() => setMode('single')}
          className={`flex min-h-[48px] items-center justify-center gap-2 rounded-xl border-2 px-4 py-2.5 text-xs font-semibold transition ${
            mode === 'single'
              ? 'border-accent bg-accent text-ivory shadow-sm'
              : 'border-gold/45 bg-surface text-accent hover:bg-surface-alt'
          }`}
        >
          <ImageIcon className="h-4 w-4 text-gold-light" aria-hidden="true" />
          <span>1 seule photo des mariés ensemble</span>
        </button>
      </div>

      {mode === 'single' ? (
        <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="h-32 w-28 shrink-0 overflow-hidden rounded-xl border border-gold/60 bg-accent">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={currentPublishedUrl}
              alt="Aperçu photo des mariés"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="flex-1">
            <p className="text-xs leading-relaxed text-ink-muted">
              Importez directement une photo de couple. Elle est compressée automatiquement en JPEG optimisé (&lt; 200 Ko) pour un chargement rapide en 4G.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl bg-accent px-4 text-xs font-semibold text-ivory hover:bg-accent-dark">
                {uploading ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Upload className="h-4 w-4 text-gold-light" aria-hidden="true" />
                )}
                <span>{uploading ? 'Traitement…' : 'Choisir une photo ensemble'}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleSingleUpload}
                  disabled={uploading}
                  className="sr-only"
                />
              </label>
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-4 space-y-4">
          {/* Deux emplacements séparés : Homme + Femme */}
          <div className="grid gap-3 sm:grid-cols-2">
            {/* Photo 1 */}
            <div className="rounded-xl border border-gold/45 bg-surface p-3.5">
              <div className="flex items-center gap-3">
                <div className="flex h-20 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-gold/50 bg-accent-soft text-accent">
                  {leftPortrait ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={leftPortrait.previewUrl}
                      alt={`Portrait de ${label1}`}
                      className="h-full w-full object-cover object-top"
                    />
                  ) : (
                    <Camera className="h-5 w-5 text-gold-dark" aria-hidden="true" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold uppercase tracking-wider text-gold-dark">
                    Photo 1 · {label1}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg bg-accent px-3 text-xs font-semibold text-ivory hover:bg-accent-dark">
                      <Upload className="h-3.5 w-3.5 text-gold-light" aria-hidden="true" />
                      <span>{leftPortrait ? 'Changer' : 'Ajouter la photo'}</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={(e) => void handleSelectPortrait('left', e)}
                        className="sr-only"
                      />
                    </label>
                    {leftPortrait && (
                      <button
                        type="button"
                        onClick={() => handleRemovePortrait('left')}
                        aria-label={`Supprimer la photo de ${label1}`}
                        className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 text-xs font-medium text-rose-700 hover:bg-rose-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Supprimer</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Photo 2 */}
            <div className="rounded-xl border border-gold/45 bg-surface p-3.5">
              <div className="flex items-center gap-3">
                <div className="flex h-20 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-gold/50 bg-accent-soft text-accent">
                  {rightPortrait ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={rightPortrait.previewUrl}
                      alt={`Portrait de ${label2}`}
                      className="h-full w-full object-cover object-top"
                    />
                  ) : (
                    <Camera className="h-5 w-5 text-gold-dark" aria-hidden="true" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold uppercase tracking-wider text-gold-dark">
                    Photo 2 · {label2}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg bg-accent px-3 text-xs font-semibold text-ivory hover:bg-accent-dark">
                      <Upload className="h-3.5 w-3.5 text-gold-light" aria-hidden="true" />
                      <span>{rightPortrait ? 'Changer' : 'Ajouter la photo'}</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={(e) => void handleSelectPortrait('right', e)}
                        className="sr-only"
                      />
                    </label>
                    {rightPortrait && (
                      <button
                        type="button"
                        onClick={() => handleRemovePortrait('right')}
                        aria-label={`Supprimer la photo de ${label2}`}
                        className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 text-xs font-medium text-rose-700 hover:bg-rose-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Supprimer</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Studio de rendu en direct dès que les 2 photos sont choisies */}
          {leftPortrait && rightPortrait ? (
            <div className="rounded-2xl border border-gold/60 bg-surface p-4 shadow-card">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-accent">
                  <Wand2 className="h-4 w-4 text-gold-dark" aria-hidden="true" />
                  <span>Aperçu du montage automatique</span>
                </p>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={handleSwapPortraits}
                    className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-gold/50 bg-ivory px-2.5 text-xs font-medium text-accent hover:bg-surface-alt"
                  >
                    <ArrowLeftRight className="h-3.5 w-3.5 text-gold-dark" aria-hidden="true" />
                    <span>Inverser</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAdjustments((v) => !v)}
                    className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-gold/50 bg-ivory px-2.5 text-xs font-medium text-accent hover:bg-surface-alt"
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5 text-gold-dark" aria-hidden="true" />
                    <span>Recadrer visages</span>
                  </button>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-[260px_1fr] md:items-start">
                {/* Canvas haute définition en direct */}
                <div className="mx-auto w-full max-w-[260px] overflow-hidden rounded-2xl border-2 border-gold shadow-gold">
                  <canvas
                    ref={canvasRef}
                    className="block aspect-[4/5] w-full bg-accent"
                  />
                </div>

                {/* Contrôles de style et d'ambiance */}
                <div className="space-y-3.5">
                  <div>
                    <p className="mb-2 text-xs font-semibold text-accent">
                      Choisissez le style du montage
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      {MONTAGE_STYLES.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setStyle(item.id)}
                          className={`rounded-xl border p-2.5 text-left transition ${
                            style === item.id
                              ? 'border-accent bg-ivory ring-1 ring-accent'
                              : 'border-gold/40 bg-surface hover:bg-ivory/60'
                          }`}
                        >
                          <p className="text-xs font-semibold text-accent">
                            {item.label}
                          </p>
                          <p className="mt-0.5 text-[11px] leading-snug text-ink-muted">
                            {item.description}
                          </p>
                        </button>
                      ))}
                    </div>
                  </div>

                  <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-gold/35 bg-ivory px-3 py-2.5">
                    <input
                      type="checkbox"
                      checked={harmonizeColors}
                      onChange={(e) => setHarmonizeColors(e.target.checked)}
                      className="h-4 w-4 accent-accent"
                    />
                    <span className="text-xs font-medium text-ink">
                      Harmoniser automatiquement la lumière et les tons dorés des 2 photos
                    </span>
                  </label>

                  {showAdjustments && (
                    <div className="grid gap-3 rounded-xl border border-gold/40 bg-ivory p-3 sm:grid-cols-2">
                      <div className="space-y-2">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-gold-dark">
                          Cadrage gauche
                        </p>
                        <label className="block text-[11px] text-ink-muted">
                          Hauteur visage (Haut ↔ Bas)
                          <input
                            type="range"
                            min={0}
                            max={1}
                            step={0.02}
                            value={leftAdj.offsetY}
                            onChange={(e) =>
                              setLeftAdj((p) => ({ ...p, offsetY: Number(e.target.value) }))
                            }
                            className="mt-1 w-full accent-accent"
                          />
                        </label>
                        <label className="block text-[11px] text-ink-muted">
                          Gauche ↔ Droite
                          <input
                            type="range"
                            min={0}
                            max={1}
                            step={0.02}
                            value={leftAdj.offsetX}
                            onChange={(e) =>
                              setLeftAdj((p) => ({ ...p, offsetX: Number(e.target.value) }))
                            }
                            className="mt-1 w-full accent-accent"
                          />
                        </label>
                        <label className="block text-[11px] text-ink-muted">
                          Zoom ({leftAdj.zoom.toFixed(2)}x)
                          <input
                            type="range"
                            min={1}
                            max={1.7}
                            step={0.05}
                            value={leftAdj.zoom}
                            onChange={(e) =>
                              setLeftAdj((p) => ({ ...p, zoom: Number(e.target.value) }))
                            }
                            className="mt-1 w-full accent-accent"
                          />
                        </label>
                      </div>

                      <div className="space-y-2">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-gold-dark">
                          Cadrage droite
                        </p>
                        <label className="block text-[11px] text-ink-muted">
                          Hauteur visage (Haut ↔ Bas)
                          <input
                            type="range"
                            min={0}
                            max={1}
                            step={0.02}
                            value={rightAdj.offsetY}
                            onChange={(e) =>
                              setRightAdj((p) => ({ ...p, offsetY: Number(e.target.value) }))
                            }
                            className="mt-1 w-full accent-accent"
                          />
                        </label>
                        <label className="block text-[11px] text-ink-muted">
                          Gauche ↔ Droite
                          <input
                            type="range"
                            min={0}
                            max={1}
                            step={0.02}
                            value={rightAdj.offsetX}
                            onChange={(e) =>
                              setRightAdj((p) => ({ ...p, offsetX: Number(e.target.value) }))
                            }
                            className="mt-1 w-full accent-accent"
                          />
                        </label>
                        <label className="block text-[11px] text-ink-muted">
                          Zoom ({rightAdj.zoom.toFixed(2)}x)
                          <input
                            type="range"
                            min={1}
                            max={1.7}
                            step={0.05}
                            value={rightAdj.zoom}
                            onChange={(e) =>
                              setRightAdj((p) => ({ ...p, zoom: Number(e.target.value) }))
                            }
                            className="mt-1 w-full accent-accent"
                          />
                        </label>
                      </div>
                    </div>
                  )}

                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() => void handleApplyMontage()}
                    className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-gold px-5 py-3 text-sm font-semibold text-accent-dark shadow-gold transition hover:bg-gold-light disabled:opacity-60"
                  >
                    {uploading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        <span>Publication du montage…</span>
                      </>
                    ) : (
                      <>
                        <Check className="h-4 w-4" aria-hidden="true" />
                        <span>Appliquer ce montage sur le faire-part</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-gold/60 bg-surface p-4 text-center sm:flex-row sm:text-left">
              <div className="h-24 w-20 shrink-0 overflow-hidden rounded-lg border border-gold/50 bg-accent">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={currentPublishedUrl}
                  alt="Photo actuellement publiée"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="text-xs leading-relaxed text-ink-muted">
                <p className="font-semibold text-accent">
                  Ajoutez les deux portraits ci-dessus pour générer automatiquement le montage ✨
                </p>
                <p className="mt-1">
                  4 styles au choix (Fusion lumineuse, Double Arche royale, Médaillons dorés, Diptyque élégant) avec harmonisation des couleurs et compression automatique sous 200 Ko.
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
