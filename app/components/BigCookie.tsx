import React, { useState, useEffect, useRef } from 'react';
import { ActiveBuff } from './types';
import { sound } from './sound';

interface BigCookieProps {
  cookies: number;
  cps: number;
  clickPower: number;
  onCookieClick: () => void;
  activeBuffs: ActiveBuff[];
  bakeryName: string;
  setBakeryName: (name: string) => void;
}

interface FloatingText {
  id: number;
  x: number;
  y: number;
  text: string;
  colorClass?: string;
}

interface Particle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  rotation: number;
  rotationSpeed: number;
  scale: number;
  opacity: number;
  color: string;
}

export default function BigCookie({
  cookies,
  cps,
  clickPower,
  onCookieClick,
  activeBuffs,
  bakeryName,
  setBakeryName,
}: BigCookieProps) {
  const [isEditingName, setIsEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(bakeryName);
  const [floatingTexts, setFloatingTexts] = useState<FloatingText[]>([]);
  const [particles, setParticles] = useState<Particle[]>([]);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(30); // 0-100
  const [isPressed, setIsPressed] = useState(false);
  
  const particleIdCounter = useRef(0);
  const animationFrameId = useRef<number | null>(null);

  // Initialize sound mute status
  useEffect(() => {
    setIsMuted(sound.getMuted());
    setVolume(Math.round(sound.getVolume() * 100));
  }, []);

  // Particle physics update loop
  useEffect(() => {
    const updateParticles = () => {
      setParticles((prevParticles) => {
        if (prevParticles.length === 0) return prevParticles;
        return prevParticles
          .map((p) => ({
            ...p,
            x: p.x + p.vx,
            y: p.y + p.vy,
            vy: p.vy + 0.25, // gravity
            rotation: p.rotation + p.rotationSpeed,
            opacity: p.opacity - 0.02,
          }))
          .filter((p) => p.opacity > 0);
      });
      animationFrameId.current = requestAnimationFrame(updateParticles);
    };

    animationFrameId.current = requestAnimationFrame(updateParticles);
    return () => {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
    };
  }, []);

  const handleMuteToggle = () => {
    const nextMute = !isMuted;
    setIsMuted(nextMute);
    sound.setMuted(nextMute);
    // Play a test sound if unmuting
    if (!nextMute) {
      setTimeout(() => sound.playClick(), 50);
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVol = parseInt(e.target.value, 10);
    setVolume(newVol);
    sound.setVolume(newVol / 100);
  };

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    // Core game state increment
    onCookieClick();
    
    // Play pop audio
    sound.playClick();

    // Trigger visual pulse
    setIsPressed(true);
    setTimeout(() => setIsPressed(false), 80);

    // Get click coords relative to button container
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Determine special color if click power buff is active
    const hasClickBuff = activeBuffs.some(b => b.type === 'click_multiplier');
    const colorClass = hasClickBuff ? 'text-amber-400 font-extrabold text-3xl drop-shadow-[0_4px_12px_rgba(245,158,11,0.5)]' : 'text-amber-100 font-bold text-2xl';

    // 1. Add floating text
    const newFloatingText: FloatingText = {
      id: Date.now() + Math.random(),
      x,
      y,
      text: `+${clickPower % 1 === 0 ? clickPower.toFixed(0) : clickPower.toFixed(1)}`,
      colorClass
    };
    setFloatingTexts((prev) => [...prev, newFloatingText]);

    // Clean up floating text after animation completes
    setTimeout(() => {
      setFloatingTexts((prev) => prev.filter((t) => t.id !== newFloatingText.id));
    }, 1000);

    // 2. Add particles (cookie crumbs)
    const particleColors = ['#8B4513', '#A0522D', '#CD853F', '#DEB887', '#D2691E'];
    const newParticles: Particle[] = Array.from({ length: 8 }).map(() => {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 4 + 2;
      particleIdCounter.current += 1;
      return {
        id: particleIdCounter.current,
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2.5, // bias upwards
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 10,
        scale: Math.random() * 0.4 + 0.3,
        opacity: 1,
        color: particleColors[Math.floor(Math.random() * particleColors.length)],
      };
    });

    setParticles((prev) => [...prev, ...newParticles]);
  };

  const handleNameSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (nameInput.trim()) {
      setBakeryName(nameInput.trim());
    }
    setIsEditingName(false);
  };

  // Format cookie counts for sleek display
  const formatCookies = (num: number) => {
    if (num < 1000000) {
      return Math.floor(num).toLocaleString();
    } else if (num < 1000000000) {
      return (num / 1000000).toFixed(2) + ' Million';
    } else if (num < 1000000000000) {
      return (num / 1000000000).toFixed(3) + ' Billion';
    } else {
      return (num / 1000000000000).toFixed(3) + ' Trillion';
    }
  };

  return (
    <div className="flex flex-col items-center justify-between h-full py-6 px-4 select-none relative">
      {/* Background glowing/rotating aura */}
      <div className="absolute inset-0 overflow-hidden -z-10 flex items-center justify-center opacity-25">
        <div className="w-[450px] h-[450px] rounded-full bg-amber-500/20 blur-[100px] animate-pulse"></div>
        <div className="absolute w-[350px] h-[350px] border border-dashed border-amber-500/10 rounded-full animate-[spin_120s_linear_infinite]"></div>
        <div className="absolute w-[250px] h-[250px] border border-dashed border-amber-500/20 rounded-full animate-[spin_60s_linear_infinite_reverse]"></div>
      </div>

      {/* Header - Bakery Customization */}
      <div className="w-full text-center mt-2 z-10">
        {isEditingName ? (
          <form onSubmit={handleNameSubmit} className="flex justify-center items-center gap-2">
            <input
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value.slice(0, 22))}
              className="bg-zinc-800/80 border border-amber-500/40 text-amber-100 px-3 py-1 rounded-lg text-lg text-center font-bold focus:outline-none focus:ring-2 focus:ring-amber-500/50 backdrop-blur-sm"
              autoFocus
              onBlur={handleNameSubmit}
            />
          </form>
        ) : (
          <h2
            onClick={() => setIsEditingName(true)}
            className="text-2xl font-black text-amber-100 tracking-wide cursor-pointer hover:text-amber-400 hover:scale-105 transition duration-200 drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]"
            title="Click to rename bakery"
          >
            {bakeryName}
          </h2>
        )}
        <p className="text-xs text-amber-500/70 font-semibold tracking-widest uppercase mt-0.5">Bakery</p>
      </div>

      {/* Main Cookie Score Board */}
      <div className="text-center my-4 z-10">
        <h1 className="text-4xl lg:text-5xl font-black text-white drop-shadow-[0_4px_8px_rgba(0,0,0,0.9)] tracking-tight">
          {formatCookies(cookies)}
        </h1>
        <p className="text-sm font-medium text-zinc-400 mt-1">
          {cookies === 1 ? 'cookie' : 'cookies'}
        </p>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-zinc-900/60 rounded-full border border-zinc-800 mt-3 backdrop-blur-md shadow-inner">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span className="text-xs font-bold text-zinc-300">
            per second: <span className="text-emerald-400">{cps.toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}</span>
          </span>
        </div>
      </div>

      {/* Interactive Big Cookie Button */}
      <div className="relative flex items-center justify-center my-6 z-10">
        <button
          onClick={handleClick}
          className={`focus:outline-none transition-all duration-75 relative rounded-full ${
            isPressed ? 'scale-90 brightness-75' : 'hover:scale-105 active:scale-95'
          }`}
          style={{ width: '250px', height: '250px' }}
        >
          {/* Rotating cookie aura */}
          <div className="absolute inset-0 rounded-full bg-radial from-amber-600/30 to-transparent blur-md -z-10 animate-[spin_40s_linear_infinite]"></div>

          {/* SVG Big Cookie */}
          <svg
            viewBox="0 0 200 200"
            className="w-full h-full drop-shadow-[0_12px_24px_rgba(0,0,0,0.65)] hover:drop-shadow-[0_16px_32px_rgba(217,119,6,0.3)] transition-all duration-300"
          >
            <defs>
              {/* Cookie base gradient */}
              <radialGradient id="cookieGrad" cx="45%" cy="45%" r="55%">
                <stop offset="0%" stopColor="#E2A76F" />
                <stop offset="50%" stopColor="#C68642" />
                <stop offset="100%" stopColor="#8A4F1D" />
              </radialGradient>
              {/* Chocolate chip gradient */}
              <radialGradient id="chipGrad" cx="35%" cy="35%" r="65%">
                <stop offset="0%" stopColor="#4E2B0F" />
                <stop offset="100%" stopColor="#251203" />
              </radialGradient>
              {/* Cookie texture overlay pattern */}
              <pattern id="cookieTex" width="10" height="10" patternUnits="userSpaceOnUse">
                <circle cx="2" cy="2" r="0.75" fill="#995D28" opacity="0.3" />
                <circle cx="7" cy="6" r="0.5" fill="#5C310F" opacity="0.2" />
              </pattern>
            </defs>

            {/* Background drop shadow base circle */}
            <circle cx="100" cy="100" r="90" fill="#603410" opacity="0.45" />

            {/* Cookie body */}
            <circle cx="100" cy="100" r="88" fill="url(#cookieGrad)" />

            {/* Texture Overlay */}
            <circle cx="100" cy="100" r="88" fill="url(#cookieTex)" />

            {/* Outer golden rim highlights (flaky edges) */}
            <path
              d="M 100 12 A 88 88 0 0 1 188 100 A 88 88 0 0 1 100 188 A 88 88 0 0 1 12 100 A 88 88 0 0 1 100 12 Z"
              fill="none"
              stroke="#F5B041"
              strokeWidth="2"
              strokeDasharray="4 8 12 6"
              opacity="0.25"
            />

            {/* Chocolate Chips - uniquely shaped and shaded */}
            {/* Top Left */}
            <ellipse cx="60" cy="55" rx="10" ry="8" fill="url(#chipGrad)" transform="rotate(-15, 60, 55)" />
            <circle cx="58" cy="53" r="1.5" fill="#784212" opacity="0.4" />

            {/* Center Top */}
            <ellipse cx="110" cy="40" rx="9" ry="11" fill="url(#chipGrad)" transform="rotate(25, 110, 40)" />
            <circle cx="108" cy="37" r="1.5" fill="#784212" opacity="0.4" />

            {/* Top Right */}
            <ellipse cx="145" cy="65" rx="12" ry="9" fill="url(#chipGrad)" transform="rotate(45, 145, 65)" />
            <circle cx="142" cy="62" r="2" fill="#784212" opacity="0.4" />

            {/* Center */}
            <ellipse cx="100" cy="95" rx="11" ry="11" fill="url(#chipGrad)" transform="rotate(10, 100, 95)" />
            <circle cx="97" cy="92" r="2" fill="#784212" opacity="0.4" />

            {/* Left Mid */}
            <ellipse cx="45" cy="100" rx="8" ry="10" fill="url(#chipGrad)" transform="rotate(-40, 45, 100)" />
            <circle cx="43" cy="97" r="1.5" fill="#784212" opacity="0.4" />

            {/* Bottom Left */}
            <ellipse cx="65" cy="140" rx="11" ry="9" fill="url(#chipGrad)" transform="rotate(15, 65, 140)" />
            <circle cx="63" cy="137" r="2" fill="#784212" opacity="0.4" />

            {/* Center Bottom */}
            <ellipse cx="115" cy="150" rx="10" ry="10" fill="url(#chipGrad)" transform="rotate(-20, 115, 150)" />
            <circle cx="112" cy="147" r="1.5" fill="#784212" opacity="0.4" />

            {/* Bottom Right */}
            <ellipse cx="150" cy="125" rx="9" ry="8" fill="url(#chipGrad)" transform="rotate(30, 150, 125)" />
            <circle cx="148" cy="122" r="1.5" fill="#784212" opacity="0.4" />
          </svg>

          {/* Particle Explosion Layer */}
          <div className="absolute inset-0 pointer-events-none">
            {particles.map((p) => (
              <div
                key={p.id}
                className="absolute w-2 h-2 rounded"
                style={{
                  left: p.x,
                  top: p.y,
                  backgroundColor: p.color,
                  opacity: p.opacity,
                  transform: `translate(-50%, -50%) scale(${p.scale}) rotate(${p.rotation}deg)`,
                }}
              />
            ))}
          </div>

          {/* Floating score text clicks */}
          <div className="absolute inset-0 pointer-events-none">
            {floatingTexts.map((ft) => (
              <div
                key={ft.id}
                className={`absolute select-none pointer-events-none text-outline-dark animate-[float-fade_1s_ease-out_forwards] ${ft.colorClass || 'text-white'}`}
                style={{
                  left: ft.x,
                  top: ft.y,
                  transform: 'translate(-50%, -100%)',
                }}
              >
                {ft.text}
              </div>
            ))}
          </div>
        </button>
      </div>

      {/* Buff Display Panel */}
      <div className="w-full flex flex-col gap-2 px-2 max-w-[280px] min-h-[64px] justify-center z-10">
        {activeBuffs.length > 0 && (
          <div className="flex flex-col gap-1.5">
            {activeBuffs.map((buff) => (
              <div
                key={buff.id}
                className="flex flex-col bg-zinc-900/80 border border-zinc-800/80 rounded-lg p-2 backdrop-blur-md shadow-md animate-pulse"
              >
                <div className="flex justify-between items-center text-xs font-bold">
                  <span className={`${buff.color}`}>{buff.name}</span>
                  <span className="text-zinc-400">{buff.duration.toFixed(1)}s</span>
                </div>
                {/* Visual duration progress bar */}
                <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden mt-1">
                  <div
                    className={`h-full rounded-full transition-all duration-100 ${
                      buff.type === 'click_multiplier' ? 'bg-amber-500' : 'bg-rose-500'
                    }`}
                    style={{ width: `${(buff.duration / buff.maxDuration) * 100}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Audio & Settings Controller */}
      <div className="w-full max-w-[280px] bg-zinc-950/40 border border-zinc-800/50 rounded-2xl p-3 backdrop-blur-md z-10 flex flex-col gap-2 mt-4">
        <div className="flex items-center justify-between">
          <button
            onClick={handleMuteToggle}
            className="flex items-center justify-center p-2 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-amber-400 hover:border-amber-500/30 active:scale-95 transition-all duration-150"
            title={isMuted ? 'Unmute game' : 'Mute game'}
          >
            {isMuted ? (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M17.25 9.75L19.5 12m0 0l2.25 2.25M19.5 12l2.25-2.25M19.5 12l-2.25 2.25m-10.5-6L4.5 9H1.5v6h3l4.5 3.75V5.25z" />
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.114 5.636a9 9 0 010 12.728M16.463 8.288a5.25 5.25 0 010 7.424M6.75 8.25l4.72-4.72a.75.75 0 011.28.53v15.88a.75.75 0 01-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.01 9.01 0 012.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75z" />
              </svg>
            )}
          </button>

          <div className="flex-1 ml-3 flex items-center gap-2">
            <span className="text-zinc-500 text-[10px] font-bold uppercase tracking-wider">Vol</span>
            <input
              type="range"
              min="0"
              max="100"
              value={volume}
              disabled={isMuted}
              onChange={handleVolumeChange}
              className="w-full accent-amber-500 bg-zinc-800 h-1.5 rounded-full cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
            />
            <span className="text-zinc-400 text-xs font-black min-w-[28px] text-right">
              {isMuted ? '0' : volume}%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
