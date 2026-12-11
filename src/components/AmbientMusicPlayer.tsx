'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Music } from 'lucide-react';
import { isEditorialDuskTheme, isIvoryRoyalTheme } from '@/lib/wedding-helpers';
import { useWeddingConfig } from '@/components/WeddingConfigContext';

/**
 * Progression douce de harpe / célesta générée localement via Web Audio API
 * (0 Ko réseau, aucun droit tiers, utilisée si aucune URL audio personnalisée n'est renseignée dans /admin).
 */
const HARP_MELODY_FREQS = [
  // Accord Fmaj7 (Fa - La - Do - Mi)
  349.23, 440.0, 523.25, 659.25,
  // Accord Dm7 (Ré - Fa - La - Do)
  293.66, 349.23, 440.0, 523.25,
  // Accord Bbmaj7 (Sib - Ré - Fa - La)
  233.08, 293.66, 349.23, 440.0,
  // Accord C9sus (Do - Sol - Ré - Mi)
  261.63, 392.0, 587.33, 659.25,
];

function isSafeAudioUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function AmbientMusicPlayer() {
  const wedding = useWeddingConfig();
  const isEditorialDusk = isEditorialDuskTheme(wedding);
  const isIvory = isIvoryRoyalTheme(wedding);
  const enabled = wedding.experience.musicEnabled;
  const customUrl = wedding.experience.musicUrl?.trim() ?? '';
  const hasCustomUrl = isSafeAudioUrl(customUrl);

  const [isPlaying, setIsPlaying] = useState(false);
  const manuallyMutedRef = useRef(false);

  // Refs audio (HTMLAudio ou Web Audio API)
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const timerRef = useRef<number | null>(null);
  const noteIdxRef = useRef<number>(0);

  const stopSynth = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (audioCtxRef.current && audioCtxRef.current.state === 'running') {
      audioCtxRef.current.suspend().catch(() => {});
    }
  }, []);

  const playPluck = useCallback((ctx: AudioContext, freq: number) => {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const harmonic = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    harmonic.type = 'triangle';
    harmonic.frequency.setValueAtTime(freq * 2, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1350, now);
    filter.Q.setValueAtTime(0.8, now);

    // Enveloppe douce façon harpe de mariage
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.065, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 2.6);

    const harmonicGain = ctx.createGain();
    harmonicGain.gain.setValueAtTime(0.18, now);

    osc.connect(filter);
    harmonic.connect(harmonicGain);
    harmonicGain.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    harmonic.start(now);
    osc.stop(now + 2.7);
    harmonic.stop(now + 2.7);
  }, []);

  const startPlayback = useCallback(async () => {
    if (!enabled) return;

    if (hasCustomUrl) {
      try {
        const audio = audioElRef.current;
        if (audio) {
          audio.loop = true;
          try {
            audio.volume = 0.55;
          } catch {
            // Sur iOS Safari, le volume est piloté matériellement par les boutons du téléphone
          }
          const playPromise = audio.play();
          setIsPlaying(true);
          if (playPromise !== undefined) {
            await playPromise;
          }
          return;
        }
      } catch {
        // Repli sur la mélodie harpe intégrée si la lecture MP3 est bloquée
      }
    }

    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) {
        setIsPlaying(true);
        return;
      }

      setIsPlaying(true);

      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }

      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
      }

      const step = () => {
        if (!audioCtxRef.current || audioCtxRef.current.state !== 'running') return;
        const freq = HARP_MELODY_FREQS[noteIdxRef.current % HARP_MELODY_FREQS.length];
        noteIdxRef.current += 1;
        playPluck(audioCtxRef.current, freq);
      };

      step();
      timerRef.current = window.setInterval(step, 920);
    } catch {
      setIsPlaying(false);
    }
  }, [enabled, hasCustomUrl, playPluck]);

  const pausePlayback = useCallback(() => {
    if (audioElRef.current) {
      audioElRef.current.pause();
    }
    stopSynth();
    setIsPlaying(false);
  }, [stopSynth]);

  const togglePlayback = () => {
    if (isPlaying) {
      manuallyMutedRef.current = true;
      pausePlayback();
    } else {
      manuallyMutedRef.current = false;
      void startPlayback();
    }
  };

  // Démarre doucement la musique à l'ouverture du sceau de cire (geste utilisateur valide)
  useEffect(() => {
    if (!enabled) return;
    const onEnvelopeOpened = () => {
      if (!manuallyMutedRef.current && !isPlaying) {
        void startPlayback();
      }
    };
    window.addEventListener('wedding:envelope-opened', onEnvelopeOpened);
    return () => {
      window.removeEventListener('wedding:envelope-opened', onEnvelopeOpened);
    };
  }, [enabled, isPlaying, startPlayback]);

  // Nettoyage propre au démontage
  useEffect(() => {
    const audioEl = audioElRef.current;
    return () => {
      if (audioEl) {
        audioEl.pause();
      }
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
      }
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    };
  }, []);

  if (!enabled) return null;

  return (
    <>
      {hasCustomUrl && (
        <audio
          ref={audioElRef}
          src={customUrl}
          preload="metadata"
          loop
          playsInline
          aria-hidden="true"
          className="hidden"
        />
      )}
      <button
        type="button"
        onClick={togglePlayback}
        aria-pressed={isPlaying}
        aria-label={
          isPlaying ? wedding.texts.music.pauseLabel : wedding.texts.music.playLabel
        }
        data-testid="music-toggle"
        className={`fixed bottom-5 right-5 z-50 flex h-12 w-12 min-h-[48px] min-w-[48px] items-center justify-center rounded-full shadow-[0_8px_24px_rgba(24,8,12,0.38)] transition-transform duration-200 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-gold focus:ring-offset-2 active:scale-95 ${
          isEditorialDusk
            ? 'bg-[#2E1E16] text-[#FBF4E6] ring-1 ring-[#E5CB90]/45 hover:bg-[#3F2A1F]'
            : isIvory
              ? 'bg-accent text-white ring-2 ring-white/90 hover:bg-accent-dark'
              : 'bg-accent text-gold-light ring-2 ring-gold/60 hover:bg-accent-dark'
        }`}
      >
        {isPlaying ? (
          <span className="flex h-4 items-end gap-[3px]" aria-hidden="true">
            <span className="w-[3px] h-full origin-bottom rounded-full bg-current animate-eq-1" />
            <span className="w-[3px] h-full origin-bottom rounded-full bg-current animate-eq-2" />
            <span className="w-[3px] h-full origin-bottom rounded-full bg-current animate-eq-3" />
          </span>
        ) : (
          <Music className="h-5 w-5" aria-hidden="true" />
        )}
      </button>
    </>
  );
}
