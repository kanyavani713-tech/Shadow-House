(function (root) {
  const SH = (root.ShadowHouse = root.ShadowHouse || {});

  class SoundManager {
    constructor() {
      this.muted = false;
      this.ctx = null;
    }

    ensureContext() {
      if (this.muted) return null;
      if (!this.ctx && typeof window !== "undefined") {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    toggleMute() {
      this.muted = !this.muted;
      return this.muted;
    }

    playTone(freq, endFreq, duration, type = "sine", volume = 0.12, delay = 0) {
      const ctx = this.ensureContext();
      if (!ctx) return;

      const start = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);
      if (endFreq !== freq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), start + duration);
      }

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(volume, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + duration + 0.02);
    }

    playLampOn() {
      this.playTone(420, 740, 0.14, "triangle", 0.12);
    }

    playLampOff() {
      this.playTone(260, 95, 0.22, "sawtooth", 0.06);
    }

    playClue() {
      this.playTone(523, 523, 0.11, "sine", 0.12, 0);
      this.playTone(659, 659, 0.11, "sine", 0.12, 0.08);
      this.playTone(784, 784, 0.18, "sine", 0.13, 0.16);
    }

    playBreaker() {
      this.playTone(220, 620, 0.2, "square", 0.09);
    }

    playPulse() {
      this.playTone(680, 180, 0.24, "sine", 0.14);
    }

    playDoorOpen() {
      this.playTone(392, 587, 0.18, "triangle", 0.13, 0);
      this.playTone(587, 784, 0.25, "triangle", 0.13, 0.12);
    }

    playHurt() {
      this.playTone(170, 65, 0.28, "sawtooth", 0.14);
    }

    playWin() {
      const notes = [523, 659, 784, 1046];
      notes.forEach((n, idx) => {
        this.playTone(n, n, 0.2, "triangle", 0.12, idx * 0.1);
      });
    }

    playLose() {
      const notes = [330, 294, 247, 175];
      notes.forEach((n, idx) => {
        this.playTone(n, n * 0.94, 0.25, "sawtooth", 0.09, idx * 0.13);
      });
    }
  }

  SH.SoundManager = SoundManager;
})(typeof globalThis !== "undefined" ? globalThis : window);
