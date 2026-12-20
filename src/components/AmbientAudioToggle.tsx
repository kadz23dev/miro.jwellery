import { useEffect, useRef } from 'react';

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

interface AmbientAudioToggleProps {
  ready?: boolean;
}

export function AmbientAudioToggle({ ready = true }: AmbientAudioToggleProps) {
  const ctxRef = useRef<AudioContext | null>(null);
  const startedLoopsRef = useRef(false);
  const chordTimerRef = useRef<number | null>(null);
  const melodyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;

    const ensureContextAndPlay = async () => {
      try {
        if (!ctxRef.current) {
          ctxRef.current = new AudioCtx();
        }
        const ctx = ctxRef.current;

        if (ctx.state === 'suspended') {
          await ctx.resume();
        }

        if (ctx.state !== 'running' || startedLoopsRef.current) return;
        startedLoopsRef.current = true;

        const master = ctx.createGain();
        master.gain.setValueAtTime(0.0001, ctx.currentTime);
        master.gain.linearRampToValueAtTime(0.28, ctx.currentTime + 1.4);
        master.connect(ctx.destination);

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(850, ctx.currentTime);
        filter.connect(master);

        const delay = ctx.createDelay(1.2);
        delay.delayTime.setValueAtTime(0.48, ctx.currentTime);
        const feedback = ctx.createGain();
        feedback.gain.setValueAtTime(0.42, ctx.currentTime);
        const wetFilter = ctx.createBiquadFilter();
        wetFilter.type = 'lowpass';
        wetFilter.frequency.setValueAtTime(700, ctx.currentTime);

        delay.connect(wetFilter);
        wetFilter.connect(feedback);
        feedback.connect(delay);
        wetFilter.connect(master);

        let chordIdx = 0;

        const playChord = (idx: number) => {
          if (!ctxRef.current || ctxRef.current.state !== 'running') return;
          const now = ctxRef.current.currentTime;
          const chord = CHORDS[idx % CHORDS.length];

          chord.forEach((freq, i) => {
            const osc = ctxRef.current!.createOscillator();
            const g = ctxRef.current!.createGain();
            osc.type = i === 0 ? 'sine' : 'triangle';
            osc.frequency.setValueAtTime(freq, now);
            osc.detune.setValueAtTime((i - 2) * 5, now);

            const peak = i === 0 ? 0.08 : 0.032;
            g.gain.setValueAtTime(0.0001, now);
            g.gain.linearRampToValueAtTime(peak, now + 1.2);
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
          if (!ctxRef.current || ctxRef.current.state !== 'running') return;
          const now = ctxRef.current.currentTime;
          const pool = MELODY_POOL[chordIdx % MELODY_POOL.length];
          const freq = pool[Math.floor(Math.random() * pool.length)];

          const osc = ctxRef.current.createOscillator();
          const sub = ctxRef.current.createOscillator();
          const g = ctxRef.current.createGain();

          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, now);
          sub.type = 'sine';
          sub.frequency.setValueAtTime(freq * 2, now);

          const subGain = ctxRef.current.createGain();
          subGain.gain.setValueAtTime(0.18, now);

          g.gain.setValueAtTime(0.0001, now);
          g.gain.exponentialRampToValueAtTime(0.06, now + 0.04);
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

        playChord(0);
        chordTimerRef.current = window.setInterval(() => {
          chordIdx = (chordIdx + 1) % CHORDS.length;
          playChord(chordIdx);
        }, 4200);

        playVelvetNote();
        melodyTimerRef.current = window.setInterval(playVelvetNote, 1350);
      } catch {
        // Ignore if browser blocks until next user gesture
      }
    };

    const events = [
      'pointerdown',
      'pointerup',
      'click',
      'touchstart',
      'touchend',
      'keydown',
    ] as const;

    const onInteract = () => {
      ensureContextAndPlay().then(() => {
        if (startedLoopsRef.current) {
          events.forEach((ev) =>
            window.removeEventListener(ev, onInteract, { capture: true }),
          );
        }
      });
    };

    events.forEach((ev) =>
      window.addEventListener(ev, onInteract, { capture: true, passive: true }),
    );

    if (ready) {
      ensureContextAndPlay();
    }

    return () => {
      events.forEach((ev) =>
        window.removeEventListener(ev, onInteract, { capture: true }),
      );
    };
  }, [ready]);

  useEffect(() => {
    return () => {
      if (chordTimerRef.current !== null)
        window.clearInterval(chordTimerRef.current);
      if (melodyTimerRef.current !== null)
        window.clearInterval(melodyTimerRef.current);
      ctxRef.current?.close().catch(() => {});
    };
  }, []);

  return null;
}
