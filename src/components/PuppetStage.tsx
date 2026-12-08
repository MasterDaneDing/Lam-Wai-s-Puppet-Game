import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Camera,
  Download,
  Feather,
  Image as ImageIcon,
  Mic,
  MicOff,
  RotateCcw,
  Sparkles,
  Square,
  Upload,
  Video,
  Volume2,
  VolumeX,
  Waves,
} from 'lucide-react';
import {
  PuppetConfig,
  StageBackdropId,
  THEME_CONFIGS,
  VoicePresetId,
} from '../types/puppet';
import { audioEngine } from '../utils/audioEngine';
import {
  drawPuppet,
  drawStageBackdrop,
  PuppetAnimState,
} from '../utils/puppetRenderer';

interface PuppetStageProps {
  config: PuppetConfig;
  onBackToBuilder: () => void;
  musicEnabled: boolean;
  onToggleMusic: () => void;
}

const BACKDROP_OPTIONS: { id: StageBackdropId; label: string }[] = [
  { id: 'curtains', label: 'Theater Curtains' },
  { id: 'pastel-toybox', label: 'Pastel Toybox' },
  { id: 'haunted-attic', label: 'Haunted Attic' },
  { id: 'felt-studio', label: 'Felt Studio' },
];

export const PuppetStage: React.FC<PuppetStageProps> = ({
  config,
  onBackToBuilder,
  musicEnabled,
  onToggleMusic,
}) => {
  const theme = THEME_CONFIGS[config.theme];
  const stageCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const webcamVideoRef = useRef<HTMLVideoElement | null>(null);
  const webcamStreamRef = useRef<MediaStream | null>(null);

  const [backdropId, setBackdropId] = useState<StageBackdropId>(theme.defaultBackdrop);
  const [customBackdropUrl, setCustomBackdropUrl] = useState<string | null>(null);
  const customImageRef = useRef<HTMLImageElement | null>(null);

  const [curtainsOpen, setCurtainsOpen] = useState(true);
  const curtainsOpenRef = useRef(true);
  curtainsOpenRef.current = curtainsOpen;
  const curtainProgressRef = useRef(0);

  // Microphone & Voice FX
  const [micActive, setMicActive] = useState(false);
  const micActiveRef = useRef(false);
  micActiveRef.current = micActive;
  const [micError, setMicError] = useState<string | null>(null);
  const [micLevel, setMicLevel] = useState(0);
  const [sensitivity, setSensitivity] = useState(1.8);
  const sensitivityRef = useRef(1.8);
  sensitivityRef.current = sensitivity;
  const [voicePreset, setVoicePreset] = useState<VoicePresetId>(config.theme);
  const [monitorVoice, setMonitorVoice] = useState(false);

  // Manual talk & keyboard controls
  const manualTalkRef = useRef(false);
  const [isManualTalking, setIsManualTalking] = useState(false);
  const keysPressedRef = useRef<Set<string>>(new Set());

  // Webcam photo modal
  const [webcamModalOpen, setWebcamModalOpen] = useState(false);
  const [webcamError, setWebcamError] = useState<string | null>(null);
  const [tiltValue, setTiltValue] = useState(0);

  // Recording & Snapshot state
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [lastClipUrl, setLastClipUrl] = useState<string | null>(null);
  const [shutterFlash, setShutterFlash] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const recordTimerRef = useRef<number | null>(null);

  // Puppet stage transform & physics state
  const puppetPosRef = useRef({ nx: 0.5, ny: 0.6 }); // normalized 0..1 inside stage
  const dragStateRef = useRef<{
    dragging: boolean;
    moved: boolean;
    offsetX: number;
    offsetY: number;
  }>({ dragging: false, moved: false, offsetX: 0, offsetY: 0 });
  const manualTiltRef = useRef(0);
  const targetLookRef = useRef({ x: 0, y: 0 });
  const stageScaleRef = useRef(1.25);

  const animRef = useRef<PuppetAnimState>({
    x: 450,
    y: 300,
    scale: 1.25,
    tilt: 0,
    mouthOpen: 0,
    lookX: 0,
    lookY: 0,
    blink: 0,
    squish: 0,
    tentacleWiggle: 0,
    wingFlap: 0,
    time: 0,
  });

  const configRef = useRef(config);
  configRef.current = config;
  const backdropIdRef = useRef(backdropId);
  backdropIdRef.current = backdropId;

  useEffect(() => {
    audioEngine.setVoicePreset(voicePreset);
  }, [voicePreset]);

  useEffect(() => {
    audioEngine.setMonitorEnabled(monitorVoice);
  }, [monitorVoice]);

  // Cleanup mic, webcam, and recording on unmount
  useEffect(() => {
    return () => {
      audioEngine.stopMicrophone();
      if (webcamStreamRef.current) {
        webcamStreamRef.current.getTracks().forEach((t) => t.stop());
      }
      if (recordTimerRef.current !== null) {
        window.clearInterval(recordTimerRef.current);
      }
    };
  }, []);

  // Load custom backdrop URL into HTMLImageElement
  useEffect(() => {
    if (!customBackdropUrl) {
      customImageRef.current = null;
      return;
    }
    const img = new Image();
    img.onload = () => {
      customImageRef.current = img;
    };
    img.src = customBackdropUrl;
  }, [customBackdropUrl]);

  const triggerWiggle = useCallback(() => {
    animRef.current.tentacleWiggle = 1;
    animRef.current.squish = Math.max(animRef.current.squish, 0.45);
    audioEngine.playSfx('wiggle');
  }, []);

  const triggerFlap = useCallback(() => {
    animRef.current.wingFlap = 1;
    animRef.current.squish = Math.max(animRef.current.squish, 0.45);
    audioEngine.playSfx('flap');
  }, []);

  const triggerBounce = useCallback(() => {
    animRef.current.squish = 1;
    audioEngine.playSfx('pop');
  }, []);

  // Keyboard shortcuts for stage puppeteering
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(e.key)) {
        e.preventDefault();
      }
      keysPressedRef.current.add(e.key);
      if (e.key === ' ') {
        manualTalkRef.current = true;
        setIsManualTalking(true);
      } else if (e.key.toLowerCase() === 't') {
        triggerWiggle();
      } else if (e.key.toLowerCase() === 'w') {
        triggerFlap();
      } else if (e.key.toLowerCase() === 'b') {
        triggerBounce();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysPressedRef.current.delete(e.key);
      if (e.key === ' ') {
        manualTalkRef.current = false;
        setIsManualTalking(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [triggerWiggle, triggerFlap, triggerBounce]);

  // Main 60fps theater canvas loop
  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();
    let nextBlinkAt = 2.0;
    let meterTick = 0;

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      const anim = animRef.current;
      anim.time += dt;

      // Keyboard tilt & hop
      const keys = keysPressedRef.current;
      if (keys.has('ArrowLeft')) {
        manualTiltRef.current = Math.max(-0.55, manualTiltRef.current - dt * 1.9);
      }
      if (keys.has('ArrowRight')) {
        manualTiltRef.current = Math.min(0.55, manualTiltRef.current + dt * 1.9);
      }
      if (keys.has('ArrowUp')) {
        puppetPosRef.current.ny = Math.max(0.24, puppetPosRef.current.ny - dt * 0.45);
      }
      if (keys.has('ArrowDown')) {
        puppetPosRef.current.ny = Math.min(0.78, puppetPosRef.current.ny + dt * 0.45);
      }

      // Curtain open animation
      const targetCurtain = curtainsOpenRef.current ? 1 : 0;
      curtainProgressRef.current += (targetCurtain - curtainProgressRef.current) * Math.min(1, dt * 6);

      // Voice lip-sync volume
      let voiceVol = 0;
      if (micActiveRef.current) {
        voiceVol = audioEngine.getVolumeLevel(sensitivityRef.current);
      }
      if (manualTalkRef.current) {
        voiceVol = Math.max(voiceVol, 0.55 + Math.abs(Math.sin(anim.time * 16)) * 0.45);
      }

      meterTick += dt;
      if (meterTick > 0.06) {
        meterTick = 0;
        setMicLevel(voiceVol);
        setTiltValue(manualTiltRef.current);
      }

      anim.mouthOpen += (voiceVol - anim.mouthOpen) * Math.min(1, dt * 22);
      anim.lookX += (targetLookRef.current.x - anim.lookX) * Math.min(1, dt * 10);
      anim.lookY += (targetLookRef.current.y - anim.lookY) * Math.min(1, dt * 10);
      anim.tilt += (manualTiltRef.current - anim.tilt) * Math.min(1, dt * 12);

      anim.squish = Math.max(0, anim.squish - dt * 3.0);
      anim.tentacleWiggle = Math.max(0, anim.tentacleWiggle - dt * 0.9);
      anim.wingFlap = Math.max(0, anim.wingFlap - dt * 1.1);

      if (anim.time >= nextBlinkAt) {
        const elapsed = anim.time - nextBlinkAt;
        if (elapsed < 0.16) {
          anim.blink = Math.sin((elapsed / 0.16) * Math.PI);
        } else {
          anim.blink = 0;
          nextBlinkAt = anim.time + 2.4 + Math.random() * 3.0;
        }
      }

      const canvas = stageCanvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const rect = canvas.getBoundingClientRect();
          const w = Math.max(640, Math.round(rect.width));
          const h = Math.max(380, Math.round(rect.height));
          if (canvas.width !== w || canvas.height !== h) {
            canvas.width = w;
            canvas.height = h;
          }

          drawStageBackdrop(
            ctx,
            w,
            h,
            backdropIdRef.current,
            customImageRef.current,
            configRef.current.theme,
            curtainProgressRef.current
          );

          anim.x = puppetPosRef.current.nx * w;
          anim.y = puppetPosRef.current.ny * h + Math.sin(anim.time * 2.2) * 3;
          anim.scale = Math.min(w / 720, h / 420) * 1.28 * stageScaleRef.current;

          drawPuppet(ctx, configRef.current, anim);
        }
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handleToggleMic = async () => {
    if (micActive) {
      audioEngine.stopMicrophone();
      setMicActive(false);
      setMicLevel(0);
      return;
    }
    setMicError(null);
    try {
      await audioEngine.startMicrophone();
      setMicActive(true);
    } catch {
      setMicError(
        'Microphone access was blocked or unavailable. Use "Hold to Speak" or Spacebar instead.'
      );
    }
  };

  const handleStagePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    dragStateRef.current = {
      dragging: true,
      moved: false,
      offsetX: puppetPosRef.current.nx - nx,
      offsetY: puppetPosRef.current.ny - ny,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleStagePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;

    targetLookRef.current = {
      x: Math.max(-1, Math.min(1, nx * 2 - 1)),
      y: Math.max(-1, Math.min(1, ny * 2 - 1)),
    };

    if (dragStateRef.current.dragging) {
      const nextX = Math.max(0.14, Math.min(0.86, nx + dragStateRef.current.offsetX));
      const nextY = Math.max(0.24, Math.min(0.82, ny + dragStateRef.current.offsetY));
      if (
        Math.abs(nextX - puppetPosRef.current.nx) > 0.008 ||
        Math.abs(nextY - puppetPosRef.current.ny) > 0.008
      ) {
        dragStateRef.current.moved = true;
      }
      puppetPosRef.current = { nx: nextX, ny: nextY };
    }
  };

  const handleStagePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (dragStateRef.current.dragging && !dragStateRef.current.moved) {
      triggerBounce();
    }
    dragStateRef.current.dragging = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const handleUploadBackdrop = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCustomBackdropUrl(reader.result);
        setBackdropId('custom');
        audioEngine.playSfx('curtain');
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const openWebcamModal = async () => {
    setWebcamError(null);
    setWebcamModalOpen(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
      });
      webcamStreamRef.current = stream;
      if (webcamVideoRef.current) {
        webcamVideoRef.current.srcObject = stream;
        await webcamVideoRef.current.play();
      }
    } catch {
      setWebcamError('Camera permission denied or no webcam found.');
    }
  };

  const closeWebcamModal = () => {
    if (webcamStreamRef.current) {
      webcamStreamRef.current.getTracks().forEach((t) => t.stop());
      webcamStreamRef.current = null;
    }
    setWebcamModalOpen(false);
  };

  const captureWebcamBackdrop = () => {
    const video = webcamVideoRef.current;
    if (!video || video.videoWidth === 0) return;
    const offscreen = document.createElement('canvas');
    offscreen.width = video.videoWidth;
    offscreen.height = video.videoHeight;
    const ctx = offscreen.getContext('2d');
    if (ctx) {
      ctx.drawImage(video, 0, 0, offscreen.width, offscreen.height);
      const dataUrl = offscreen.toDataURL('image/png');
      setCustomBackdropUrl(dataUrl);
      setBackdropId('custom');
      audioEngine.playSfx('shutter');
    }
    closeWebcamModal();
  };

  const handleTakeScreenshot = () => {
    const canvas = stageCanvasRef.current;
    if (!canvas) return;
    audioEngine.playSfx('shutter');
    setShutterFlash(true);
    window.setTimeout(() => setShutterFlash(false), 180);

    const dataUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    const safeName = (config.name || 'puppet').toLowerCase().replace(/[^a-z0-9]+/g, '-');
    link.download = `${safeName}-show.png`;
    link.href = dataUrl;
    link.click();
  };

  const stopRecording = useCallback(() => {
    if (recordTimerRef.current !== null) {
      window.clearInterval(recordTimerRef.current);
      recordTimerRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  }, []);

  const handleToggleRecording = () => {
    if (isRecording) {
      stopRecording();
      return;
    }
    const canvas = stageCanvasRef.current;
    if (!canvas || typeof MediaRecorder === 'undefined') return;

    const videoStream = canvas.captureStream(30);
    const audioStream = audioEngine.getRecordingAudioStream();
    const combinedTracks = [...videoStream.getVideoTracks()];
    if (audioStream) {
      combinedTracks.push(...audioStream.getAudioTracks());
    }
    const combinedStream = new MediaStream(combinedTracks);

    const mimeCandidates = [
      'video/webm;codecs=vp9,opus',
      'video/webm;codecs=vp8,opus',
      'video/webm',
    ];
    const mimeType =
      mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) || '';

    recordedChunksRef.current = [];
    const recorder = mimeType
      ? new MediaRecorder(combinedStream, { mimeType })
      : new MediaRecorder(combinedStream);

    recorder.ondataavailable = (ev) => {
      if (ev.data.size > 0) {
        recordedChunksRef.current.push(ev.data);
      }
    };

    recorder.onstop = () => {
      const blob = new Blob(recordedChunksRef.current, {
        type: mimeType || 'video/webm',
      });
      const url = URL.createObjectURL(blob);
      setLastClipUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return url;
      });
      const link = document.createElement('a');
      const safeName = (config.name || 'puppet').toLowerCase().replace(/[^a-z0-9]+/g, '-');
      link.href = url;
      link.download = `${safeName}-clip.webm`;
      link.click();
    };

    recorder.start(250);
    mediaRecorderRef.current = recorder;
    setIsRecording(true);
    setRecordSeconds(0);

    recordTimerRef.current = window.setInterval(() => {
      setRecordSeconds((prev) => {
        if (prev >= 29) {
          stopRecording();
          return 30;
        }
        return prev + 1;
      });
    }, 1000);
  };

  const formatTimer = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };

  const cardStyle: React.CSSProperties = {
    backgroundColor: theme.panelBg,
    borderColor: theme.panelBorder,
    color: theme.inkColor,
  };

  return (
    <div
      className="min-h-screen transition-colors duration-200 px-4 py-4 md:px-6 md:py-5"
      style={{ backgroundColor: theme.pageBg, color: theme.inkColor }}
    >
      <div className="max-w-[1360px] mx-auto flex flex-col gap-4">
        {/* TOP STAGE HEADER */}
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                audioEngine.stopMicrophone();
                setMicActive(false);
                onBackToBuilder();
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border-2 text-sm font-bold cursor-pointer whitespace-nowrap shrink-0 transition-transform active:scale-95"
              style={cardStyle}
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Edit Puppet</span>
            </button>
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold leading-none">
                {config.name ? `${config.name}'s Show` : 'Puppet Show Stage'}
              </h1>
              <p className="text-xs mt-1" style={{ color: theme.mutedInk }}>
                Drag puppet to move · Arrow keys to tilt · Spacebar or Mic to talk
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap shrink-0">
            <button
              type="button"
              onClick={() => {
                setCurtainsOpen((prev) => !prev);
                audioEngine.playSfx('curtain');
              }}
              className="px-3.5 py-2 rounded-xl border-2 text-sm font-semibold cursor-pointer whitespace-nowrap"
              style={cardStyle}
            >
              {curtainsOpen ? 'Close Curtains' : 'Open Curtains'}
            </button>
            <button
              type="button"
              onClick={onToggleMusic}
              aria-pressed={musicEnabled}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border-2 text-sm font-semibold cursor-pointer whitespace-nowrap"
              style={
                musicEnabled
                  ? {
                      backgroundColor: theme.accentBg,
                      borderColor: theme.accentBg,
                      color: theme.accentText,
                    }
                  : cardStyle
              }
            >
              {musicEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              <span>{musicEnabled ? 'Music On' : 'Music Off'}</span>
            </button>
            <button
              type="button"
              onClick={handleTakeScreenshot}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border-2 text-sm font-semibold cursor-pointer whitespace-nowrap transition-transform active:scale-95"
              style={cardStyle}
            >
              <Camera className="w-4 h-4" />
              <span>Screenshot</span>
            </button>
            <button
              type="button"
              onClick={handleToggleRecording}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border-2 text-sm font-bold cursor-pointer whitespace-nowrap transition-transform active:scale-95"
              style={{
                backgroundColor: isRecording ? '#DC2626' : theme.accentBg,
                borderColor: isRecording ? '#DC2626' : theme.accentBg,
                color: '#FFFFFF',
              }}
            >
              {isRecording ? (
                <>
                  <Square className="w-4 h-4 fill-current" />
                  <span className="font-mono-tabular">
                    Stop {formatTimer(recordSeconds)}
                  </span>
                </>
              ) : (
                <>
                  <Video className="w-4 h-4" />
                  <span>Record Clip</span>
                </>
              )}
            </button>
          </div>
        </header>

        {/* MAIN STAGE + CONTROLS WORKSPACE */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-4 items-stretch">
          {/* THEATER CANVAS */}
          <div
            className="rounded-2xl border-2 overflow-hidden relative shadow-md flex flex-col"
            style={cardStyle}
          >
            <canvas
              ref={stageCanvasRef}
              onPointerDown={handleStagePointerDown}
              onPointerMove={handleStagePointerMove}
              onPointerUp={handleStagePointerUp}
              className="w-full h-[420px] sm:h-[520px] cursor-grab active:cursor-grabbing block touch-none"
              aria-label="Interactive puppet show theater stage"
            />
            {shutterFlash && (
              <div className="absolute inset-0 bg-white/75 pointer-events-none transition-opacity duration-150" />
            )}

            {/* Quick Stage Action Bar */}
            <div
              className="px-4 py-3 border-t flex flex-wrap items-center justify-between gap-3"
              style={{ borderColor: theme.panelBorder }}
            >
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onPointerDown={() => {
                    manualTalkRef.current = true;
                    setIsManualTalking(true);
                  }}
                  onPointerUp={() => {
                    manualTalkRef.current = false;
                    setIsManualTalking(false);
                  }}
                  onPointerLeave={() => {
                    manualTalkRef.current = false;
                    setIsManualTalking(false);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border-2 text-sm font-bold cursor-pointer whitespace-nowrap select-none"
                  style={
                    isManualTalking
                      ? {
                          backgroundColor: theme.accentBg,
                          borderColor: theme.accentBg,
                          color: theme.accentText,
                        }
                      : cardStyle
                  }
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Hold to Speak (Space)</span>
                </button>

                <button
                  type="button"
                  onClick={triggerWiggle}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-sm font-semibold cursor-pointer whitespace-nowrap active:scale-95"
                  style={cardStyle}
                >
                  <Waves className="w-4 h-4" />
                  <span>Wiggle Tentacles (T)</span>
                </button>

                <button
                  type="button"
                  onClick={triggerFlap}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-sm font-semibold cursor-pointer whitespace-nowrap active:scale-95"
                  style={cardStyle}
                >
                  <Feather className="w-4 h-4" />
                  <span>Flap Wings (W)</span>
                </button>
              </div>

              {lastClipUrl && (
                <a
                  href={lastClipUrl}
                  download={`${(config.name || 'puppet').toLowerCase().replace(/[^a-z0-9]+/g, '-')}-clip.webm`}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold whitespace-nowrap"
                  style={{
                    borderColor: theme.accentHex,
                    color: theme.accentHex,
                  }}
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Last Clip</span>
                </a>
              )}
            </div>
          </div>

          {/* RIGHT CONTROL DECK: MICROPHONE LIP-SYNC + TILT + STAGE BACKDROPS */}
          <aside className="flex flex-col gap-4">
            {/* Microphone Lip-Sync & Voice Shifter */}
            <section
              className="rounded-2xl border-2 p-4 shadow-sm flex flex-col gap-3"
              style={cardStyle}
            >
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold">
                  Microphone Lip-Sync
                </h2>
                <span className="text-xs font-semibold" style={{ color: theme.mutedInk }}>
                  {micActive ? 'Live' : 'Standby'}
                </span>
              </div>

              <button
                type="button"
                onClick={handleToggleMic}
                className="w-full py-2.5 px-4 rounded-xl border-2 font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer transition-transform active:scale-98"
                style={
                  micActive
                    ? {
                        backgroundColor: '#DC2626',
                        borderColor: '#DC2626',
                        color: '#FFFFFF',
                      }
                    : {
                        backgroundColor: theme.accentBg,
                        borderColor: theme.accentBg,
                        color: theme.accentText,
                      }
                }
              >
                {micActive ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                <span>{micActive ? 'Disable Microphone' : 'Enable Microphone'}</span>
              </button>

              {micError && (
                <p className="text-xs font-medium text-red-500">{micError}</p>
              )}

              {/* Volume Meter */}
              <div>
                <div className="flex justify-between text-xs mb-1" style={{ color: theme.mutedInk }}>
                  <span>Mouth Volume</span>
                  <span className="font-mono-tabular">{Math.round(micLevel * 100)}%</span>
                </div>
                <div
                  className="h-2.5 rounded-full overflow-hidden border"
                  style={{ borderColor: theme.panelBorder }}
                >
                  <div
                    className="h-full transition-all duration-75"
                    style={{
                      width: `${Math.min(100, Math.round(micLevel * 100))}%`,
                      backgroundColor: theme.accentHex,
                    }}
                  />
                </div>
              </div>

              {/* Sensitivity Slider */}
              <div>
                <div className="flex justify-between text-xs mb-1" style={{ color: theme.mutedInk }}>
                  <label htmlFor="mic-sens">Mic Sensitivity</label>
                  <span className="font-mono-tabular">{sensitivity.toFixed(1)}x</span>
                </div>
                <input
                  id="mic-sens"
                  type="range"
                  min="0.6"
                  max="3.2"
                  step="0.1"
                  value={sensitivity}
                  onChange={(e) => setSensitivity(parseFloat(e.target.value))}
                  className="w-full cursor-pointer"
                />
              </div>

              {/* Pitch-Shifter Preset */}
              <div>
                <div className="text-xs font-semibold mb-1.5" style={{ color: theme.mutedInk }}>
                  Voice Pitch-Shifter Effect
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {(
                    [
                      { id: 'none', label: 'Natural' },
                      { id: 'cute', label: 'Cute High' },
                      { id: 'horror', label: 'Horror Echo' },
                      { id: 'normal', label: 'Stage Crisp' },
                    ] as { id: VoicePresetId; label: string }[]
                  ).map((vp) => {
                    const active = voicePreset === vp.id;
                    return (
                      <button
                        key={vp.id}
                        type="button"
                        onClick={() => setVoicePreset(vp.id)}
                        className="py-1.5 px-2.5 rounded-lg border text-xs font-semibold cursor-pointer whitespace-nowrap"
                        style={{
                          borderColor: active ? theme.accentHex : theme.panelBorder,
                          backgroundColor: active ? theme.accentBg : 'transparent',
                          color: active ? theme.accentText : theme.inkColor,
                        }}
                      >
                        {vp.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <label className="flex items-center justify-between gap-2 text-xs cursor-pointer pt-1">
                <span style={{ color: theme.mutedInk }}>
                  Monitor Voice FX (use headphones)
                </span>
                <input
                  type="checkbox"
                  checked={monitorVoice}
                  onChange={(e) => setMonitorVoice(e.target.checked)}
                  className="w-4 h-4 cursor-pointer"
                />
              </label>
            </section>

            {/* Puppet Pose & Tilt */}
            <section
              className="rounded-2xl border-2 p-4 shadow-sm flex flex-col gap-3"
              style={cardStyle}
            >
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold">Puppet Pose</h2>
                <button
                  type="button"
                  onClick={() => {
                    puppetPosRef.current = { nx: 0.5, ny: 0.6 };
                    manualTiltRef.current = 0;
                    setTiltValue(0);
                    stageScaleRef.current = 1.25;
                    audioEngine.playSfx('click');
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold cursor-pointer hover:underline"
                  style={{ color: theme.accentHex }}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1" style={{ color: theme.mutedInk }}>
                  <label htmlFor="tilt-slider">Tilt (Arrow Keys)</label>
                  <span className="font-mono-tabular">
                    {Math.round((tiltValue * 180) / Math.PI)}°
                  </span>
                </div>
                <input
                  id="tilt-slider"
                  type="range"
                  min="-0.55"
                  max="0.55"
                  step="0.02"
                  value={tiltValue}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    manualTiltRef.current = val;
                    setTiltValue(val);
                  }}
                  className="w-full cursor-pointer"
                />
              </div>
            </section>

            {/* Custom Stage Backdrops */}
            <section
              className="rounded-2xl border-2 p-4 shadow-sm flex flex-col gap-3 flex-1"
              style={cardStyle}
            >
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold">Stage Backdrop</h2>
                <ImageIcon className="w-4 h-4" style={{ color: theme.mutedInk }} />
              </div>

              <div className="grid grid-cols-2 gap-2">
                {BACKDROP_OPTIONS.map((bg) => {
                  const active = backdropId === bg.id;
                  return (
                    <button
                      key={bg.id}
                      type="button"
                      onClick={() => {
                        setBackdropId(bg.id);
                        audioEngine.playSfx('curtain');
                      }}
                      className="py-2 px-2.5 rounded-xl border text-xs font-semibold cursor-pointer whitespace-nowrap truncate"
                      style={{
                        borderColor: active ? theme.accentHex : theme.panelBorder,
                        backgroundColor: active ? theme.accentBg : 'transparent',
                        color: active ? theme.accentText : theme.inkColor,
                      }}
                    >
                      {bg.label}
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleUploadBackdrop}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border-2 text-xs font-bold cursor-pointer whitespace-nowrap"
                  style={
                    backdropId === 'custom'
                      ? {
                          borderColor: theme.accentHex,
                          color: theme.accentHex,
                        }
                      : cardStyle
                  }
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload Photo</span>
                </button>

                <button
                  type="button"
                  onClick={openWebcamModal}
                  className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border-2 text-xs font-bold cursor-pointer whitespace-nowrap"
                  style={cardStyle}
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>Snap Photo</span>
                </button>
              </div>
            </section>
          </aside>
        </div>
      </div>

      {/* WEBCAM BACKDROP CAPTURE MODAL */}
      {webcamModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Snap stage backdrop photo"
        >
          <div
            className="w-full max-w-lg rounded-2xl border-2 p-5 shadow-xl flex flex-col gap-4"
            style={cardStyle}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-bold">
                Snap Theater Backdrop
              </h3>
              <button
                type="button"
                onClick={closeWebcamModal}
                className="px-3 py-1 rounded-lg border text-xs font-semibold cursor-pointer"
                style={cardStyle}
              >
                Close
              </button>
            </div>

            {webcamError ? (
              <div className="p-6 rounded-xl border text-center text-sm text-red-500">
                {webcamError}
              </div>
            ) : (
              <div className="rounded-xl overflow-hidden bg-black aspect-video">
                <video
                  ref={webcamVideoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={closeWebcamModal}
                className="px-4 py-2 rounded-xl border text-sm font-semibold cursor-pointer"
                style={cardStyle}
              >
                Cancel
              </button>
              {!webcamError && (
                <button
                  type="button"
                  onClick={captureWebcamBackdrop}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold cursor-pointer"
                  style={{
                    backgroundColor: theme.accentBg,
                    color: theme.accentText,
                  }}
                >
                  <Camera className="w-4 h-4" />
                  <span>Use This Photo</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
