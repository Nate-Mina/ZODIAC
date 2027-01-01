// Lightweight Web Audio API tactile click sound with mute preference

const MUTE_STORAGE_KEY = 'zodiac_click_sound_muted_v1';

let audioCtx: AudioContext | null = null;
let cachedMuted: boolean | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;

  if (!audioCtx) {
    try {
      audioCtx = new Ctx();
    } catch {
      return null;
    }
  }

  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {
      // Ignore autoplay errors until next gesture
    });
  }
  return audioCtx;
}

export function isSoundMuted(): boolean {
  if (cachedMuted !== null) return cachedMuted;
  try {
    cachedMuted = localStorage.getItem(MUTE_STORAGE_KEY) === 'true';
  } catch {
    cachedMuted = false;
  }
  return cachedMuted;
}

export function setSoundMuted(muted: boolean): void {
  cachedMuted = muted;
  try {
    localStorage.setItem(MUTE_STORAGE_KEY, muted ? 'true' : 'false');
  } catch {
    // ignore storage errors
  }
}

export function playClickSound(): void {
  if (isSoundMuted()) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    // Crisp, gentle downward pitch pop (sounds like a soft mechanical/UI tap)
    osc.frequency.setValueAtTime(680, now);
    osc.frequency.exponentialRampToValueAtTime(280, now + 0.042);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.085, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.048);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.052);
  } catch {
    // Silently ignore if audio output is blocked
  }
}
