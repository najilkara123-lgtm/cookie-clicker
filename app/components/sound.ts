class SoundManager {
  private ctx: AudioContext | null = null;
  private volume: number = 0.3; // moderate default volume
  private muted: boolean = false;

  private initCtx() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
  }

  getVolume(): number {
    return this.volume;
  }

  setMuted(mute: boolean) {
    this.muted = mute;
    if (!mute) {
      this.initCtx();
    }
  }

  getMuted(): boolean {
    return this.muted;
  }

  playClick() {
    if (this.muted) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const osc = this.ctx.createOscillator();
      const gainNode = this.ctx.createGain();

      osc.connect(gainNode);
      gainNode.connect(this.ctx.destination);

      // Cute pop sound: short triangle wave decaying quickly
      osc.type = 'triangle';
      const now = this.ctx.currentTime;
      osc.frequency.setValueAtTime(450, now);
      osc.frequency.exponentialRampToValueAtTime(150, now + 0.08);

      gainNode.gain.setValueAtTime(this.volume * 0.5, now);
      gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.08);

      osc.start(now);
      osc.stop(now + 0.09);
    } catch (e) {
      console.warn("Audio playback failed", e);
    }
  }

  playPurchase() {
    if (this.muted) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      // Upward pitch cash register arpeggio
      const now = this.ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
      
      notes.forEach((freq, index) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gainNode = this.ctx.createGain();

        osc.connect(gainNode);
        gainNode.connect(this.ctx.destination);

        osc.type = 'sine';
        const noteTime = now + index * 0.05;

        osc.frequency.setValueAtTime(freq, noteTime);
        gainNode.gain.setValueAtTime(this.volume * 0.25, noteTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, noteTime + 0.15);

        osc.start(noteTime);
        osc.stop(noteTime + 0.16);
      });
    } catch (e) {
      console.warn("Audio playback failed", e);
    }
  }

  playChime() {
    if (this.muted) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      // Warm chime sweep for Golden Cookie
      const now = this.ctx.currentTime;
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const gain1 = this.ctx.createGain();
      const gain2 = this.ctx.createGain();

      osc1.connect(gain1);
      gain1.connect(this.ctx.destination);
      osc2.connect(gain2);
      gain2.connect(this.ctx.destination);

      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(587.33, now); // D5
      osc1.frequency.exponentialRampToValueAtTime(1174.66, now + 0.4);

      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(880, now); // A5
      osc2.frequency.exponentialRampToValueAtTime(1760, now + 0.4);

      gain1.gain.setValueAtTime(this.volume * 0.2, now);
      gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.5);

      gain2.gain.setValueAtTime(this.volume * 0.1, now);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.5);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.55);
      osc2.stop(now + 0.55);
    } catch (e) {
      console.warn("Audio playback failed", e);
    }
  }

  playAchievement() {
    if (this.muted) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const melody = [440, 554.37, 659.25, 880]; // A4, C#5, E5, A5
      melody.forEach((freq, index) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gainNode = this.ctx.createGain();

        osc.connect(gainNode);
        gainNode.connect(this.ctx.destination);

        osc.type = 'triangle'; // friendly warm wave
        const noteTime = now + index * 0.10;

        osc.frequency.setValueAtTime(freq, noteTime);
        gainNode.gain.setValueAtTime(this.volume * 0.25, noteTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, noteTime + 0.3);

        osc.start(noteTime);
        osc.stop(noteTime + 0.32);
      });
    } catch (e) {
      console.warn("Audio playback failed", e);
    }
  }
}

export const sound = new SoundManager();
