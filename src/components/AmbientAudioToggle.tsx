import { useEffect } from 'react';

// Cinematic A-minor / Fmaj7 / Dm9 / Em7 luxury fashion-film progression (Hz)
const CHORDS: number[][] = [
  [110.0, 164.81, 220.0, 261.63, 329.63], // Am9
  [87.31, 130.81, 174.61, 220.0, 261.63], // Fmaj7
  [73.42, 110.0, 146.83, 174.61, 220.0], // Dm7
  [82.41, 123.47, 164.81, 196.0, 246.94], // Em7
];

const MELODY_POOL: number[][] = [
  [440.0, 523.25, 659.25, 783.99],
  [349.23, 440.0, 523.25, 659.25],
  [293.66, 349.23, 440.0, 523.25],
  [329.63, 392.0, 493.88, 659.25],
];

let sharedCtx: AudioContext | null = null;
let loopsStarted = false;
let chordTimer: number | null = null;
let melodyTimer: number | null = null;

/**
 * Pre-unlocks the shared AudioContext synchronously inside a user gesture
 * without starting the main-page music yet (so the intro video audio plays cleanly).
 */
export function unlockAtelierAudio() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!sharedCtx) {
      sharedCtx = new AudioCtx();
    }
    if (sharedCtx.state === 'suspended') {
      sharedCtx.resume().catch(() => {});
    }
  } catch {
    // Ignore
  }
}

/**
 * Call synchronously inside a user gesture (like "Enter Atelier" click)
 * or after unlockAtelierAudio() once the intro video completes.
 */
export function startAtelierAudio() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;

    if (!sharedCtx) {
      sharedCtx = new AudioCtx();
    }
    const ctx = sharedCtx;

    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    if (loopsStarted) return;
    loopsStarted = true;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, ctx.currentTime);
    master.gain.linearRampToValueAtTime(0.32, ctx.currentTime + 1.2);
    master.connect(ctx.destination);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(900, ctx.currentTime);
    filter.connect(master);

    const delay = ctx.createDelay(1.2);
    delay.delayTime.setValueAtTime(0.48, ctx.currentTime);
    const feedback = ctx.createGain();
    feedback.gain.setValueAtTime(0.42, ctx.currentTime);
    const wetFilter = ctx.createBiquadFilter();
    wetFilter.type = 'lowpass';
    wetFilter.frequency.setValueAtTime(750, ctx.currentTime);

    delay.connect(wetFilter);
    wetFilter.connect(feedback);
    feedback.connect(delay);
    wetFilter.connect(master);

    let chordIdx = 0;

    const playChord = (idx: number) => {
      if (!sharedCtx || sharedCtx.state !== 'running') return;
      const now = sharedCtx.currentTime;
      const chord = CHORDS[idx % CHORDS.length];

      chord.forEach((freq, i) => {
        const osc = sharedCtx!.createOscillator();
        const g = sharedCtx!.createGain();
        osc.type = i === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, now);
        osc.detune.setValueAtTime((i - 2) * 5, now);

        const peak = i === 0 ? 0.085 : 0.035;
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(peak, now + 1.1);
        g.gain.linearRampToValueAtTime(peak * 0.7, now + 3.2);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 4.8);

        osc.connect(g);
        g.connect(filter);
        g.connect(delay);
        osc.start(now);
        osc.stop(now + 4.9);
      });
    };

    const playVelvetNote = () => {
      if (!sharedCtx || sharedCtx.state !== 'running') return;
      const now = sharedCtx.currentTime;
      const pool = MELODY_POOL[chordIdx % MELODY_POOL.length];
      const freq = pool[Math.floor(Math.random() * pool.length)];

      const osc = sharedCtx.createOscillator();
      const sub = sharedCtx.createOscillator();
      const g = sharedCtx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      sub.type = 'sine';
      sub.frequency.setValueAtTime(freq * 2, now);

      const subGain = sharedCtx.createGain();
      subGain.gain.setValueAtTime(0.18, now);

      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(0.065, now + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);

      osc.connect(g);
      sub.connect(subGain);
      subGain.connect(g);
      g.connect(filter);
      g.connect(delay);

      osc.start(now);
      sub.start(now);
      osc.stop(now + 2.5);
      sub.stop(now + 2.5);
    };

    const beginPlayback = () => {
      playChord(0);
      if (chordTimer === null) {
        chordTimer = window.setInterval(() => {
          chordIdx = (chordIdx + 1) % CHORDS.length;
          playChord(chordIdx);
        }, 4200);
      }
      playVelvetNote();
      if (melodyTimer === null) {
        melodyTimer = window.setInterval(playVelvetNote, 1350);
      }
    };

    if (ctx.state === 'running') {
      beginPlayback();
    } else {
      ctx.resume().then(beginPlayback).catch(() => {});
    }
  } catch {
    // Ignore unsupported audio environments
  }
}

interface AmbientAudioToggleProps {
  ready?: boolean;
}

export function AmbientAudioToggle({ ready = true }: AmbientAudioToggleProps) {
  useEffect(() => {
    if (!ready) return;

    const events = [
      'pointerdown',
      'pointerup',
      'click',
      'touchstart',
      'touchend',
      'keydown',
    ] as const;

    const unlock = () => {
      startAtelierAudio();
      if (sharedCtx?.state === 'running') {
        events.forEach((ev) =>
          window.removeEventListener(ev, unlock, { capture: true }),
        );
      }
    };

    events.forEach((ev) =>
      window.addEventListener(ev, unlock, { capture: true, passive: true }),
    );
    startAtelierAudio();

    return () => {
      events.forEach((ev) =>
        window.removeEventListener(ev, unlock, { capture: true }),
      );
    };
  }, [ready]);

  return null;
}
