let audioContext: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') {
    return null;
  }

  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;

  if (!AudioCtx) {
    return null;
  }

  if (!audioContext) {
    audioContext = new AudioCtx();
  }

  return audioContext;
}

export function playBeep(): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) {
      return;
    }

    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {
        // Ignore autoplay policy rejections when no user gesture is active
      });
    }

    const now = ctx.currentTime;
    const tones: ReadonlyArray<{
      frequency: number;
      startOffset: number;
      duration: number;
    }> = [
      { frequency: 800, startOffset: 0, duration: 0.15 },
      { frequency: 1000, startOffset: 0.16, duration: 0.15 },
    ];

    for (const { frequency, startOffset, duration } of tones) {
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();

      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(frequency, now + startOffset);

      gain.gain.setValueAtTime(0.001, now + startOffset);
      gain.gain.exponentialRampToValueAtTime(0.15, now + startOffset + 0.015);
      gain.gain.exponentialRampToValueAtTime(
        0.001,
        now + startOffset + duration,
      );

      oscillator.connect(gain);
      gain.connect(ctx.destination);

      oscillator.start(now + startOffset);
      oscillator.stop(now + startOffset + duration + 0.01);
    }
  } catch {
    // Gracefully ignore Web Audio API errors in restricted environments
  }
}
