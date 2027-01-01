// Lightweight Web Audio API tactile click sound with Normal / Fast / Off modes

export type SoundMode = 'normal' | 'fast' | 'muted';

const SOUND_MODE_STORAGE_KEY = 'zodiac_click_sound_mode_v2';
const LEGACY_MUTE_STORAGE_KEY = 'zodiac_click_sound_muted_v1';

let audioCtx: AudioContext | null = null;
let cachedMode: SoundMode | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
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

export function getSoundMode(): SoundMode {
  if (cachedMode !== null) return cachedMode;
  try {
    const stored = localStorage.getItem(SOUND_MODE_STORAGE_KEY);
    if (stored === 'normal' || stored === 'fast' || stored === 'muted') {
      cachedMode = stored;
      return cachedMode;
    }
    const legacyMuted = localStorage.getItem(LEGACY_MUTE_STORAGE_KEY) === 'true';
    cachedMode = legacyMuted ? 'muted' : 'normal';
  } catch {
    cachedMode = 'normal';
  }
  return cachedMode;
}

export function setSoundMode(mode: SoundMode): void {
  cachedMode = mode;
  try {
    localStorage.setItem(SOUND_MODE_STORAGE_KEY, mode);
    localStorage.setItem(LEGACY_MUTE_STORAGE_KEY, mode === 'muted' ? 'true' : 'false');
  } catch {
    // ignore storage errors
  }
}

export function cycleSoundMode(current: SoundMode): SoundMode {
  if (current === 'normal') return 'fast';
  if (current === 'fast') return 'muted';
  return 'normal';
}

export function isSoundMuted(): boolean {
  return getSoundMode() === 'muted';
}

export function setSoundMuted(muted: boolean): void {
  setSoundMode(muted ? 'muted' : 'normal');
}

export function playClickSound(overrideMode?: SoundMode): void {
  const mode = overrideMode ?? getSoundMode();
  if (mode === 'muted') return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    if (mode === 'fast') {
      // Ultra-snappy crisp micro-tick (~18ms)
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1040, now);
      osc.frequency.exponentialRampToValueAtTime(520, now + 0.015);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.075, now + 0.002);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.019);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.022);
    } else {
      // Soft tactile click pop (~48ms)
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(680, now);
      osc.frequency.exponentialRampToValueAtTime(280, now + 0.042);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.085, now + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.048);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.052);
    }
  } catch {
    // Silently ignore if audio output is blocked
  }
}
