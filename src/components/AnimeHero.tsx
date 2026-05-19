import { useEffect, useRef, useState } from 'react';

interface XpParticle {
  id: number;
  x: number;
  y: number;
  amount: number;
  color: string;
}

interface SparkParticle {
  id: number;
  x: number;
  y: number;
  tx: string;
  ty: string;
  color: string;
}

interface AnimeHeroProps {
  level: number;
  totalXp: number;
  streak: number;
  isCelebrating: boolean;
  lastXpGain: number;
  onAnimationEnd?: () => void;
}

const XP_COLORS = [
  'text-yellow-300',
  'text-cyan-300',
  'text-pink-300',
  'text-emerald-300',
];

const SPARK_COLORS = [
  '#facc15', '#38bdf8', '#f472b6', '#34d399', '#c084fc',
];

let particleCounter = 0;

export function AnimeHero({ level, totalXp, streak, isCelebrating, lastXpGain, onAnimationEnd }: AnimeHeroProps) {
  const [isSlashing, setIsSlashing] = useState(false);
  const [xpParticles, setXpParticles] = useState<XpParticle[]>([]);
  const [sparkParticles, setSparkParticles] = useState<SparkParticle[]>([]);
  const [showSlashLine, setShowSlashLine] = useState(false);
  const [prevLevel, setPrevLevel] = useState(level);
  const [showLevelUp, setShowLevelUp] = useState(false);
  const heroRef = useRef<HTMLDivElement>(null);

  // Trigger animations on celebration
  useEffect(() => {
    if (!isCelebrating) return;

    setIsSlashing(true);
    setShowSlashLine(true);

    // XP burst particles
    if (lastXpGain > 0) {
      const newXp: XpParticle[] = Array.from({ length: 4 }, (_, i) => ({
        id: ++particleCounter,
        x: 30 + Math.random() * 40,
        y: 10 + Math.random() * 30,
        amount: i === 0 ? lastXpGain : Math.floor(lastXpGain * (0.1 + Math.random() * 0.2)),
        color: XP_COLORS[i % XP_COLORS.length],
      }));
      setXpParticles(prev => [...prev, ...newXp]);
      setTimeout(() => {
        setXpParticles(prev => prev.filter(p => !newXp.find(n => n.id === p.id)));
      }, 1500);
    }

    // Sparks
    const newSparks: SparkParticle[] = Array.from({ length: 12 }, (_, i) => {
      const angle = (i / 12) * Math.PI * 2;
      const dist = 60 + Math.random() * 80;
      return {
        id: ++particleCounter,
        x: 40 + Math.random() * 20,
        y: 40 + Math.random() * 20,
        tx: `${Math.cos(angle) * dist}px`,
        ty: `${Math.sin(angle) * dist}px`,
        color: SPARK_COLORS[i % SPARK_COLORS.length],
      };
    });
    setSparkParticles(prev => [...prev, ...newSparks]);

    const slashTimer = setTimeout(() => {
      setIsSlashing(false);
      setShowSlashLine(false);
      onAnimationEnd?.();
    }, 800);

    const sparkTimer = setTimeout(() => {
      setSparkParticles(prev => prev.filter(p => !newSparks.find(n => n.id === p.id)));
    }, 900);

    return () => {
      clearTimeout(slashTimer);
      clearTimeout(sparkTimer);
    };
  }, [isCelebrating, lastXpGain]);

  // Level up detection
  useEffect(() => {
    if (level > prevLevel) {
      setShowLevelUp(true);
      setPrevLevel(level);
      const t = setTimeout(() => setShowLevelUp(false), 2000);
      return () => clearTimeout(t);
    }
    setPrevLevel(level);
  }, [level]);

  return (
    <div ref={heroRef} className="relative w-full flex justify-center" style={{ height: '200px' }}>

      {/* Rotating energy rings behind hero */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div
          className="absolute rounded-full border-2 border-fuchsia-400/20 animate-energy-ring"
          style={{ width: 220, height: 220 }}
        />
        <div
          className="absolute rounded-full border border-cyan-400/15 animate-energy-ring-reverse"
          style={{ width: 180, height: 180 }}
        />
        <div
          className="absolute rounded-full border border-pink-400/10 animate-energy-ring"
          style={{ width: 260, height: 260, animationDuration: '12s' }}
        />
      </div>

      {/* Aura glow disc */}
      <div
        className={`absolute bottom-0 left-1/2 -translate-x-1/2 rounded-full pointer-events-none ${isCelebrating ? 'anime-celebrate' : 'anime-aura'}`}
        style={{
          width: 160,
          height: 40,
          background: 'radial-gradient(ellipse, rgba(192,38,211,0.5) 0%, rgba(139,92,246,0.3) 50%, transparent 100%)',
          filter: 'blur(8px)',
        }}
      />

      {/* Slash energy line */}
      {showSlashLine && (
        <div
          className="absolute animate-slash pointer-events-none"
          style={{
            left: '15%',
            top: '45%',
            width: '70%',
            height: 3,
            background: 'linear-gradient(90deg, transparent, #38bdf8, #c084fc, #f472b6, transparent)',
            borderRadius: 2,
            boxShadow: '0 0 12px 4px rgba(56,189,248,0.8)',
          }}
        />
      )}

      {/* Hero character image */}
      <div
        className={`relative z-10 flex items-end justify-center ${isSlashing ? 'anime-hero-slash' : 'anime-hero-float'}`}
        style={{ height: '100%' }}
      >
        <img
          src="/87870cd8-4757-42cd-8794-3cec5b1bb6e0.png"
          alt="Dastardly Hero"
          className="object-contain select-none"
          style={{
            height: '195px',
            maxWidth: '260px',
            filter: isCelebrating
              ? 'drop-shadow(0 0 20px rgba(250,204,21,0.9)) drop-shadow(0 0 40px rgba(192,38,211,0.7)) brightness(1.15)'
              : 'drop-shadow(0 0 12px rgba(192,38,211,0.7)) drop-shadow(0 0 24px rgba(139,92,246,0.4))',
            transition: 'filter 0.3s ease',
          }}
          draggable={false}
        />
      </div>

      {/* XP floating particles */}
      {xpParticles.map(p => (
        <div
          key={p.id}
          className={`absolute animate-xp-float font-bold pointer-events-none z-20 font-anime ${p.color}`}
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            fontSize: p.amount > 20 ? '1.1rem' : '0.85rem',
            textShadow: '0 0 10px currentColor, 0 0 20px currentColor',
            whiteSpace: 'nowrap',
          }}
        >
          +{p.amount} XP
        </div>
      ))}

      {/* Spark particles */}
      {sparkParticles.map(p => (
        <div
          key={p.id}
          className="absolute animate-spark pointer-events-none z-20 rounded-full"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: 6,
            height: 6,
            background: p.color,
            boxShadow: `0 0 6px 2px ${p.color}`,
            ['--tx' as string]: p.tx,
            ['--ty' as string]: p.ty,
          }}
        />
      ))}

      {/* Level up banner */}
      {showLevelUp && (
        <div
          className="absolute inset-x-0 top-2 flex justify-center z-30 pointer-events-none animate-level-flash"
        >
          <div
            className="px-5 py-2 rounded-2xl text-white font-bold font-anime text-base tracking-widest"
            style={{
              background: 'linear-gradient(135deg, #facc15, #f97316, #ec4899)',
              boxShadow: '0 0 30px rgba(250,204,21,0.8), 0 0 60px rgba(249,115,22,0.5)',
              letterSpacing: '0.2em',
            }}
          >
            LEVEL UP! Lv.{level}
          </div>
        </div>
      )}

      {/* Streak badge */}
      {streak >= 2 && (
        <div
          className="absolute right-2 top-2 z-20 flex flex-col items-center animate-combo-pop"
          key={streak}
        >
          <div
            className="w-10 h-10 rounded-xl flex flex-col items-center justify-center"
            style={{
              background: 'linear-gradient(135deg, #f97316, #dc2626)',
              boxShadow: '0 0 14px rgba(249,115,22,0.8)',
            }}
          >
            <span className="text-white text-xs font-bold leading-none animate-fire-dance">🔥</span>
            <span className="text-white text-xs font-bold leading-none font-anime">{streak}</span>
          </div>
          <span className="text-white/70 text-[9px] mt-0.5">STREAK</span>
        </div>
      )}
    </div>
  );
}
