import React, { useEffect, useRef, useState } from 'react';
import { Dices, Volume2, VolumeX } from 'lucide-react';
import {
  ACCESSORIES,
  AccessoryId,
  EYE_STYLES,
  HEAD_SHAPES,
  MOUTH_STYLES,
  PATTERNS,
  PuppetConfig,
  THEME_CONFIGS,
  ThemeId,
} from '../types/puppet';
import { audioEngine } from '../utils/audioEngine';
import { drawPuppet, PuppetAnimState } from '../utils/puppetRenderer';
import {
  AccessoryIcon,
  EyeIcon,
  FourJawedIcon,
  HeadShapeIcon,
  MascotEmblem,
  MouthIcon,
  MovingEyesIcon,
  PatternIcon,
} from './SketchIcons';

interface PuppetBuilderProps {
  config: PuppetConfig;
  onChange: (next: PuppetConfig) => void;
  onFinish: () => void;
  musicEnabled: boolean;
  onToggleMusic: () => void;
}

export const PuppetBuilder: React.FC<PuppetBuilderProps> = ({
  config,
  onChange,
  onFinish,
  musicEnabled,
  onToggleMusic,
}) => {
  const theme = THEME_CONFIGS[config.theme];
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [colorTarget, setColorTarget] = useState<'base' | 'accent'>('base');

  // Mutable animation state for 60fps canvas loop
  const animRef = useRef<PuppetAnimState>({
    x: 0,
    y: 0,
    scale: 1.08,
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
  const targetLookRef = useRef({ x: 0, y: 0, tilt: 0 });
  const talkBurstRef = useRef(0);
  const configRef = useRef(config);
  configRef.current = config;

  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();
    let nextBlinkAt = 2.4;

    const renderLoop = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      const canvas = previewCanvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const anim = animRef.current;
          anim.time += dt;

          // Smooth pointer tracking
          anim.lookX += (targetLookRef.current.x - anim.lookX) * Math.min(1, dt * 10);
          anim.lookY += (targetLookRef.current.y - anim.lookY) * Math.min(1, dt * 10);
          anim.tilt += (targetLookRef.current.tilt - anim.tilt) * Math.min(1, dt * 8);

          // Decay interactive impulses
          anim.squish = Math.max(0, anim.squish - dt * 3.2);
          anim.tentacleWiggle = Math.max(0, anim.tentacleWiggle - dt * 1.4);
          anim.wingFlap = Math.max(0, anim.wingFlap - dt * 1.5);
          talkBurstRef.current = Math.max(0, talkBurstRef.current - dt * 2.2);

          // Mouth opens on click/preview interaction + gentle idle breath
          const targetMouth =
            talkBurstRef.current > 0
              ? Math.abs(Math.sin(anim.time * 18)) * talkBurstRef.current
              : 0;
          anim.mouthOpen += (targetMouth - anim.mouthOpen) * Math.min(1, dt * 18);

          // Natural periodic blink
          if (anim.time >= nextBlinkAt) {
            const elapsed = anim.time - nextBlinkAt;
            if (elapsed < 0.16) {
              anim.blink = Math.sin((elapsed / 0.16) * Math.PI);
            } else {
              anim.blink = 0;
              nextBlinkAt = anim.time + 2.6 + Math.random() * 2.8;
            }
          }

          const dpr = window.devicePixelRatio || 1;
          const rect = canvas.getBoundingClientRect();
          const w = Math.max(320, Math.round(rect.width));
          const h = Math.max(180, Math.round(rect.height));
          if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
            canvas.width = w * dpr;
            canvas.height = h * dpr;
          }

          ctx.save();
          ctx.scale(dpr, dpr);

          const activeTheme = THEME_CONFIGS[configRef.current.theme];

          // Sketch-matched split horizon background
          ctx.fillStyle = activeTheme.stageSky;
          ctx.fillRect(0, 0, w, h * 0.56);

          ctx.fillStyle = activeTheme.stageFloor;
          ctx.fillRect(0, h * 0.56, w, h * 0.44);

          // Sketch horizon divider line
          ctx.strokeStyle = activeTheme.inkColor;
          ctx.globalAlpha = 0.4;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(0, h * 0.56);
          ctx.lineTo(w, h * 0.56);
          ctx.stroke();
          ctx.globalAlpha = 1;

          // Subtle floating motion
          anim.x = w * 0.5;
          anim.y = h * 0.53 + Math.sin(anim.time * 2.1) * 3.5;
          anim.scale = Math.min(w / 340, h / 210) * 0.98;

          drawPuppet(ctx, configRef.current, anim);
          ctx.restore();
        }
      }

      rafId = requestAnimationFrame(renderLoop);
    };

    rafId = requestAnimationFrame(renderLoop);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handlePreviewPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    targetLookRef.current = {
      x: Math.max(-1, Math.min(1, nx)),
      y: Math.max(-1, Math.min(1, ny)),
      tilt: nx * 0.14,
    };
  };

  const handlePreviewPointerLeave = () => {
    targetLookRef.current = { x: 0, y: 0, tilt: 0 };
  };

  const handlePreviewClick = () => {
    animRef.current.squish = 1;
    animRef.current.tentacleWiggle = 1;
    animRef.current.wingFlap = 1;
    talkBurstRef.current = 0.95;
    audioEngine.playSfx('pop');
  };

  const handleThemeSelect = (themeId: ThemeId) => {
    const nextTheme = THEME_CONFIGS[themeId];
    const firstSwatch = nextTheme.swatches[0];
    onChange({
      ...config,
      theme: themeId,
      baseColor: firstSwatch.base,
      accentColor: firstSwatch.accent,
    });
    audioEngine.setTheme(themeId);
    audioEngine.playSfx('click');
  };

  const toggleAccessory = (acc: AccessoryId) => {
    const exists = config.accessories.includes(acc);
    const next = exists
      ? config.accessories.filter((a) => a !== acc)
      : [...config.accessories, acc];
    onChange({ ...config, accessories: next });
    if (!exists && acc === 'tentacles') {
      animRef.current.tentacleWiggle = 1;
      audioEngine.playSfx('wiggle');
    } else if (!exists && acc === 'wings') {
      animRef.current.wingFlap = 1;
      audioEngine.playSfx('flap');
    } else {
      audioEngine.playSfx('stitch');
    }
  };

  const handleRandomize = () => {
    const head = HEAD_SHAPES[Math.floor(Math.random() * HEAD_SHAPES.length)].id;
    const pattern = PATTERNS[Math.floor(Math.random() * PATTERNS.length)].id;
    const eye = EYE_STYLES[Math.floor(Math.random() * EYE_STYLES.length)].id;
    const mouth = MOUTH_STYLES[Math.floor(Math.random() * MOUTH_STYLES.length)].id;
    const swatch = theme.swatches[Math.floor(Math.random() * theme.swatches.length)];
    const randomAcc = ACCESSORIES.filter(() => Math.random() > 0.55).map((a) => a.id);

    onChange({
      ...config,
      headShape: head,
      pattern,
      eyeStyle: eye,
      mouthStyle: mouth,
      baseColor: swatch.base,
      accentColor: swatch.accent,
      fourJawed: Math.random() > 0.7,
      movingEyes: Math.random() > 0.3,
      accessories: randomAcc,
    });
    animRef.current.squish = 0.85;
    audioEngine.playSfx('pop');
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
        {/* TOP HEADER & SKETCH ATTRIBUTION */}
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <MascotEmblem color={theme.accentHex} />
            <div>
              <h1 className="font-display text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight leading-none">
                MAKE YOUR PUPPET
              </h1>
              <p
                className="text-xs sm:text-sm mt-1"
                style={{ color: theme.mutedInk }}
              >
                Original concept sketch by Lam Wai · Click preview to test puppet
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <label className="sr-only" htmlFor="puppet-name-input">
              Puppet Name
            </label>
            <input
              id="puppet-name-input"
              type="text"
              value={config.name}
              maxLength={24}
              onChange={(e) => onChange({ ...config, name: e.target.value })}
              placeholder="Puppet name..."
              className="px-3 py-2 rounded-xl border text-sm font-medium w-36 sm:w-44 focus-visible:outline-2 focus-visible:outline-offset-2"
              style={{
                backgroundColor: theme.panelBg,
                borderColor: theme.panelBorder,
                color: theme.inkColor,
              }}
            />
            <button
              type="button"
              onClick={handleRandomize}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-transform active:scale-95 hover:opacity-90"
              style={cardStyle}
            >
              <Dices className="w-4 h-4" />
              <span>Randomize</span>
            </button>
            <button
              type="button"
              onClick={onToggleMusic}
              aria-pressed={musicEnabled}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-transform active:scale-95 hover:opacity-90"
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
          </div>
        </header>

        {/* TOP ROW: LIVE PREVIEW BOX + PATTERNS (MATCHING SKETCH TOP) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          {/* Top Preview Box */}
          <div
            className="lg:col-span-8 rounded-2xl border-2 overflow-hidden flex flex-col relative shadow-sm"
            style={cardStyle}
          >
            <canvas
              ref={previewCanvasRef}
              onPointerMove={handlePreviewPointerMove}
              onPointerLeave={handlePreviewPointerLeave}
              onClick={handlePreviewClick}
              className="w-full h-56 sm:h-64 cursor-pointer block"
              aria-label="Live interactive puppet preview"
            />
            <div
              className="px-4 py-2 border-t flex items-center justify-between text-xs"
              style={{ borderColor: theme.panelBorder, color: theme.mutedInk }}
            >
              <span>Move mouse to look &amp; tilt · Click puppet to bounce &amp; speak</span>
              <span className="font-semibold" style={{ color: theme.inkColor }}>
                {theme.label} Theme
              </span>
            </div>
          </div>

          {/* Patterns Panel (Top Right in Sketch) */}
          <section
            className="lg:col-span-4 rounded-2xl border-2 p-4 flex flex-col justify-between shadow-sm"
            style={cardStyle}
          >
            <div className="flex items-baseline justify-between mb-2">
              <h2 className="font-display text-xl font-bold">Patterns</h2>
              <span className="text-xs" style={{ color: theme.mutedInk }}>
                {PATTERNS.find((p) => p.id === config.pattern)?.label}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2.5 flex-1">
              {PATTERNS.map((pat) => {
                const active = config.pattern === pat.id;
                return (
                  <button
                    key={pat.id}
                    type="button"
                    onClick={() => {
                      onChange({ ...config, pattern: pat.id });
                      audioEngine.playSfx('stitch');
                    }}
                    className="flex flex-col items-center justify-center gap-1 p-2.5 rounded-xl border-2 cursor-pointer transition-all active:scale-95"
                    style={{
                      borderColor: active ? theme.accentHex : theme.panelBorder,
                      backgroundColor: active
                        ? config.theme === 'horror'
                          ? 'rgba(220,38,38,0.16)'
                          : 'rgba(0,0,0,0.04)'
                        : 'transparent',
                    }}
                  >
                    <PatternIcon pattern={pat.id} />
                    <span className="text-xs font-semibold whitespace-nowrap">
                      {pat.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        {/* MAIN BUILDER WORKSPACE (LEFT TOOLS + CENTER HEAD SHAPE & ACCESSORIES + RIGHT COLOR PALETTE) */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1fr_84px] gap-4 items-stretch">
          {/* LEFT WORKSPACE COLUMN: Theme -> Special + FINISHED -> Eyes / Special Eyes / Mouth */}
          <div className="flex flex-col gap-4">
            {/* Theme Selector */}
            <section
              className="rounded-2xl border-2 p-4 shadow-sm"
              style={cardStyle}
            >
              <div className="flex items-baseline justify-between mb-3">
                <h2 className="font-display text-xl font-bold">Theme</h2>
                <span className="text-xs" style={{ color: theme.mutedInk }}>
                  {theme.tagline}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                {(['cute', 'horror', 'normal'] as ThemeId[]).map((tid) => {
                  const tDef = THEME_CONFIGS[tid];
                  const active = config.theme === tid;
                  return (
                    <button
                      key={tid}
                      type="button"
                      onClick={() => handleThemeSelect(tid)}
                      className="py-2.5 px-3 rounded-xl border-2 font-display text-base font-bold cursor-pointer transition-all active:scale-95 whitespace-nowrap"
                      style={{
                        borderColor: active ? tDef.accentHex : theme.panelBorder,
                        backgroundColor: active ? tDef.accentBg : 'transparent',
                        color: active ? tDef.accentText : theme.inkColor,
                      }}
                    >
                      {tDef.label}
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Special (Four-Jawed) + Circular FINISHED Button */}
            <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-4 items-center">
              <section
                className="rounded-2xl border-2 p-4 shadow-sm"
                style={cardStyle}
              >
                <div className="flex items-center justify-between mb-2">
                  <h2 className="font-display text-lg font-bold">Special</h2>
                  <span className="text-xs" style={{ color: theme.mutedInk }}>
                    {config.fourJawed ? 'Active' : 'Off'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onChange({ ...config, fourJawed: !config.fourJawed });
                    talkBurstRef.current = 0.9;
                    audioEngine.playSfx('pop');
                  }}
                  aria-pressed={config.fourJawed}
                  className="w-full flex items-center justify-between gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all active:scale-98"
                  style={{
                    borderColor: config.fourJawed ? theme.accentHex : theme.panelBorder,
                    backgroundColor: config.fourJawed
                      ? config.theme === 'horror'
                        ? 'rgba(220,38,38,0.16)'
                        : 'rgba(0,0,0,0.04)'
                      : 'transparent',
                  }}
                >
                  <div className="text-left">
                    <div className="font-bold text-sm">Four-Jawed</div>
                    <div className="text-xs" style={{ color: theme.mutedInk }}>
                      Splits into 4 opening mandibles
                    </div>
                  </div>
                  <FourJawedIcon />
                </button>
              </section>

              {/* Circular FINISHED button matching the sketch */}
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playSfx('finish');
                    onFinish();
                  }}
                  className="w-32 h-32 rounded-full border-4 font-display font-extrabold text-lg tracking-wide flex flex-col items-center justify-center shadow-md cursor-pointer transition-transform hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-4"
                  style={{
                    backgroundColor: theme.accentBg,
                    borderColor: theme.inkColor,
                    color: theme.accentText,
                  }}
                >
                  <span className="leading-tight">FIN-</span>
                  <span className="leading-tight">ISHED</span>
                </button>
              </div>
            </div>

            {/* Bottom Left Split: Eyes | Special Eyes & Mouth */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1">
              {/* Eyes Grid */}
              <section
                className="rounded-2xl border-2 p-4 shadow-sm flex flex-col"
                style={cardStyle}
              >
                <div className="flex items-baseline justify-between mb-3">
                  <h2 className="font-display text-xl font-bold">Eyes</h2>
                  <span className="text-xs" style={{ color: theme.mutedInk }}>
                    {EYE_STYLES.find((e) => e.id === config.eyeStyle)?.label}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 flex-1">
                  {EYE_STYLES.map((eye) => {
                    const active = config.eyeStyle === eye.id;
                    return (
                      <button
                        key={eye.id}
                        type="button"
                        onClick={() => {
                          onChange({ ...config, eyeStyle: eye.id });
                          audioEngine.playSfx('click');
                        }}
                        className="flex flex-col items-center justify-center p-2 rounded-xl border-2 cursor-pointer transition-all active:scale-95"
                        style={{
                          borderColor: active ? theme.accentHex : theme.panelBorder,
                          backgroundColor: active
                            ? config.theme === 'horror'
                              ? 'rgba(220,38,38,0.16)'
                              : 'rgba(0,0,0,0.04)'
                            : 'transparent',
                        }}
                      >
                        <EyeIcon styleId={eye.id} />
                        <span className="text-xs font-semibold mt-0.5 whitespace-nowrap">
                          {eye.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Special Eyes + Mouth */}
              <div className="flex flex-col gap-4">
                <section
                  className="rounded-2xl border-2 p-4 shadow-sm"
                  style={cardStyle}
                >
                  <h2 className="font-display text-lg font-bold mb-2">
                    Special Eyes!
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      onChange({ ...config, movingEyes: !config.movingEyes });
                      audioEngine.playSfx('click');
                    }}
                    aria-pressed={config.movingEyes}
                    className="w-full flex items-center justify-between gap-2 p-2.5 rounded-xl border-2 cursor-pointer transition-all active:scale-95"
                    style={{
                      borderColor: config.movingEyes ? theme.accentHex : theme.panelBorder,
                      backgroundColor: config.movingEyes
                        ? config.theme === 'horror'
                          ? 'rgba(220,38,38,0.16)'
                          : 'rgba(0,0,0,0.04)'
                        : 'transparent',
                    }}
                  >
                    <MovingEyesIcon />
                    <div className="text-right">
                      <div className="text-sm font-bold whitespace-nowrap">
                        Moving Eyes
                      </div>
                      <div className="text-xs" style={{ color: theme.mutedInk }}>
                        {config.movingEyes ? 'Follows cursor' : 'Fixed pupils'}
                      </div>
                    </div>
                  </button>
                </section>

                <section
                  className="rounded-2xl border-2 p-4 shadow-sm flex-1 flex flex-col"
                  style={cardStyle}
                >
                  <div className="flex items-baseline justify-between mb-2">
                    <h2 className="font-display text-lg font-bold">Mouth</h2>
                    <span className="text-xs" style={{ color: theme.mutedInk }}>
                      {MOUTH_STYLES.find((m) => m.id === config.mouthStyle)?.label}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 gap-2 flex-1">
                    {MOUTH_STYLES.map((m) => {
                      const active = config.mouthStyle === m.id;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => {
                            onChange({ ...config, mouthStyle: m.id, fourJawed: false });
                            talkBurstRef.current = 0.85;
                            audioEngine.playSfx('pop');
                          }}
                          className="flex items-center justify-between px-3 py-1.5 rounded-xl border-2 cursor-pointer transition-all active:scale-95"
                          style={{
                            borderColor:
                              active && !config.fourJawed
                                ? theme.accentHex
                                : theme.panelBorder,
                            backgroundColor:
                              active && !config.fourJawed
                                ? config.theme === 'horror'
                                  ? 'rgba(220,38,38,0.16)'
                                  : 'rgba(0,0,0,0.04)'
                                : 'transparent',
                          }}
                        >
                          <MouthIcon styleId={m.id} />
                          <span className="text-xs font-bold whitespace-nowrap">
                            {m.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </section>
              </div>
            </div>
          </div>

          {/* CENTER-RIGHT COLUMN: Head Shape (3 stacked silhouettes) + Accessories */}
          <div className="flex flex-col gap-4">
            {/* Head Shape */}
            <section
              className="rounded-2xl border-2 p-4 shadow-sm"
              style={cardStyle}
            >
              <div className="flex items-baseline justify-between mb-2">
                <h2 className="font-display text-xl font-bold">Head Shape</h2>
                <span className="text-xs" style={{ color: theme.mutedInk }}>
                  {HEAD_SHAPES.find((h) => h.id === config.headShape)?.label}
                </span>
              </div>
              <div className="flex flex-col gap-2.5">
                {HEAD_SHAPES.map((shape) => {
                  const active = config.headShape === shape.id;
                  return (
                    <button
                      key={shape.id}
                      type="button"
                      onClick={() => {
                        onChange({ ...config, headShape: shape.id });
                        animRef.current.squish = 0.65;
                        audioEngine.playSfx('click');
                      }}
                      className="flex items-center justify-between gap-3 px-4 py-2 rounded-2xl border-2 cursor-pointer transition-all active:scale-98"
                      style={{
                        borderColor: active ? theme.accentHex : theme.panelBorder,
                        backgroundColor: active
                          ? config.theme === 'horror'
                            ? 'rgba(220,38,38,0.16)'
                            : 'rgba(0,0,0,0.04)'
                          : 'transparent',
                      }}
                    >
                      <div className="w-36 shrink-0">
                        <HeadShapeIcon shape={shape.id} active={active} />
                      </div>
                      <span className="text-sm font-bold whitespace-nowrap">
                        {shape.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Accessories */}
            <section
              className="rounded-2xl border-2 p-4 shadow-sm flex-1 flex flex-col"
              style={cardStyle}
            >
              <div className="flex items-baseline justify-between mb-3">
                <h2 className="font-display text-xl font-bold">Accessories</h2>
                <span className="text-xs" style={{ color: theme.mutedInk }}>
                  {config.accessories.length} equipped
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 flex-1">
                {ACCESSORIES.map((acc) => {
                  const active = config.accessories.includes(acc.id);
                  return (
                    <button
                      key={acc.id}
                      type="button"
                      onClick={() => toggleAccessory(acc.id)}
                      aria-pressed={active}
                      className="flex flex-col items-center justify-center p-2.5 rounded-xl border-2 cursor-pointer transition-all active:scale-95"
                      style={{
                        borderColor: active ? theme.accentHex : theme.panelBorder,
                        backgroundColor: active
                          ? config.theme === 'horror'
                            ? 'rgba(220,38,38,0.16)'
                            : 'rgba(0,0,0,0.04)'
                          : 'transparent',
                      }}
                    >
                      <AccessoryIcon id={acc.id} />
                      <span className="text-xs font-bold mt-1 whitespace-nowrap">
                        {acc.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>

          {/* FAR-RIGHT EDGE: Color Palette Column */}
          <aside
            className="rounded-2xl border-2 p-3 flex lg:flex-col items-center justify-between gap-3 shadow-sm"
            style={cardStyle}
          >
            <div className="flex lg:flex-col items-center gap-1.5">
              <button
                type="button"
                onClick={() => setColorTarget('base')}
                className="px-2 py-1 rounded-lg text-xs font-bold border cursor-pointer whitespace-nowrap"
                style={{
                  borderColor: colorTarget === 'base' ? theme.accentHex : 'transparent',
                  backgroundColor:
                    colorTarget === 'base' ? theme.accentBg : 'transparent',
                  color: colorTarget === 'base' ? theme.accentText : theme.mutedInk,
                }}
              >
                Body
              </button>
              <button
                type="button"
                onClick={() => setColorTarget('accent')}
                className="px-2 py-1 rounded-lg text-xs font-bold border cursor-pointer whitespace-nowrap"
                style={{
                  borderColor: colorTarget === 'accent' ? theme.accentHex : 'transparent',
                  backgroundColor:
                    colorTarget === 'accent' ? theme.accentBg : 'transparent',
                  color: colorTarget === 'accent' ? theme.accentText : theme.mutedInk,
                }}
              >
                Trim
              </button>
            </div>

            <div className="flex lg:flex-col items-center gap-3 flex-wrap justify-center">
              {theme.swatches.map((swatch) => {
                const hex = colorTarget === 'base' ? swatch.base : swatch.accent;
                const isSelected =
                  (colorTarget === 'base' ? config.baseColor : config.accentColor) === hex;
                return (
                  <button
                    key={swatch.id}
                    type="button"
                    title={`${swatch.label} (${colorTarget})`}
                    aria-label={`Select ${swatch.label} ${colorTarget} color`}
                    onClick={() => {
                      if (colorTarget === 'base') {
                        onChange({ ...config, baseColor: swatch.base });
                      } else {
                        onChange({ ...config, accentColor: swatch.accent });
                      }
                      audioEngine.playSfx('click');
                    }}
                    className="w-11 h-11 rounded-full border-3 cursor-pointer transition-transform hover:scale-110 active:scale-95 shrink-0"
                    style={{
                      backgroundColor: hex,
                      borderColor: isSelected ? theme.inkColor : theme.panelBorder,
                      boxShadow: isSelected
                        ? `0 0 0 2px ${theme.panelBg}, 0 0 0 4px ${theme.accentHex}`
                        : 'none',
                    }}
                  />
                );
              })}
            </div>

            <div className="font-display text-sm font-bold whitespace-nowrap">
              Color
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};
