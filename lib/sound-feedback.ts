'use client';

import { useCallback, useEffect, useState } from 'react';

const STORAGE_KEY_MUTE = 'tapak_pikir_sound_muted';
const EVENT_SOUND_CHANGE = 'tapak-pikir-sound-change';

let sharedAudioContext: AudioContext | null = null;

function getAudioContextConstructor(): typeof AudioContext | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    AudioContext?: typeof AudioContext;
    webkitAudioContext?: typeof AudioContext;
  };
  return win.AudioContext || win.webkitAudioContext || null;
}

function getOrCreateAudioContext(): AudioContext | null {
  const Ctx = getAudioContextConstructor();
  if (!Ctx) return null;

  if (!sharedAudioContext || sharedAudioContext.state === 'closed') {
    sharedAudioContext = new Ctx();
  }
  return sharedAudioContext;
}

export function isSoundMuted(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(STORAGE_KEY_MUTE) === 'true';
  } catch {
    return false;
  }
}

export function setSoundMuted(muted: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY_MUTE, muted ? 'true' : 'false');
    window.dispatchEvent(new CustomEvent(EVENT_SOUND_CHANGE, { detail: muted }));
  } catch {}
}

/**
 * Custom hook untuk membaca & mengubah preferensi audio siswa di localStorage.
 * Aman untuk SSR (inisialisasi false agar tidak memicu hydration mismatch).
 */
export function useSoundSettings() {
  const [isMuted, setIsMutedState] = useState(false);

  useEffect(() => {
    setIsMutedState(isSoundMuted());

    const handleCustomChange = (e: Event) => {
      const custom = e as CustomEvent<boolean>;
      if (typeof custom.detail === 'boolean') {
        setIsMutedState(custom.detail);
      } else {
        setIsMutedState(isSoundMuted());
      }
    };

    const handleStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY_MUTE) {
        setIsMutedState(e.newValue === 'true');
      }
    };

    window.addEventListener(EVENT_SOUND_CHANGE, handleCustomChange);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener(EVENT_SOUND_CHANGE, handleCustomChange);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const setMuted = useCallback((muted: boolean) => {
    setSoundMuted(muted);
    setIsMutedState(muted);
  }, []);

  const toggleMute = useCallback(() => {
    const next = !isSoundMuted();
    setSoundMuted(next);
    setIsMutedState(next);
  }, []);

  return { isMuted, setMuted, toggleMute };
}

/**
 * Dipanggil langsung saat interaksi klik pengguna (sebelum request async)
 * agar AudioContext tidak diblokir kebijakan autoplay Chrome/Safari mobile.
 */
export function siapkanAudio(): void {
  if (typeof window === 'undefined' || isSoundMuted()) return;
  try {
    const ctx = getOrCreateAudioContext();
    if (ctx && ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
  } catch {}
}

async function ensureActiveContext(): Promise<AudioContext | null> {
  if (typeof window === 'undefined' || isSoundMuted()) return null;
  try {
    const ctx = getOrCreateAudioContext();
    if (!ctx) return null;
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }
    return ctx;
  } catch {
    return null;
  }
}

/**
 * Suara jawaban benar: arpeggio naik cerah & ramah (C5 -> E5 -> G5), ~0.4 detik.
 */
export async function playCorrectSound(): Promise<void> {
  const ctx = await ensureActiveContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const notes = [
      { freq: 523.25, start: 0, dur: 0.13 }, // C5
      { freq: 659.25, start: 0.09, dur: 0.13 }, // E5
      { freq: 783.99, start: 0.18, dur: 0.22 }, // G5
    ];

    for (const note of notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(note.freq, now + note.start);

      gain.gain.setValueAtTime(0.0001, now + note.start);
      gain.gain.linearRampToValueAtTime(0.2, now + note.start + 0.015);
      gain.gain.exponentialRampToValueAtTime(
        0.0001,
        now + note.start + note.dur
      );

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now + note.start);
      osc.stop(now + note.start + note.dur + 0.02);
    }
  } catch {}
}

/**
 * Suara jawaban salah: nada turun lembut & tidak mengagetkan (260Hz -> 195Hz), ~0.35 detik.
 */
export async function playWrongSound(): Promise<void> {
  const ctx = await ensureActiveContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const dur = 0.35;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(260, now);
    osc.frequency.exponentialRampToValueAtTime(195, now + dur * 0.85);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.18, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + dur + 0.02);
  } catch {}
}
