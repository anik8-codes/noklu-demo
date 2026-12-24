let ctx: AudioContext | undefined;

/** Three-note musical horn, synthesised so there is no audio file to load. */
export function honk() {
  try {
    ctx ??= new AudioContext();
    if (ctx.state === 'suspended') void ctx.resume();
    for (const [i, delay] of [0, 0.17, 0.34].entries()) {
      for (const pitch of [370, 466]) {
        const osc = ctx.createOscillator(), gain = ctx.createGain(), at = ctx.currentTime + delay;
        osc.type = 'square';
        osc.frequency.value = pitch * (i === 1 ? 1.19 : 1);
        gain.gain.setValueAtTime(0.045, at);
        gain.gain.exponentialRampToValueAtTime(0.001, at + 0.15);
        osc.connect(gain).connect(ctx.destination);
        osc.start(at);
        osc.stop(at + 0.16);
      }
    }
  } catch { /* sound is a bonus */ }
}

export const prefersCalm = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
