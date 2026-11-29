// Web Audio API Synthesizer and Cyberpunk Music Generator for NEON RUSH

class NeonAudioEngine {
  constructor() {
    this.ctx = null;
    this.sfxVolume = 0.8;
    this.musicVolume = 0.5;
    this.soundEnabled = true;
    this.musicEnabled = true;

    this.musicInterval = null;
    this.musicStep = 0;
    this.isPlayingMusic = false;
  }

  init() {
    if (this.ctx) return;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) {
      this.ctx = new AudioContextClass();
    }
  }

  resume() {
    if (!this.ctx) this.init();
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  setSettings({ soundEnabled, soundVolume, musicEnabled, musicVolume }) {
    if (soundEnabled !== undefined) this.soundEnabled = soundEnabled;
    if (soundVolume !== undefined) this.sfxVolume = soundVolume;
    if (musicEnabled !== undefined) {
      this.musicEnabled = musicEnabled;
      if (!this.musicEnabled) {
        this.stopMusic();
      } else if (this.musicEnabled && !this.isPlayingMusic) {
        this.startMusic();
      }
    }
    if (musicVolume !== undefined) this.musicVolume = musicVolume;
  }

  /* ─── SOUND EFFECTS ─── */

  playClick() {
    if (!this.soundEnabled || !this.ctx) return;
    try {
      this.resume();
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, t);
      osc.frequency.exponentialRampToValueAtTime(300, t + 0.05);

      gain.gain.setValueAtTime(0.15 * this.sfxVolume, t);
      gain.gain.linearRampToValueAtTime(0.001, t + 0.05);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.05);
    } catch {}
  }

  playJump() {
    if (!this.soundEnabled || !this.ctx) return;
    try {
      this.resume();
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(220, t);
      osc.frequency.exponentialRampToValueAtTime(680, t + 0.15);

      gain.gain.setValueAtTime(0.22 * this.sfxVolume, t);
      gain.gain.linearRampToValueAtTime(0.001, t + 0.18);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.18);
    } catch {}
  }

  playSlide() {
    if (!this.soundEnabled || !this.ctx) return;
    try {
      this.resume();
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(320, t);
      osc.frequency.exponentialRampToValueAtTime(110, t + 0.2);

      gain.gain.setValueAtTime(0.16 * this.sfxVolume, t);
      gain.gain.linearRampToValueAtTime(0.001, t + 0.22);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.22);
    } catch {}
  }

  playOrb() {
    if (!this.soundEnabled || !this.ctx) return;
    try {
      this.resume();
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, t);
      osc.frequency.exponentialRampToValueAtTime(1320, t + 0.08);

      gain.gain.setValueAtTime(0.18 * this.sfxVolume, t);
      gain.gain.linearRampToValueAtTime(0.001, t + 0.1);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.1);
    } catch {}
  }

  playCrystal() {
    if (!this.soundEnabled || !this.ctx) return;
    try {
      this.resume();
      const t = this.ctx.currentTime;
      [1046.5, 1318.5, 1567.98].forEach((f, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, t + i * 0.04);
        gain.gain.setValueAtTime(0.2 * this.sfxVolume, t + i * 0.04);
        gain.gain.linearRampToValueAtTime(0.001, t + i * 0.04 + 0.18);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t + i * 0.04);
        osc.stop(t + i * 0.04 + 0.18);
      });
    } catch {}
  }

  playPowerup() {
    if (!this.soundEnabled || !this.ctx) return;
    try {
      this.resume();
      const t = this.ctx.currentTime;
      const notes = [440, 554.37, 659.25, 880];
      notes.forEach((f, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, t + i * 0.06);
        gain.gain.setValueAtTime(0.22 * this.sfxVolume, t + i * 0.06);
        gain.gain.linearRampToValueAtTime(0.001, t + i * 0.06 + 0.25);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t + i * 0.06);
        osc.stop(t + i * 0.06 + 0.25);
      });
    } catch {}
  }

  playHit() {
    if (!this.soundEnabled || !this.ctx) return;
    try {
      this.resume();
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(160, t);
      osc.frequency.linearRampToValueAtTime(40, t + 0.25);

      gain.gain.setValueAtTime(0.3 * this.sfxVolume, t);
      gain.gain.linearRampToValueAtTime(0.001, t + 0.28);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.28);
    } catch {}
  }

  playGameOver() {
    if (!this.soundEnabled || !this.ctx) return;
    try {
      this.resume();
      const t = this.ctx.currentTime;
      const notes = [440, 370, 311, 260];
      notes.forEach((f, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(f, t + i * 0.12);
        gain.gain.setValueAtTime(0.2 * this.sfxVolume, t + i * 0.12);
        gain.gain.linearRampToValueAtTime(0.001, t + i * 0.12 + 0.2);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t + i * 0.12);
        osc.stop(t + i * 0.12 + 0.2);
      });
    } catch {}
  }

  playMissionComplete() {
    if (!this.soundEnabled || !this.ctx) return;
    try {
      this.resume();
      const t = this.ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((f, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, t + i * 0.08);
        gain.gain.setValueAtTime(0.25 * this.sfxVolume, t + i * 0.08);
        gain.gain.linearRampToValueAtTime(0.001, t + i * 0.08 + 0.3);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t + i * 0.08);
        osc.stop(t + i * 0.08 + 0.3);
      });
    } catch {}
  }

  /* ─── PROCEDURAL CYBERPUNK SYNTHWAVE MUSIC ─── */
  startMusic() {
    if (!this.musicEnabled || this.isPlayingMusic) return;
    this.resume();
    if (!this.ctx) return;

    this.isPlayingMusic = true;
    this.musicStep = 0;

    // 16-step synthwave bassline pattern in D minor (D2, F2, G2, A2)
    const bassline = [
      73.42, 73.42, 146.83, 73.42,
      87.31, 87.31, 174.61, 87.31,
      98.00, 98.00, 196.00, 98.00,
      110.0, 110.0, 220.00, 110.0,
    ];

    const stepDuration = 140; // ~107 BPM 16th notes

    this.musicInterval = setInterval(() => {
      if (!this.isPlayingMusic || !this.ctx || this.ctx.state !== 'running') return;
      try {
        const t = this.ctx.currentTime;
        const note = bassline[this.musicStep % bassline.length];

        // Synthesizer bass note
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const filter = this.ctx.createBiquadFilter();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(note, t);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(450 + (this.musicStep % 4) * 80, t);

        const vol = 0.12 * this.musicVolume;
        gain.gain.setValueAtTime(vol, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(t);
        osc.stop(t + 0.12);

        // Hi-hat pulse on off-beats
        if (this.musicStep % 2 === 1) {
          const hatOsc = this.ctx.createOscillator();
          const hatGain = this.ctx.createGain();
          hatOsc.type = 'square';
          hatOsc.frequency.setValueAtTime(3200, t);
          hatGain.gain.setValueAtTime(0.02 * this.musicVolume, t);
          hatGain.gain.linearRampToValueAtTime(0.0001, t + 0.04);
          hatOsc.connect(hatGain);
          hatGain.connect(this.ctx.destination);
          hatOsc.start(t);
          hatOsc.stop(t + 0.04);
        }

        this.musicStep++;
      } catch {}
    }, stepDuration);
  }

  stopMusic() {
    this.isPlayingMusic = false;
    if (this.musicInterval) {
      clearInterval(this.musicInterval);
      this.musicInterval = null;
    }
  }

  destroy() {
    this.stopMusic();
    if (this.ctx) {
      try {
        this.ctx.close();
      } catch {}
      this.ctx = null;
    }
  }
}

export const neonAudio = new NeonAudioEngine();
