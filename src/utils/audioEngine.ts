import { ThemeId, VoicePresetId } from '../types/puppet';

type SfxType =
  | 'click'
  | 'stitch'
  | 'pop'
  | 'wiggle'
  | 'flap'
  | 'curtain'
  | 'shutter'
  | 'finish';

class PuppetAudioEngine {
  private ctx: AudioContext | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private musicTimer: number | null = null;
  private droneOsc: OscillatorNode | null = null;
  private droneGain: GainNode | null = null;
  private isMusicPlaying = false;
  private currentTheme: ThemeId = 'normal';
  private stepIndex = 0;

  // Microphone & Voice FX state
  private micStream: MediaStream | null = null;
  private micSource: MediaStreamAudioSourceNode | null = null;
  private analyser: AnalyserNode | null = null;
  private analyserData: Uint8Array<ArrayBuffer> | null = null;
  private pitchProcessor: ScriptProcessorNode | null = null;
  private fxGain: GainNode | null = null;
  private monitorGain: GainNode | null = null;
  private delayNode: DelayNode | null = null;
  private feedbackGain: GainNode | null = null;
  private filterNode: BiquadFilterNode | null = null;
  private recordingDest: MediaStreamAudioDestinationNode | null = null;

  private voicePreset: VoicePresetId = 'none';
  private monitorEnabled = false;

  // Granular pitch-shift circular buffer state
  private readonly bufferSize = 4096;
  private ringBuffer = new Float32Array(4096);
  private writeIdx = 0;
  private phaseA = 0;
  private phaseB = 0.5;

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.16;
      this.musicGain.connect(this.ctx.destination);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.25;
      this.sfxGain.connect(this.ctx.destination);

      this.recordingDest = this.ctx.createMediaStreamDestination();
      this.musicGain.connect(this.recordingDest);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public setTheme(theme: ThemeId) {
    this.currentTheme = theme;
    if (this.isMusicPlaying) {
      this.stopMusic();
      this.startMusic(theme);
    }
  }

  public startMusic(theme: ThemeId = this.currentTheme) {
    this.currentTheme = theme;
    const ctx = this.ensureContext();
    this.stopMusic();
    this.isMusicPlaying = true;
    this.stepIndex = 0;

    if (theme === 'horror') {
      // Low eerie drone
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      osc.type = 'sawtooth';
      osc.frequency.value = 55; // A1
      filter.type = 'lowpass';
      filter.frequency.value = 180;
      gain.gain.value = 0.08;
      osc.connect(filter);
      filter.connect(gain);
      if (this.musicGain) gain.connect(this.musicGain);
      osc.start();
      this.droneOsc = osc;
      this.droneGain = gain;
    }

    const intervalMs = theme === 'cute' ? 320 : theme === 'horror' ? 680 : 280;
    this.musicTimer = window.setInterval(() => {
      this.playMusicStep();
    }, intervalMs);
  }

  public stopMusic() {
    this.isMusicPlaying = false;
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    if (this.droneOsc) {
      try {
        this.droneOsc.stop();
        this.droneOsc.disconnect();
      } catch {
        // ignore already stopped
      }
      this.droneOsc = null;
    }
    if (this.droneGain) {
      this.droneGain.disconnect();
      this.droneGain = null;
    }
  }

  public getIsMusicPlaying(): boolean {
    return this.isMusicPlaying;
  }

