/**
 * True Physical-Impulse & Room-Convolved Hardwood Acoustic Engine for Takhteh Nard.
 * ZERO sine-wave beeps on wood/dice/checkers!
 * Models real walnut backgammon box acoustics using:
 * 1. A real 130ms ConvolverNode wooden-parlor early-reflection impulse response
 * 2. Ultra-short (1.5ms–5ms) filtered broadband transients shaped through parallel
 *    damped wooden-plate & bone/ivory modal biquad filters
 * 3. Realistic exponentially accelerating double-die bounce chatter ("taka-tak-tik-tik-trrr")
 */
class SoundEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private roomConvolver: ConvolverNode | null = null;
  private dryBus: GainNode | null = null;
  private wetBus: GainNode | null = null;
  private gestureUnlocked = false;
  public muted = false;

  constructor() {
    if (typeof window !== 'undefined') {
      const unlock = () => {
        this.gestureUnlocked = true;
        if (this.ctx && this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
      };
      window.addEventListener('pointerdown', unlock, { passive: true });
      window.addEventListener('keydown', unlock, { passive: true });
    }
  }

  private haptic(pattern: number | number[]): void {
    if (this.muted || typeof navigator === 'undefined') return;
    if (!this.gestureUnlocked && !navigator.userActivation?.hasBeenActive) {
      return;
    }
    try {
      if (typeof navigator.vibrate === 'function') {
        navigator.vibrate(pattern);
      }
    } catch {
      // Ignore on browsers without vibration support
    }
  }

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.gestureUnlocked && !navigator.userActivation?.hasBeenActive) {
      return null;
    }
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    if (!this.noiseBuffer && this.ctx) {
      const sr = this.ctx.sampleRate;
      const len = Math.floor(sr * 0.35);
      const buf = this.ctx.createBuffer(1, len, sr);
      const data = buf.getChannelData(0);
      // Slight pink-weighted crisp white noise for natural material friction & clicks
      let b0 = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        b0 = 0.65 * b0 + 0.35 * w;
        data[i] = w * 0.72 + b0 * 0.28;
      }
      this.noiseBuffer = buf;
    }

    if (!this.dryBus && this.ctx) {
      const sr = this.ctx.sampleRate;
      const master = this.ctx.createDynamicsCompressor();
      master.threshold.value = -10;
      master.knee.value = 12;
      master.ratio.value = 4;
      master.attack.value = 0.002;
      master.release.value = 0.08;
      master.connect(this.ctx.destination);

      this.dryBus = this.ctx.createGain();
      this.dryBus.gain.value = 0.92;
      this.dryBus.connect(master);

      // Build a real 135ms intimate wooden-table & room impulse response
      const irLen = Math.floor(sr * 0.135);
      const irBuf = this.ctx.createBuffer(2, irLen, sr);
      for (let ch = 0; ch < 2; ch++) {
        const chData = irBuf.getChannelData(ch);
        // Sharp early reflections off walnut box walls & tabletop
        const taps = [
          { ms: 2.2 + ch * 0.4, amp: 0.42 },
          { ms: 5.8 + ch * 0.7, amp: 0.28 },
          { ms: 11.5 - ch * 0.5, amp: 0.19 },
          { ms: 19.2 + ch * 0.8, amp: 0.12 },
          { ms: 29.0, amp: 0.08 },
        ];
        for (const tap of taps) {
          const idx = Math.min(irLen - 1, Math.floor((tap.ms / 1000) * sr));
          chData[idx] += tap.amp * (ch === 0 ? 1 : -0.92);
        }
        // Warm low-damped parlor tail
        let lp = 0;
        for (let i = 0; i < irLen; i++) {
          const t = i / irLen;
          const env = Math.pow(1 - t, 3.4) * 0.16;
          lp = lp * 0.72 + (Math.random() * 2 - 1) * 0.28;
          chData[i] += lp * env;
        }
      }

      this.roomConvolver = this.ctx.createConvolver();
      this.roomConvolver.buffer = irBuf;

      this.wetBus = this.ctx.createGain();
      this.wetBus.gain.value = 0.42;
      this.roomConvolver.connect(this.wetBus);
      this.wetBus.connect(master);
    }

    return this.ctx;
  }

  private routeToRoom(node: AudioNode): void {
    if (this.dryBus) node.connect(this.dryBus);
    if (this.roomConvolver) node.connect(this.roomConvolver);
  }

  /**
   * Fires a physically modeled broadband micro-impulse shaped by a resonant
   * biquad body mode — sounds like genuine wood/bone collision, NOT a synth tone.
   */
  private fireImpulseMode(
    ctx: AudioContext,
    at: number,
    freq: number,
    q: number,
    impulseDur: number,
    tailDur: number,
    gainPeak: number
  ): void {
    if (!this.noiseBuffer) return;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    // Random offset into noise buffer so no two clacks ever sound identical!
    const maxOffset = Math.max(0.01, this.noiseBuffer.duration - tailDur - 0.02);
    const offset = Math.random() * maxOffset;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(freq, at);
    filter.Q.setValueAtTime(q, at);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, at);
    env.gain.linearRampToValueAtTime(gainPeak, at + Math.max(0.0007, impulseDur * 0.25));
    env.gain.exponentialRampToValueAtTime(0.0001, at + tailDur);

    src.connect(filter);
    filter.connect(env);
    this.routeToRoom(env);

    src.start(at, offset, tailDur + 0.015);
  }

  /**
   * Single realistic hard ivory/resin die impact on a hollow Iranian walnut board.
   * Layered from 4 purely physical transient bands (ZERO sine oscillators!):
   * - Hollow walnut box body thump (230–320 Hz)
   * - Thin plywood/veneer floor slap (780–1150 Hz)
   * - Hard wood surface crack (2100–2800 Hz)
   * - Dense ivory/bone micro-click (4300–6200 Hz, 3ms!)
   */
  private triggerSingleDieClack(
    ctx: AudioContext,
    at: number,
    intensity: number,
    isWall = false
  ): void {
    const v = Math.max(0.08, Math.min(1.0, intensity));
    const jitter = 0.91 + Math.random() * 0.18;

    // 1. Hollow walnut floor/wall cavity thump (lower & thicker on wall)
    const boxFreq = (isWall ? 205 : 275) * jitter;
    this.fireImpulseMode(
      ctx,
      at,
      boxFreq,
      isWall ? 4.2 : 5.5,
      0.004,
      0.036,
      0.42 * v
    );

    // 2. Hardwood floor plate resonance
    this.fireImpulseMode(
      ctx,
      at,
      (isWall ? 680 : 940) * jitter,
      5.2,
      0.003,
      0.024,
      0.34 * v
    );

    // 3. Sharp hardwood impact crack
    this.fireImpulseMode(
      ctx,
      at,
      2350 * jitter,
      3.8,
      0.002,
      0.013,
      0.28 * v
    );

    // 4. Hard ivory/camel-bone contact click (bright, ultra-short 4–6ms!)
    this.fireImpulseMode(
      ctx,
      at,
      4950 * (0.94 + Math.random() * 0.14),
      2.6,
      0.0012,
      0.007,
      0.22 * v
    );
  }

  /**
   * Die-to-die midair / sliding bone click (high, crisp, dry ivory-on-ivory clink).
   */
  private triggerBoneClink(ctx: AudioContext, at: number, intensity: number): void {
    const jitter = 0.93 + Math.random() * 0.15;
    this.fireImpulseMode(ctx, at, 3350 * jitter, 6.5, 0.0012, 0.009, 0.24 * intensity);
    this.fireImpulseMode(ctx, at, 5900 * jitter, 4.5, 0.001, 0.006, 0.2 * intensity);
  }

  /**
   * Called directly by the 3D physics engine when a die hits the wooden floor or rail.
   */
  public playDiceBounce(intensity = 0.75, isWall = false): void {
    if (intensity > 0.45) this.haptic(isWall ? 10 : 7);
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    this.triggerSingleDieClack(ctx, now, intensity, isWall);
    // Add natural micro edge-to-face double tap on heavier drops
    if (intensity > 0.35 && !isWall) {
      const dtMicro = 0.019 + Math.random() * 0.016;
      this.triggerSingleDieClack(ctx, now + dtMicro, intensity * 0.45, false);
    }
  }

  /**
   * Authentic full in-person double-die toss across a hollow Persian walnut backgammon box:
   * soft hand/cup rattle -> midair bone clink -> realistic accelerating bounce chatter
   * ("tak-taka-tik-tik-trr") for BOTH dice slightly staggered!
   */
  public playDiceRoll(): void {
    this.haptic([12, 32, 9, 24, 7]);
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t0 = ctx.currentTime;

    // 1. Brief palm/leather cup shake & bone clink before release
    this.triggerBoneClink(ctx, t0 + 0.006, 0.48);
    this.triggerBoneClink(ctx, t0 + 0.052, 0.62);

    // 2. Soft air-and-palm release brush
    this.fireImpulseMode(ctx, t0 + 0.075, 780, 1.1, 0.012, 0.042, 0.09);

    // 3. Die 1 & Die 2 realistic exponentially accelerating bounce chatter on walnut floor
    const die1Start = t0 + 0.115;
    const die2Start = t0 + 0.152 + Math.random() * 0.025;

    const scheduleDieChatter = (start: number, baseEnergy: number, hitRailFirst: boolean) => {
      let cur = start;
      let dt = 0.118 + Math.random() * 0.024;
      let energy = baseEnergy;

      if (hitRailFirst) {
        this.triggerSingleDieClack(ctx, cur, energy * 0.85, true);
        cur += 0.068 + Math.random() * 0.015;
        energy *= 0.86;
      }

      // 5–6 diminishing, accelerating hops as die loses vertical energy & chatters flat
      const hops = 5;
      for (let h = 0; h < hops; h++) {
        this.triggerSingleDieClack(ctx, cur, energy, false);
        // Tiny secondary corner-roll click on the first two bounces
        if (h < 2) {
          this.triggerSingleDieClack(
            ctx,
            cur + 0.018 + Math.random() * 0.012,
            energy * 0.46,
            false
          );
        }
        cur += dt;
        dt *= 0.58 + Math.random() * 0.08;
        energy *= 0.62;
      }
      // Final soft flat-face settle tap
      this.triggerSingleDieClack(ctx, cur, 0.14, false);
    };

    scheduleDieChatter(die1Start, 0.92, Math.random() < 0.45);
    scheduleDieChatter(die2Start, 0.82, false);

    // Occasional crisp die-on-die kiss on the board
    if (Math.random() < 0.65) {
      this.triggerBoneClink(ctx, die2Start + 0.085 + Math.random() * 0.06, 0.55);
    }
  }

  /**
   * Weighted carved wood/ivory checker sliding gently and landing cleanly on walnut wood.
   */
  public playMove(isBearOff = false): void {
    this.haptic(isBearOff ? [10, 18, 8] : 9);
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const jitter = 0.94 + Math.random() * 0.12;

    // Subtle satin-varnish wood slide whisper right before setting down
    this.fireImpulseMode(ctx, t, 1350 * jitter, 1.5, 0.008, 0.032, 0.065);

    // Weighted solid disc drop onto hollow walnut cavity
    const dropAt = t + 0.022;
    this.fireImpulseMode(
      ctx,
      dropAt,
      (isBearOff ? 175 : 215) * jitter,
      4.5,
      0.004,
      0.044,
      0.52
    );
    this.fireImpulseMode(
      ctx,
      dropAt,
      (isBearOff ? 780 : 960) * jitter,
      4.2,
      0.0025,
      0.022,
      0.32
    );
    this.fireImpulseMode(
      ctx,
      dropAt,
      (isBearOff ? 2250 : 2750) * jitter,
      3.0,
      0.0015,
      0.011,
      0.19
    );

    // Clicking against neighboring stacked checker when bearing off into tray
    if (isBearOff) {
      this.triggerBoneClink(ctx, dropAt + 0.028, 0.45);
    }
  }

  /**
   * Crisp authoritative blot-hit: sharp checker-on-checker bone/wood clack
   * followed by the captured checker landing on the raised central walnut bar!
   */
  public playHit(): void {
    this.haptic([20, 30, 14]);
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;

    // 1. Sharp checker-striking-checker clack
    this.triggerBoneClink(ctx, t, 0.95);
    this.fireImpulseMode(ctx, t, 310, 4.0, 0.004, 0.045, 0.48);
    this.fireImpulseMode(ctx, t, 1480, 4.2, 0.002, 0.018, 0.38);

    // 2. Hit checker bouncing onto the raised central walnut bar 75ms later
    const barAt = t + 0.078;
    this.triggerSingleDieClack(ctx, barAt, 0.72, true);
    this.triggerSingleDieClack(ctx, barAt + 0.042, 0.34, true);
  }

  /**
   * Heavy solid antique-brass doubling cube placed decisively on the walnut shelf.
   */
  public playDouble(): void {
    this.haptic([18, 22, 24]);
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;

    this.fireImpulseMode(ctx, t, 165, 3.8, 0.005, 0.06, 0.56);
    this.fireImpulseMode(ctx, t, 640, 4.5, 0.003, 0.032, 0.32);
    // Subtle heavy antique brass metallic ping
    this.fireImpulseMode(ctx, t + 0.002, 2950, 14.0, 0.002, 0.085, 0.15);
  }

  /**
   * Quiet crisp wooden mechanical chess-clock tick during final 5 seconds.
   */
  public playTick(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    this.fireImpulseMode(ctx, t, 3100, 5.5, 0.001, 0.012, 0.16);
    this.fireImpulseMode(ctx, t, 1180, 4.5, 0.0015, 0.016, 0.11);
  }

  /**
   * Subtle warm wooden-plucked chime for incoming friend/match invites.
   */
  public playInviteChime(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    [587.33, 880].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t + idx * 0.1);
      gain.gain.setValueAtTime(0.0001, t + idx * 0.1);
      gain.gain.linearRampToValueAtTime(0.11, t + idx * 0.1 + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + idx * 0.1 + 0.28);
      osc.connect(gain);
      this.routeToRoom(gain);
      osc.start(t + idx * 0.1);
      osc.stop(t + idx * 0.1 + 0.3);
    });
  }

  /**
   * Soft organic pop when sending a banter reaction or sticker.
   */
  public playReaction(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    this.fireImpulseMode(ctx, t, 880, 3.2, 0.003, 0.025, 0.14);
    this.fireImpulseMode(ctx, t + 0.028, 1650, 4.0, 0.002, 0.028, 0.16);
  }

  /**
   * Warm traditional Persian Santur hammered-string chord on round/match victory.
   */
  public playGameEnd(won: boolean): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const notes = won ? [293.66, 369.99, 440.0, 587.33] : [329.63, 293.66, 220.0];
    notes.forEach((freq, idx) => {
      const start = t + idx * 0.095;
      const osc = ctx.createOscillator();
      const harm = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      harm.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      harm.frequency.setValueAtTime(freq * 2, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.12, start + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.65);
      osc.connect(gain);
      harm.connect(gain);
      this.routeToRoom(gain);
      osc.start(start);
      harm.start(start);
      osc.stop(start + 0.7);
      harm.stop(start + 0.7);
    });
  }
}

export const soundEngine = new SoundEngine();
