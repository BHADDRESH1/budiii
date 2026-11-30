/**
 * Romantic ambient music engine:
 * - Synthesizes a warm, expressive romantic piano + soft strings progression via Web Audio API
 *   so music works reliably offline with zero external audio failures.
 * - Also supports playing a user-uploaded custom song Blob seamlessly.
 * - Starts only after a user interaction and smoothly ducks when videos play.
 */
class RomanticMusicEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private delayNode: DelayNode | null = null;
  private isPlaying = false;
  private isMuted = false;
  private isDucked = false;
  private loopTimer: number | null = null;
  private stepIndex = 0;

  private customAudioEl: HTMLAudioElement | null = null;
  private customAudioUrl: string | null = null;
  private customAudioIsObjectUrl = false;

  // Romantic progression: Fmaj7 -> C/E -> Dm7 -> Bbmaj7 (in Hz)
  private readonly chords: number[][] = [
    [174.61, 220.0, 261.63, 329.63, 440.0, 523.25], // Fmaj7
    [164.81, 261.63, 329.63, 392.0, 493.88, 523.25], // Cmaj7/E
    [146.83, 220.0, 261.63, 349.23, 440.0, 587.33], // Dm7
    [116.54, 174.61, 220.0, 293.66, 349.23, 440.0], // Bbmaj7
  ];

  // Delicate upper melody notes woven over the arpeggio
  private readonly melodyNotes: (number | null)[] = [
    659.25, null, 587.33, 523.25, null, 659.25,
    587.33, null, 523.25, 493.88, null, 523.25,
    587.33, null, 698.46, 659.25, null, 587.33,
    523.25, null, 440.0, null, 523.25, null,
  ];

  public setCustomAudio(source: Blob | string | null): void {
    const wasPlaying = this.isPlaying && !this.isMuted;
    this.stopCustomAudio();

    if (source) {
      if (typeof source === 'string') {
        this.customAudioUrl = source;
        this.customAudioIsObjectUrl = false;
      } else {
        this.customAudioUrl = URL.createObjectURL(source);
        this.customAudioIsObjectUrl = true;
      }
      const audio = new Audio(this.customAudioUrl);
      audio.loop = true;
      audio.volume = this.isMuted ? 0 : this.isDucked ? 0.08 : 0.45;
      this.customAudioEl = audio;
      if (wasPlaying) {
        this.stopSynth();
        void audio.play().catch(() => {});
      }
    } else if (wasPlaying) {
      this.startSynth();
    }
  }

  private stopCustomAudio(): void {
    if (this.customAudioEl) {
      this.customAudioEl.pause();
      this.customAudioEl = null;
    }
    if (this.customAudioUrl) {
      if (this.customAudioIsObjectUrl) {
        URL.revokeObjectURL(this.customAudioUrl);
      }
      this.customAudioUrl = null;
      this.customAudioIsObjectUrl = false;
    }
  }

  public startFromInteraction(): void {
    if (this.isPlaying) {
      if (!this.isMuted) this.applyVolume();
      return;
    }
    this.isPlaying = true;
    this.isMuted = false;

    if (this.customAudioEl) {
      this.customAudioEl.volume = this.isDucked ? 0.08 : 0.45;
      void this.customAudioEl.play().catch(() => {});
    } else {
      this.startSynth();
    }
  }

  public toggleMute(): boolean {
    if (!this.isPlaying) {
      this.startFromInteraction();
      return false; // unmuted
    }
    this.isMuted = !this.isMuted;
    this.applyVolume();
    return this.isMuted;
  }

  public setMuted(muted: boolean): void {
    if (!this.isPlaying && !muted) {
      this.startFromInteraction();
      return;
    }
    this.isMuted = muted;
    this.applyVolume();
  }

  public setDucked(ducked: boolean): void {
    this.isDucked = ducked;
    this.applyVolume();
  }

  public getState(): { isPlaying: boolean; isMuted: boolean } {
    return { isPlaying: this.isPlaying, isMuted: this.isMuted };
  }

  private applyVolume(): void {
    if (this.customAudioEl) {
      if (this.isMuted) {
        this.customAudioEl.pause();
      } else {
        this.customAudioEl.volume = this.isDucked ? 0.06 : 0.45;
        if (this.customAudioEl.paused && this.isPlaying) {
          void this.customAudioEl.play().catch(() => {});
        }
      }
    }

    if (this.ctx && this.masterGain) {
      if (this.ctx.state === 'suspended' && !this.isMuted) {
        void this.ctx.resume();
      }
      const target = this.isMuted ? 0.0001 : this.isDucked ? 0.04 : 0.28;
      this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.25);
    }
  }

  private startSynth(): void {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();

      const master = this.ctx.createGain();
      master.gain.value = this.isMuted ? 0.0001 : 0.28;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 1850;
      filter.Q.value = 0.7;

      const delay = this.ctx.createDelay(1.0);
      delay.delayTime.value = 0.38;
      const delayFeedback = this.ctx.createGain();
      delayFeedback.gain.value = 0.34;
      const delayWet = this.ctx.createGain();
      delayWet.gain.value = 0.28;

      filter.connect(master);
      filter.connect(delay);
      delay.connect(delayFeedback);
      delayFeedback.connect(delay);
      delay.connect(delayWet);
      delayWet.connect(master);
      master.connect(this.ctx.destination);

      this.masterGain = master;
      this.delayNode = filter as unknown as DelayNode;
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    if (this.loopTimer !== null) {
      window.clearInterval(this.loopTimer);
    }

    this.playStep();
    this.loopTimer = window.setInterval(() => this.playStep(), 620);
  }

  private stopSynth(): void {
    if (this.loopTimer !== null) {
      window.clearInterval(this.loopTimer);
      this.loopTimer = null;
    }
  }

  private playStep(): void {
    if (!this.ctx || !this.delayNode || this.isMuted || this.ctx.state !== 'running') return;

    const now = this.ctx.currentTime;
    const chordIdx = Math.floor(this.stepIndex / 6) % this.chords.length;
    const noteInChord = this.stepIndex % 6;
    const chord = this.chords[chordIdx];

    // Warm piano arpeggio note
    this.triggerSoftTone(chord[noteInChord], now, 2.1, 0.14, 'triangle');

    // Warm string pad on the downbeat of each bar
    if (noteInChord === 0) {
      this.triggerSoftTone(chord[0] * 0.5, now, 3.8, 0.08, 'sine');
      this.triggerSoftTone(chord[2], now, 3.6, 0.05, 'sine');
    }

    // Gentle high melody sparkle
    const melody = this.melodyNotes[this.stepIndex % this.melodyNotes.length];
    if (melody) {
      this.triggerSoftTone(melody, now + 0.04, 2.4, 0.085, 'sine');
    }

    this.stepIndex = (this.stepIndex + 1) % 24;
  }

  private triggerSoftTone(
    freq: number,
    startTime: number,
    duration: number,
    peakGain: number,
    type: OscillatorType
  ): void {
    if (!this.ctx || !this.delayNode) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.09);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(this.delayNode);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.05);
  }
}

export const musicEngine = new RomanticMusicEngine();