  private playMusicStep() {
    if (!this.ctx || !this.musicGain) return;
    const now = this.ctx.currentTime;
    const step = this.stepIndex++;

    if (this.currentTheme === 'cute') {
      // Cheerful music box notes in F major
      const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 880.0, 659.25];
      const freq = scale[step % scale.length];
      if (step % 4 === 3 && Math.random() < 0.35) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.18, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      osc.connect(gain);
      gain.connect(this.musicGain);
      osc.start(now);
      osc.stop(now + 0.48);
    } else if (this.currentTheme === 'horror') {
      // Sparse eerie haunted music box
      const notes = [220, 233.08, 0, 277.18, 220, 0, 207.65, 196];
      const freq = notes[step % notes.length];
      if (!freq) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.linearRampToValueAtTime(freq * 0.985, now + 0.7);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.14, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.85);
      osc.connect(gain);
      gain.connect(this.musicGain);
      osc.start(now);
      osc.stop(now + 0.9);
    } else {
      // Playful felt puppet theater marimba groove
      const pattern = [261.63, 329.63, 392.0, 329.63, 440.0, 392.0, 329.63, 293.66];
      const freq = pattern[step % pattern.length];
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.16, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.connect(gain);
      gain.connect(this.musicGain);
      osc.start(now);
      osc.stop(now + 0.24);
    }
  }

  public playSfx(type: SfxType) {
    const ctx = this.ensureContext();
    if (!this.sfxGain) return;
    const now = ctx.currentTime;

    if (type === 'click' || type === 'stitch') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type === 'stitch' ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(type === 'stitch' ? 420 : 540, now);
      osc.frequency.exponentialRampToValueAtTime(type === 'stitch' ? 240 : 720, now + 0.06);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.08);
    } else if (type === 'pop') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(260, now);
      osc.frequency.exponentialRampToValueAtTime(640, now + 0.09);
      gain.gain.setValueAtTime(0.24, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.12);
    } else if (type === 'wiggle') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.linearRampToValueAtTime(360, now + 0.08);
      osc.frequency.linearRampToValueAtTime(200, now + 0.16);
      osc.frequency.linearRampToValueAtTime(340, now + 0.24);
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.3);
    } else if (type === 'flap') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(170, now);
      osc.frequency.exponentialRampToValueAtTime(95, now + 0.15);
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.18);
    } else if (type === 'curtain' || type === 'finish') {
      const notes = type === 'finish' ? [392, 493.88, 587.33, 783.99] : [261.63, 329.63, 392];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        const t = now + i * 0.065;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.18, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
        osc.connect(gain);
        if (this.sfxGain) gain.connect(this.sfxGain);
        osc.start(t);
        osc.stop(t + 0.3);
      });
    } else if (type === 'shutter') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(980, now);
      osc.frequency.exponentialRampToValueAtTime(180, now + 0.05);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.07);
    }
  }

  public async startMicrophone(): Promise<void> {
    const ctx = this.ensureContext();
    if (this.micStream) return;

    const stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
      },
    });
    this.micStream = stream;
    this.micSource = ctx.createMediaStreamSource(stream);

    this.analyser = ctx.createAnalyser();
    this.analyser.fftSize = 512;
    this.analyser.smoothingTimeConstant = 0.55;
    this.analyserData = new Uint8Array(new ArrayBuffer(this.analyser.frequencyBinCount));
    this.micSource.connect(this.analyser);

    // Build real-time pitch shifter + echo FX chain
    this.pitchProcessor = ctx.createScriptProcessor(1024, 1, 1);
    const grainLen = 1024;
    this.pitchProcessor.onaudioprocess = (ev) => {
      const input = ev.inputBuffer.getChannelData(0);
      const output = ev.outputBuffer.getChannelData(0);
      const ratio =
        this.voicePreset === 'cute'
          ? 1.42
          : this.voicePreset === 'horror'
          ? 0.68
          : 1.0;

      if (ratio === 1.0) {
        output.set(input);
        return;
      }

      const phaseDelta = (1 - ratio) / grainLen;
      for (let i = 0; i < input.length; i++) {
        this.ringBuffer[this.writeIdx] = input[i];

        this.phaseA = (this.phaseA + phaseDelta + 1) % 1;
        this.phaseB = (this.phaseA + 0.5) % 1;

        const delayA = this.phaseA * grainLen;
        const delayB = this.phaseB * grainLen;

        const idxA =
          (this.writeIdx - Math.floor(delayA) + this.bufferSize) % this.bufferSize;
        const idxB =
          (this.writeIdx - Math.floor(delayB) + this.bufferSize) % this.bufferSize;

        // Hann crossfade window so grain transitions stay smooth
        const winA = 0.5 * (1 - Math.cos(2 * Math.PI * this.phaseA));
        const winB = 0.5 * (1 - Math.cos(2 * Math.PI * this.phaseB));

        output[i] = this.ringBuffer[idxA] * winA + this.ringBuffer[idxB] * winB;
        this.writeIdx = (this.writeIdx + 1) % this.bufferSize;
      }
    };

    this.filterNode = ctx.createBiquadFilter();
    this.delayNode = ctx.createDelay(1.0);
    this.feedbackGain = ctx.createGain();
    this.fxGain = ctx.createGain();
    this.monitorGain = ctx.createGain();

    this.fxGain.gain.value = 1.0;
    this.monitorGain.gain.value = this.monitorEnabled ? 0.85 : 0.0;

    this.micSource.connect(this.pitchProcessor);
    this.pitchProcessor.connect(this.filterNode);
    this.filterNode.connect(this.fxGain);

    // Echo loop (active primarily in Horror preset)
    this.filterNode.connect(this.delayNode);
    this.delayNode.connect(this.feedbackGain);
    this.feedbackGain.connect(this.delayNode);
    this.delayNode.connect(this.fxGain);

    this.fxGain.connect(this.monitorGain);
    this.monitorGain.connect(ctx.destination);

    if (this.recordingDest) {
      this.fxGain.connect(this.recordingDest);
    }

    this.applyVoicePresetParams();
  }

  public stopMicrophone() {
    if (this.pitchProcessor) {
      this.pitchProcessor.disconnect();
      this.pitchProcessor.onaudioprocess = null;
      this.pitchProcessor = null;
    }
    if (this.filterNode) {
      this.filterNode.disconnect();
      this.filterNode = null;
    }
    if (this.delayNode) {
      this.delayNode.disconnect();
      this.delayNode = null;
    }
    if (this.feedbackGain) {
      this.feedbackGain.disconnect();
      this.feedbackGain = null;
    }
    if (this.fxGain) {
      this.fxGain.disconnect();
      this.fxGain = null;
    }
    if (this.monitorGain) {
      this.monitorGain.disconnect();
      this.monitorGain = null;
    }
    if (this.analyser) {
      this.analyser.disconnect();
      this.analyser = null;
    }
    if (this.micSource) {
      this.micSource.disconnect();
      this.micSource = null;
    }
    if (this.micStream) {
      this.micStream.getTracks().forEach((t) => t.stop());
      this.micStream = null;
    }
  }

  public setVoicePreset(preset: VoicePresetId) {
    this.voicePreset = preset;
    this.applyVoicePresetParams();
  }

  public setMonitorEnabled(enabled: boolean) {
    this.monitorEnabled = enabled;
    if (this.monitorGain && this.ctx) {
      this.monitorGain.gain.setTargetAtTime(enabled ? 0.85 : 0.0, this.ctx.currentTime, 0.03);
    }
  }

  private applyVoicePresetParams() {
    if (!this.ctx || !this.filterNode || !this.delayNode || !this.feedbackGain) return;
    const now = this.ctx.currentTime;
    if (this.voicePreset === 'cute') {
      this.filterNode.type = 'highpass';
      this.filterNode.frequency.setTargetAtTime(220, now, 0.03);
      this.delayNode.delayTime.setTargetAtTime(0.08, now, 0.03);
      this.feedbackGain.gain.setTargetAtTime(0.08, now, 0.03);
    } else if (this.voicePreset === 'horror') {
      this.filterNode.type = 'lowpass';
      this.filterNode.frequency.setTargetAtTime(1100, now, 0.03);
      this.delayNode.delayTime.setTargetAtTime(0.24, now, 0.03);
      this.feedbackGain.gain.setTargetAtTime(0.42, now, 0.03);
    } else if (this.voicePreset === 'normal') {
      this.filterNode.type = 'peaking';
      this.filterNode.frequency.setTargetAtTime(1800, now, 0.03);
      this.delayNode.delayTime.setTargetAtTime(0.05, now, 0.03);
      this.feedbackGain.gain.setTargetAtTime(0.0, now, 0.03);
    } else {
      this.filterNode.type = 'allpass';
      this.delayNode.delayTime.setTargetAtTime(0.05, now, 0.03);
      this.feedbackGain.gain.setTargetAtTime(0.0, now, 0.03);
    }
  }

  public getVolumeLevel(sensitivity = 1.6): number {
    if (!this.analyser || !this.analyserData) return 0;
    this.analyser.getByteTimeDomainData(this.analyserData);
    let sumSq = 0;
    for (let i = 0; i < this.analyserData.length; i++) {
      const normalized = (this.analyserData[i] - 128) / 128;
      sumSq += normalized * normalized;
    }
    const rms = Math.sqrt(sumSq / this.analyserData.length);
    return Math.min(1, Math.max(0, (rms - 0.012) * 5.2 * sensitivity));
  }

  public getRecordingAudioStream(): MediaStream | null {
    this.ensureContext();
    return this.recordingDest ? this.recordingDest.stream : null;
  }
}

export const audioEngine = new PuppetAudioEngine();
