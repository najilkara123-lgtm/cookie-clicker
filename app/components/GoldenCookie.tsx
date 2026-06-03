import React, { useEffect, useState } from 'react';
import { sound } from './sound';

interface GoldenCookieProps {
  onGoldenClick: () => void;
  onExpire: () => void;
}

export default function GoldenCookie({ onGoldenClick, onExpire }: GoldenCookieProps) {
  const [position, setPosition] = useState({ x: 50, y: 50 });
  const [isVisible, setIsVisible] = useState(true);

  // Position randomly on mount (keep inside 15%-85% of screen boundary)
  useEffect(() => {
    const rx = Math.random() * 70 + 15; // 15vw to 85vw
    const ry = Math.random() * 70 + 15; // 15vh to 85vh
    setPosition({ x: rx, y: ry });

    // Golden cookies expire after 15 seconds
    const timer = setTimeout(() => {
      setIsVisible(false);
      setTimeout(onExpire, 500); // allow fadeout animation
    }, 15000);

    return () => clearTimeout(timer);
  }, [onExpire]);

  const handleClick = () => {
    sound.playChime();
    setIsVisible(false);
    // Let fadeout play then trigger callback
    setTimeout(() => {
      onGoldenClick();
    }, 300);
  };

  if (!isVisible) {
    return (
      <div 
        className="fixed z-50 pointer-events-none transform -translate-x-1/2 -translate-y-1/2 transition-opacity duration-300 opacity-0"
        style={{ left: `${position.x}vw`, top: `${position.y}vh` }}
      >
        <div className="w-16 h-16 rounded-full bg-yellow-400 blur-md"></div>
      </div>
    );
  }

  return (
    <button
      onClick={handleClick}
      className="fixed z-50 cursor-pointer transform -translate-x-1/2 -translate-y-1/2 animate-[golden-drift_15s_ease-in-out_infinite] transition-all duration-300 hover:scale-125 focus:outline-none"
      style={{
        left: `${position.x}vw`,
        top: `${position.y}vh`,
        width: '76px',
        height: '76px',
      }}
    >
      {/* Outer golden aura pulsing */}
      <div className="absolute inset-0 rounded-full bg-yellow-400/30 blur-md animate-ping"></div>
      <div className="absolute -inset-2 rounded-full bg-radial from-amber-400/40 to-transparent blur-sm animate-[pulse-gold_2s_infinite]"></div>

      {/* SVG Golden Cookie */}
      <svg
        viewBox="0 0 100 100"
        className="w-full h-full drop-shadow-[0_8px_16px_rgba(245,158,11,0.6)]"
      >
        <defs>
          <radialGradient id="goldGrad" cx="35%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#FFF275" />
            <stop offset="60%" stopColor="#FFD700" />
            <stop offset="100%" stopColor="#D4AF37" />
          </radialGradient>
          <radialGradient id="goldChip" cx="30%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#FFE066" />
            <stop offset="100%" stopColor="#B38600" />
          </radialGradient>
        </defs>

        {/* Cookie body */}
        <circle cx="50" cy="50" r="44" fill="url(#goldGrad)" stroke="#FFA500" strokeWidth="2.5" />
        
        {/* Glow ring */}
        <circle cx="50" cy="50" r="41" fill="none" stroke="#FFFFFF" strokeWidth="1.5" strokeDasharray="3 6" opacity="0.5" />

        {/* Golden chocolate chips */}
        <circle cx="32" cy="30" r="5" fill="url(#goldChip)" stroke="#FF8C00" strokeWidth="0.5" />
        <circle cx="56" cy="24" r="4.5" fill="url(#goldChip)" stroke="#FF8C00" strokeWidth="0.5" />
        <circle cx="72" cy="38" r="5.5" fill="url(#goldChip)" stroke="#FF8C00" strokeWidth="0.5" />
        <circle cx="50" cy="50" r="5.5" fill="url(#goldChip)" stroke="#FF8C00" strokeWidth="0.5" />
        <circle cx="26" cy="54" r="5" fill="url(#goldChip)" stroke="#FF8C00" strokeWidth="0.5" />
        <circle cx="36" cy="74" r="5" fill="url(#goldChip)" stroke="#FF8C00" strokeWidth="0.5" />
        <circle cx="62" cy="72" r="5.5" fill="url(#goldChip)" stroke="#FF8C00" strokeWidth="0.5" />
        <circle cx="75" cy="60" r="4" fill="url(#goldChip)" stroke="#FF8C00" strokeWidth="0.5" />
      </svg>
      
      {/* Sparkles surrounding golden cookie */}
      <span className="absolute top-0 left-0 w-2.5 h-2.5 bg-white rounded-full animate-ping opacity-60"></span>
      <span className="absolute bottom-2 right-1 w-2 h-2 bg-yellow-200 rounded-full animate-ping opacity-75 delay-300"></span>
    </button>
  );
}
