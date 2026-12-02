export interface QrMatrixCell {
  x: number;
  y: number;
}

export function buildQrMatrix(seed: string): QrMatrixCell[] {
  let s = Number(seed) || 1000;
  const nextRand = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };

  const cells: QrMatrixCell[] = [];
  for (let y = 0; y < 17; y++) {
    for (let x = 0; x < 17; x++) {
      const inFinder =
        (x < 5 && y < 5) ||
        (x > 11 && y < 5) ||
        (x < 5 && y > 11);

      const filled = inFinder
        ? x % 4 === 0 ||
          y % 4 === 0 ||
          (x % 4 === 2 && y % 4 === 2) ||
          (x > 11 && (x - 12) % 4 === 2 && y % 4 === 2) ||
          (y > 11 && x % 4 === 2 && (y - 12) % 4 === 2)
        : nextRand() > 0.5;

      if (filled) {
        cells.push({ x, y });
      }
    }
  }
  return cells;
}

export function playToneBeep(freq = 880, duration = 0.16): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch {
    // Ignore audio context restrictions before user interaction
  }
}
