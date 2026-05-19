import { useEffect, useRef, useState } from 'react';
import { Zap, Flame, Shield, Sword, Star, Trophy, Activity, Target, Lock, ChevronDown, Maximize2, Minimize2, BarChart2 } from 'lucide-react';

/* ── Types ──────────────────────────────────────────────── */

interface XpParticle { id: number; x: number; y: number; amount: number; color: string }
interface EnergyOrb   { id: number; x: number; y: number; tx: number; ty: number; color: string; size: number }

export interface HeroCardProps {
  level: number;
  totalXp: number;
  streak: number;
  bestStreak: number;
  isCelebrating: boolean;
  lastXpGain: number;
  lastXpMultiplier: number;
  totalQuestsCompleted: number;
  sessionCompletions: number;
  completedCategories: string[];
  todayXp: number;
  weeklyXpData: { date: string; xp: number; quests: number }[];
  categoryBreakdown: Record<string, number>;
  onAnimationEnd?: () => void;
}

/* ── Constants ───────────────────────────────────────────── */

const RARITY_TIERS = [
  { minXp: 0,    label: 'COMMON',    color: '#94a3b8', glow: 'rgba(148,163,184,0.5)', border: 'rgba(148,163,184,0.4)', bg: 'rgba(148,163,184,0.05)' },
  { minXp: 150,  label: 'UNCOMMON',  color: '#4ade80', glow: 'rgba(74,222,128,0.5)',  border: 'rgba(74,222,128,0.4)',  bg: 'rgba(74,222,128,0.05)' },
  { minXp: 400,  label: 'RARE',      color: '#38bdf8', glow: 'rgba(56,189,248,0.6)',  border: 'rgba(56,189,248,0.5)',  bg: 'rgba(56,189,248,0.06)' },
  { minXp: 900,  label: 'EPIC',      color: '#c084fc', glow: 'rgba(192,132,252,0.7)', border: 'rgba(192,132,252,0.6)', bg: 'rgba(192,132,252,0.07)' },
  { minXp: 2000, label: 'LEGENDARY', color: '#facc15', glow: 'rgba(250,204,21,0.8)',  border: 'rgba(250,204,21,0.6)',  bg: 'rgba(250,204,21,0.07)' },
  { minXp: 5000, label: 'MYTHIC',    color: '#f472b6', glow: 'rgba(244,114,182,0.9)', border: 'rgba(244,114,182,0.7)', bg: 'rgba(244,114,182,0.08)' },
];

const WEAPONS = [
  { id: 'sword',  icon: '⚔️', name: 'Focus Blade',     unlockDesc: 'Always equipped',                    unlocked: (_q: number, _s: number, _c: string[]) => true },
  { id: 'shield', icon: '🛡️', name: 'Iron Will',       unlockDesc: 'Complete 10 quests',                 unlocked: (q: number) => q >= 10 },
  { id: 'orb',    icon: '🔮', name: 'Momentum Orb',    unlockDesc: 'Hold a 3-day streak',                unlocked: (_q: number, s: number) => s >= 3 },
  { id: 'bow',    icon: '🏹', name: 'Discipline Bow',  unlockDesc: 'Complete 50 quests',                 unlocked: (q: number) => q >= 50 },
  { id: 'staff',  icon: '🌀', name: 'Energy Staff',    unlockDesc: '4+ different categories',            unlocked: (_q: number, _s: number, c: string[]) => c.length >= 4 },
];

const STAT_CFG = {
  focus:      { bar: 'from-cyan-400 to-blue-500',     glow: 'rgba(56,189,248,0.6)',  icon: <Target   className="w-3 h-3" />, tip: 'Tasks this session' },
  momentum:   { bar: 'from-fuchsia-400 to-pink-500',  glow: 'rgba(192,38,211,0.6)',  icon: <Activity className="w-3 h-3" />, tip: 'Day streak' },
  discipline: { bar: 'from-yellow-400 to-orange-500', glow: 'rgba(250,204,21,0.6)',  icon: <Shield   className="w-3 h-3" />, tip: 'Lifetime quests' },
  energy:     { bar: 'from-emerald-400 to-teal-500',  glow: 'rgba(52,211,153,0.6)',  icon: <Zap      className="w-3 h-3" />, tip: 'Category variety' },
};

const CATEGORY_COLORS: Record<string, string> = {
  Health: '#4ade80', Finance: '#facc15', Work: '#38bdf8', Education: '#c084fc',
  Personal: '#f472b6', Family: '#fb923c', Home: '#a78bfa', Shopping: '#34d399',
};

/* ── Helpers ────────────────────────────────────────────── */

function getRarity(xp: number) {
  let tier = RARITY_TIERS[0];
  for (const t of RARITY_TIERS) { if (xp >= t.minXp) tier = t; }
  return tier;
}
function getNextRarity(xp: number) {
  return RARITY_TIERS.find(t => t.minXp > xp) ?? null;
}
function deriveStats(xp: number, streak: number, quests: number, session: number, cats: string[]) {
  return {
    focus:      Math.min(session * 20, 100),
    momentum:   Math.min(streak * 14, 100),
    discipline: Math.min(quests * 2, 100),
    energy:     Math.min(cats.length * 20, 100),
  };
}

let particleId = 0;

type SizeMode = 'collapsed' | 'expanded' | 'theater';

/* ── Component ───────────────────────────────────────────── */

export function HeroCard({
  level, totalXp, streak, bestStreak, isCelebrating, lastXpGain, lastXpMultiplier,
  totalQuestsCompleted, sessionCompletions, completedCategories,
  todayXp, weeklyXpData, categoryBreakdown, onAnimationEnd,
}: HeroCardProps) {

  const [sizeMode, setSizeMode] = useState<SizeMode>('collapsed');
  const [xpParticles, setXpParticles]   = useState<XpParticle[]>([]);
  const [energyOrbs, setEnergyOrbs]     = useState<EnergyOrb[]>([]);
  const [prevLevel, setPrevLevel]       = useState(level);
  const [showLevelUp, setShowLevelUp]   = useState(false);
  const [isSlashing, setIsSlashing]     = useState(false);
  const [cardGlowing, setCardGlowing]   = useState(false);
  const [showComboFlash, setShowComboFlash] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const rarity    = getRarity(totalXp);
  const nextRarity = getNextRarity(totalXp);
  const stats     = deriveStats(totalXp, streak, totalQuestsCompleted, sessionCompletions, completedCategories);
  const xpInLevel = totalXp % 100;
  const isCombo   = sessionCompletions >= 3;
  const isExpanded = sizeMode !== 'collapsed';
  const isTheater  = sizeMode === 'theater';

  // Daily average XP from weekly data
  const weekAvgXp = weeklyXpData.length > 0
    ? Math.round(weeklyXpData.reduce((s, d) => s + d.xp, 0) / weeklyXpData.filter(d => d.xp > 0).length || 1)
    : 0;

  // Weekly bar max
  const weekMax = Math.max(...weeklyXpData.map(d => d.xp), 1);

  // Category total for breakdown
  const catTotal = Math.max(Object.values(categoryBreakdown).reduce((s, v) => s + v, 0), 1);

  // Multiplier badge
  const multiplierLabel = lastXpMultiplier >= 2 ? '2× STREAK' : lastXpMultiplier >= 1.5 ? '1.5× STREAK' : lastXpMultiplier >= 1.25 ? '1.25× STREAK' : null;

  // Cycle size mode
  const cycleSize = () => {
    setSizeMode(prev => prev === 'collapsed' ? 'expanded' : prev === 'expanded' ? 'theater' : 'collapsed');
  };

  // Celebration
  useEffect(() => {
    if (!isCelebrating || !lastXpGain) return;

    setIsSlashing(true);
    setCardGlowing(true);
    if (isCombo) { setShowComboFlash(true); setTimeout(() => setShowComboFlash(false), 1000); }

    const particles: XpParticle[] = Array.from({ length: 6 }, (_, i) => ({
      id: ++particleId,
      x: 15 + Math.random() * 70, y: 20 + Math.random() * 40,
      amount: i === 0 ? lastXpGain : Math.floor(lastXpGain * (0.1 + Math.random() * 0.15)),
      color: ['#facc15','#38bdf8','#f472b6','#34d399','#c084fc','#fb923c'][i % 6],
    }));
    setXpParticles(p => [...p, ...particles]);

    const orbs: EnergyOrb[] = Array.from({ length: 8 }, (_, i) => {
      const a = (i / 8) * Math.PI * 2;
      return { id: ++particleId, x: 50 + Math.cos(a) * 40, y: 50 + Math.sin(a) * 35, tx: 50 + Math.cos(a + Math.PI) * 5, ty: 50 + Math.sin(a + Math.PI) * 5, color: ['#c026d3','#38bdf8','#ec4899','#facc15','#4ade80','#c084fc','#38bdf8','#f472b6'][i], size: 4 + Math.random() * 4 };
    });
    setEnergyOrbs(o => [...o, ...orbs]);

    const t1 = setTimeout(() => { setIsSlashing(false); onAnimationEnd?.(); }, 900);
    const t2 = setTimeout(() => setCardGlowing(false), 2000);
    const t3 = setTimeout(() => setXpParticles(p => p.filter(x => !particles.find(n => n.id === x.id))), 1600);
    const t4 = setTimeout(() => setEnergyOrbs(o => o.filter(x => !orbs.find(n => n.id === x.id))), 1000);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); clearTimeout(t4); };
  }, [isCelebrating, lastXpGain]);

  useEffect(() => {
    if (level > prevLevel) { setShowLevelUp(true); setPrevLevel(level); const t = setTimeout(() => setShowLevelUp(false), 2500); return () => clearTimeout(t); }
    setPrevLevel(level);
  }, [level]);

  const intensity = cardGlowing ? 1.6 : 1;

  // Day labels for weekly chart
  const DAY_LABELS = ['Su','Mo','Tu','We','Th','Fr','Sa'];

  /* ── Subcomponents ────────────────────────────────────── */

  const SizeCycleBtn = () => (
    <button
      onClick={e => { e.stopPropagation(); cycleSize(); }}
      className="flex items-center justify-center w-7 h-7 rounded-lg transition-all duration-200 hover:scale-110 active:scale-95"
      style={{ background: `${rarity.color}15`, border: `1px solid ${rarity.border}` }}
      title={sizeMode === 'collapsed' ? 'Expand' : sizeMode === 'expanded' ? 'Theater' : 'Collapse'}
    >
      {sizeMode === 'theater'
        ? <Minimize2 className="w-3.5 h-3.5" style={{ color: rarity.color }} />
        : sizeMode === 'expanded'
        ? <BarChart2 className="w-3.5 h-3.5" style={{ color: rarity.color }} />
        : <Maximize2 className="w-3.5 h-3.5" style={{ color: rarity.color }} />}
    </button>
  );

  const StatBar = ({ label, value, cfg }: { label: string; value: number; cfg: typeof STAT_CFG[keyof typeof STAT_CFG] }) => (
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <span className="text-white/40">{cfg.icon}</span>
          <span className="text-white/60 text-xs font-anime tracking-widest uppercase">{label}</span>
          <span className="text-white/25 text-[9px] hidden sm:inline">· {cfg.tip}</span>
        </div>
        <span className="text-white/80 text-xs font-bold font-anime">{value}</span>
      </div>
      <div className="relative h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.07)' }}>
        <div
          className={`absolute inset-y-0 left-0 rounded-full bg-gradient-to-r ${cfg.bar} transition-all duration-1000 ease-out`}
          style={{ width: isExpanded ? `${value}%` : '0%', boxShadow: `0 0 8px ${cfg.glow}` }}
        />
      </div>
    </div>
  );

  const Divider = () => (
    <div className="h-px" style={{ background: `linear-gradient(90deg, transparent, ${rarity.border}, transparent)` }} />
  );

  const SectionLabel = ({ children }: { children: string }) => (
    <div className="text-white/40 text-[10px] font-anime tracking-widest flex items-center gap-2">
      <div className="h-px flex-1" style={{ background: `linear-gradient(90deg, ${rarity.color}40, transparent)` }} />
      {children}
      <div className="h-px flex-1" style={{ background: `linear-gradient(90deg, transparent, ${rarity.color}40)` }} />
    </div>
  );

  /* ── Weekly XP Chart ─────────────────────────────────── */

  const WeeklyChart = () => (
    <div className="space-y-2">
      <div className="flex items-end justify-between gap-1 h-16">
        {weeklyXpData.map((day, i) => {
          const isToday = i === 6;
          const h = weekMax > 0 ? Math.max((day.xp / weekMax) * 100, day.xp > 0 ? 8 : 0) : 0;
          const d = new Date(day.date + 'T12:00:00');
          return (
            <div key={day.date} className="flex flex-col items-center gap-1 flex-1 group relative">
              <div className="w-full flex items-end justify-center" style={{ height: 48 }}>
                <div
                  className="w-full rounded-t-md transition-all duration-700 relative overflow-hidden"
                  style={{
                    height: isExpanded ? `${h}%` : '0%',
                    minHeight: h > 0 ? 4 : 0,
                    background: isToday
                      ? `linear-gradient(180deg, ${rarity.color}, ${rarity.color}88)`
                      : 'rgba(255,255,255,0.12)',
                    boxShadow: isToday ? `0 0 8px ${rarity.glow}` : 'none',
                    transitionDelay: `${i * 60}ms`,
                  }}
                >
                  {isToday && <div className="absolute inset-0 animate-pulse opacity-30" style={{ background: rarity.color }} />}
                </div>
              </div>
              <span className="text-[9px] font-anime" style={{ color: isToday ? rarity.color : 'rgba(255,255,255,0.3)' }}>
                {DAY_LABELS[d.getDay()]}
              </span>
              {/* Tooltip */}
              {day.xp > 0 && (
                <div
                  className="absolute bottom-full mb-1 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity z-50 pointer-events-none whitespace-nowrap"
                  style={{ background: 'rgba(8,3,22,0.95)', border: `1px solid ${rarity.border}`, borderRadius: 6, padding: '3px 6px' }}
                >
                  <span className="text-[9px] font-anime" style={{ color: rarity.color }}>{day.xp} XP</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
      <div className="flex justify-between text-[9px] font-anime text-white/30">
        <span>7 DAYS</span>
        <span>PEAK: {weekMax} XP</span>
      </div>
    </div>
  );

  /* ── Category Breakdown ──────────────────────────────── */

  const CategoryBreakdown = () => {
    const entries = Object.entries(categoryBreakdown).sort((a, b) => b[1] - a[1]);
    if (entries.length === 0) return (
      <div className="text-center text-white/20 text-[10px] font-anime py-2">Complete tasks to see breakdown</div>
    );
    return (
      <div className="space-y-1.5">
        {entries.slice(0, 5).map(([cat, count]) => {
          const pct = Math.round((count / catTotal) * 100);
          const color = CATEGORY_COLORS[cat] ?? '#94a3b8';
          return (
            <div key={cat} className="space-y-0.5">
              <div className="flex justify-between items-center">
                <span className="text-white/60 text-[10px] font-anime tracking-wider">{cat.toUpperCase()}</span>
                <span className="text-white/40 text-[9px] font-anime">{count} · {pct}%</span>
              </div>
              <div className="h-1 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{ width: isExpanded ? `${pct}%` : '0%', background: color, boxShadow: `0 0 6px ${color}88` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  /* ── Today vs Average ────────────────────────────────── */

  const TodayVsAverage = () => {
    const diff = todayXp - weekAvgXp;
    const isAhead = diff >= 0;
    return (
      <div
        className="flex items-center justify-between px-3 py-2.5 rounded-xl"
        style={{ background: isAhead ? 'rgba(74,222,128,0.06)' : 'rgba(248,113,113,0.06)', border: `1px solid ${isAhead ? 'rgba(74,222,128,0.2)' : 'rgba(248,113,113,0.2)'}` }}
      >
        <div>
          <div className="text-white/40 text-[9px] font-anime tracking-widest">TODAY VS AVERAGE</div>
          <div className="text-white text-sm font-bold font-anime mt-0.5">
            <span style={{ color: rarity.color }}>{todayXp}</span>
            <span className="text-white/30 mx-1 text-xs">vs</span>
            <span className="text-white/50 text-xs">{weekAvgXp} avg</span>
          </div>
        </div>
        <div
          className="text-sm font-bold font-anime px-2.5 py-1 rounded-lg"
          style={{ color: isAhead ? '#4ade80' : '#f87171', background: isAhead ? 'rgba(74,222,128,0.1)' : 'rgba(248,113,113,0.1)' }}
        >
          {isAhead ? '+' : ''}{diff} XP
        </div>
      </div>
    );
  };

  /* ── Arsenal ─────────────────────────────────────────── */

  const Arsenal = () => (
    <div className="space-y-2.5">
      <SectionLabel>EQUIPPED ARSENAL</SectionLabel>
      <div className="grid grid-cols-5 gap-2">
        {WEAPONS.map(w => {
          const unlocked = w.unlocked(totalQuestsCompleted, streak, completedCategories);
          return (
            <div key={w.id} className="flex flex-col items-center gap-1 group relative">
              <div
                className={`w-full aspect-square rounded-xl flex items-center justify-center text-xl relative overflow-hidden transition-all duration-300 ${unlocked ? 'anime-card-shine' : ''}`}
                style={{
                  background: unlocked ? `linear-gradient(135deg, ${rarity.color}25, rgba(255,255,255,0.05))` : 'rgba(255,255,255,0.04)',
                  border: `1px solid ${unlocked ? rarity.border : 'rgba(255,255,255,0.08)'}`,
                  boxShadow: unlocked ? `0 0 12px ${rarity.glow}, inset 0 1px 0 rgba(255,255,255,0.1)` : 'none',
                  filter: unlocked ? 'none' : 'grayscale(1) opacity(0.2)',
                  transform: unlocked ? 'scale(1)' : 'scale(0.88)',
                }}
              >
                {w.icon}
                {!unlocked && <div className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-xl"><Lock className="w-3 h-3 text-white/30" /></div>}
              </div>
              <span className="text-[8px] font-anime tracking-wider text-center leading-tight" style={{ color: unlocked ? rarity.color : 'rgba(255,255,255,0.2)' }}>
                {w.name.split(' ')[0]}
              </span>
              <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 z-50 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-150 w-28">
                <div className="text-[9px] font-anime text-center px-2 py-1.5 rounded-lg text-white/80" style={{ background: 'rgba(8,3,22,0.95)', border: `1px solid ${rarity.border}` }}>
                  <div className="font-bold mb-0.5" style={{ color: unlocked ? rarity.color : 'rgba(255,255,255,0.5)' }}>{unlocked ? '✓ UNLOCKED' : 'LOCKED'}</div>
                  {w.unlockDesc}
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <div className="text-white/20 text-[9px] font-anime tracking-wider text-center">
        {WEAPONS.filter(w => w.unlocked(totalQuestsCompleted, streak, completedCategories)).length}/{WEAPONS.length} WEAPONS UNLOCKED
      </div>
    </div>
  );

  /* ── Corner Accents ──────────────────────────────────── */

  const CornerAccents = () => (
    <>
      {([
        { top: 0,  left: 0,  bt: true, bl: true, br: '12px 0 0 0' },
        { top: 0,  right: 0, bt: true, br2: true, br: '0 12px 0 0' },
        { bottom: 0, left: 0,  bb: true, bl: true, br: '0 0 0 12px' },
        { bottom: 0, right: 0, bb: true, br2: true, br: '0 0 12px 0' },
      ] as any[]).map((c, i) => (
        <div
          key={i}
          className="absolute w-8 h-8 pointer-events-none"
          style={{
            top: c.top, left: c.left, right: c.right, bottom: c.bottom,
            borderTop: c.bt ? `2px solid ${rarity.color}` : undefined,
            borderLeft: c.bl ? `2px solid ${rarity.color}` : undefined,
            borderRight: c.br2 ? `2px solid ${rarity.color}` : undefined,
            borderBottom: c.bb ? `2px solid ${rarity.color}` : undefined,
            borderRadius: c.br,
            boxShadow: `inset 0 0 8px ${rarity.glow}`,
          }}
        />
      ))}
    </>
  );

  /* ── Render ───────────────────────────────────────────── */

  return (
    <div className="relative w-full">

      {/* ── Pokemon-style Card ─────────────────────────── */}
      <button
        onClick={cycleSize}
        className="w-full relative overflow-hidden transition-all duration-300 active:scale-[0.98]"
        style={{
          borderRadius: 20,
          background: 'linear-gradient(135deg, #2d1b4e 0%, #1a0f2e 50%, #2d1b4e 100%)',
          border: `3px solid transparent`,
          backgroundClip: 'padding-box',
          boxShadow: `0 0 40px ${rarity.glow}, 0 0 80px ${rarity.glow.replace(/[\d.]+\)$/, '0.2)')}, inset 0 0 30px rgba(139,92,246,0.1)`,
          outline: `3px solid transparent`,
        }}
      >
        {/* Gradient border overlay */}
        <div className="absolute inset-0 rounded-[18px] pointer-events-none" style={{ background: `linear-gradient(135deg, ${rarity.color}, rgba(139,92,246,0.8), rgba(56,189,248,0.8))`, WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)', WebkitMaskComposite: 'xor', maskComposite: 'exclude', padding: 3 }} />

        {/* Inner background glows */}
        <div className="absolute inset-0 pointer-events-none rounded-[18px]" style={{ background: `radial-gradient(circle at 30% 20%, ${rarity.glow.replace(/[\d.]+\)$/, '0.2)')} 0%, transparent 50%), radial-gradient(circle at 70% 80%, rgba(56,189,248,0.1) 0%, transparent 50%)` }} />
        <div className="absolute inset-0 pointer-events-none opacity-[0.03] rounded-[18px]" style={{ backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,1) 2px, rgba(255,255,255,1) 3px)' }} />
        <div className="absolute top-0 left-0 right-0 h-px anime-frame-shimmer pointer-events-none" />

        <div className="relative p-3 space-y-2.5">
          {/* ── Card header: BASIC badge + name + HP ── */}
          <div className="flex items-center gap-2">
            <div className="px-2 py-1 rounded text-white text-[10px] font-black tracking-widest font-anime" style={{ background: 'linear-gradient(90deg, #4c1d95, #6d28d9)', textShadow: '0 0 4px rgba(255,255,255,0.5)' }}>
              {rarity.label}
            </div>
            <div className="flex-1 text-center text-white text-lg font-black font-anime tracking-wide" style={{ textShadow: `0 0 12px ${rarity.glow}, 0 0 24px rgba(139,92,246,0.5)` }}>
              TIME SLAYER
            </div>
            <div className="flex items-center gap-1.5 flex-shrink-0">
              <span className="text-white/60 text-xs font-bold">HP</span>
              <span className="text-white text-xl font-black font-anime" style={{ textShadow: '0 0 10px rgba(255,255,255,0.5)' }}>{Math.min(120 + (level - 1) * 10, 999)}</span>
              <div className="w-5 h-5 rounded-full flex items-center justify-center" style={{ background: `${rarity.color}30`, border: `1.5px solid ${rarity.border}`, boxShadow: `0 0 6px ${rarity.glow}` }}>
                <div className="w-2.5 h-2.5 rounded-full" style={{ background: rarity.color }} />
              </div>
            </div>
          </div>

          {/* ── Character portrait ── */}
          <div
            className="relative overflow-hidden mx-1"
            style={{
              borderRadius: 14,
              height: 200,
              background: `linear-gradient(135deg, #4a1d96 0%, #581c87 50%, #6d28d9 100%)`,
              boxShadow: `inset 0 0 30px rgba(192,38,211,0.3), 0 0 20px ${rarity.glow}`,
            }}
          >
            {/* BG energy pattern */}
            <div className="absolute inset-0" style={{ background: `radial-gradient(circle at 50% 50%, ${rarity.glow.replace(/[\d.]+\)$/, '0.4)')} 0%, transparent 65%), repeating-linear-gradient(45deg, ${rarity.glow.replace(/[\d.]+\)$/, '0.08)')} 0px, transparent 2px, rgba(255,0,255,0.04) 4px, transparent 6px)` }} />

            {/* Top corner badges */}
            <div className="absolute top-2 left-2 flex gap-1.5 z-10">
              <div className="w-6 h-6 bg-black/70 border border-white/30 rounded flex items-center justify-center" style={{ backdropFilter: 'blur(4px)' }}>
                <div className="w-3 h-3 rounded-full" style={{ background: `${rarity.color}`, boxShadow: `0 0 6px ${rarity.glow}` }} />
              </div>
              <div className="w-6 h-6 bg-black/70 border border-white/30 rounded flex items-center justify-center" style={{ backdropFilter: 'blur(4px)' }}>
                <Star className="w-3 h-3" style={{ color: rarity.color }} />
              </div>
            </div>

            {/* Today XP badge top right */}
            <div className="absolute top-2 right-2 z-10 px-2 py-1 rounded-lg text-right" style={{ background: 'rgba(0,0,0,0.7)', border: `1px solid ${rarity.border}`, backdropFilter: 'blur(4px)' }}>
              <div className="text-[9px] font-anime text-white/40 leading-none">TODAY</div>
              <div className="text-sm font-black font-anime leading-none" style={{ color: rarity.color }}>{todayXp} XP</div>
            </div>

            {/* Streak badge */}
            {streak > 0 && (
              <div className="absolute bottom-2 left-2 z-10 flex items-center gap-1 px-2 py-1 rounded-lg" style={{ background: 'rgba(0,0,0,0.75)', border: '1px solid rgba(249,115,22,0.4)', backdropFilter: 'blur(4px)' }}>
                <Flame className="w-3 h-3 text-orange-400 animate-fire-dance" />
                <span className="text-orange-300 text-xs font-black font-anime">{streak}d</span>
              </div>
            )}

            {/* Anime character image */}
            <img
              src="/file_000000001838722fb68b68707976c600.png"
              alt="Hero Character"
              className={`absolute inset-0 w-full h-full object-cover object-top ${isSlashing ? 'anime-hero-slash' : 'anime-hero-float'}`}
              style={{ filter: cardGlowing ? `drop-shadow(0 0 20px ${rarity.color}) brightness(1.15)` : `drop-shadow(0 0 12px ${rarity.color}) brightness(1.05)`, transition: 'filter 0.4s ease', mixBlendMode: 'normal' }}
              draggable={false}
            />

            {/* Level-up overlay */}
            {showLevelUp && (
              <div className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none animate-level-flash">
                <div className="px-5 py-2 rounded-xl text-white font-black font-anime text-sm tracking-widest" style={{ background: `linear-gradient(135deg, ${rarity.color}, #ec4899, #facc15)`, boxShadow: `0 0 30px ${rarity.glow}` }}>
                  LEVEL UP! LV.{level}
                </div>
              </div>
            )}
          </div>

          {/* ── Type / Rarity bar ── */}
          <div
            className="flex items-center justify-between px-2.5 py-1.5 rounded-lg text-[10px] font-bold font-anime tracking-wider"
            style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.15)' }}
          >
            <span className="text-white/70">TYPE: NEON WARRIOR</span>
            <span className="text-white/50">|</span>
            <span style={{ color: rarity.color }}>RARITY: {rarity.label}</span>
            <span className="text-white/50">|</span>
            <div className="flex gap-0.5">
              {Array.from({ length: Math.min(6, RARITY_TIERS.findIndex(t => t.label === rarity.label) + 1) }).map((_, i) => (
                <span key={i} style={{ color: rarity.color, textShadow: `0 0 4px ${rarity.glow}`, fontSize: 8 }}>◆</span>
              ))}
              {Array.from({ length: Math.max(0, 6 - (RARITY_TIERS.findIndex(t => t.label === rarity.label) + 1)) }).map((_, i) => (
                <span key={i} className="text-white/20" style={{ fontSize: 8 }}>◆</span>
              ))}
            </div>
          </div>

          {/* ── Abilities ── */}
          <div className="space-y-1.5">
            {/* Ability 1: passive */}
            <div className="px-2.5 py-2 rounded-lg" style={{ background: 'rgba(0,0,0,0.5)', border: `1px solid ${rarity.border.replace(/[\d.]+\)$/, '0.35)')}` }}>
              <div className="flex items-center gap-2 mb-1">
                <span className="px-2 py-0.5 rounded text-white text-[9px] font-black tracking-widest" style={{ background: 'linear-gradient(90deg, #ec4899, #f43f5e)' }}>ABILITY</span>
                <span className="flex-1 text-white text-sm font-bold font-anime">Blade of Clarity</span>
                <div className="flex gap-0.5">
                  <div className="w-4 h-4 rounded-full" style={{ background: `${rarity.color}30`, border: `1px solid ${rarity.color}`, boxShadow: `0 0 4px ${rarity.glow}` }} />
                  <div className="w-4 h-4 rounded-full" style={{ background: `${rarity.color}30`, border: `1px solid ${rarity.color}`, boxShadow: `0 0 4px ${rarity.glow}` }} />
                </div>
              </div>
              <p className="text-white/60 text-[9px] leading-tight">Complete {Math.max(1, 10 - sessionCompletions)} more quests this session. Gain +{stats.focus} Focus.</p>
            </div>

            {/* Ability 2: attack with real XP */}
            <div className="px-2.5 py-2 rounded-lg" style={{ background: 'rgba(0,0,0,0.5)', border: `1px solid ${rarity.border.replace(/[\d.]+\)$/, '0.35)')}` }}>
              <div className="flex items-center gap-2 mb-1">
                <div className="flex gap-0.5">
                  {[1,2,3].map(i => <div key={i} className="w-4 h-4 rounded-full" style={{ background: `${rarity.color}30`, border: `1px solid ${rarity.color}` }} />)}
                </div>
                <span className="flex-1 text-white text-sm font-bold font-anime">Neon Slash</span>
                <span className="text-white text-lg font-black font-anime" style={{ textShadow: `0 0 8px ${rarity.glow}` }}>{stats.momentum + stats.focus}</span>
              </div>
              <p className="text-white/60 text-[9px] leading-tight">Deal {stats.momentum + stats.focus} damage. +{streak >= 3 ? Math.floor(streak * 5) : 0} bonus from streak.</p>
            </div>

            {/* Ability 3: power move with total XP */}
            <div className="px-2.5 py-2 rounded-lg" style={{ background: 'rgba(0,0,0,0.5)', border: `1px solid ${rarity.border.replace(/[\d.]+\)$/, '0.35)')}` }}>
              <div className="flex items-center gap-2 mb-1">
                <div className="flex gap-0.5">
                  {[1,2,3].map(i => <div key={i} className="w-4 h-4 rounded-full" style={{ background: `${rarity.color}30`, border: `1px solid ${rarity.color}` }} />)}
                </div>
                <span className="flex-1 text-white text-sm font-bold font-anime">Time Reclaimer</span>
                <span className="text-white text-lg font-black font-anime" style={{ textShadow: `0 0 8px ${rarity.glow}` }}>{Math.min(stats.discipline + stats.energy, 250)}</span>
              </div>
              <p className="text-white/60 text-[9px] leading-tight">Sacrifice 10 minutes. Earn +50 XP instantly. {totalQuestsCompleted >= 50 ? 'MASTERED.' : `${50 - totalQuestsCompleted} quests to master.`}</p>
            </div>
          </div>

          {/* ── Stats bar ── */}
          <div className="grid grid-cols-3 gap-2 px-1 py-2 rounded-lg text-[9px] font-bold font-anime tracking-widest" style={{ background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.12)' }}>
            <div className="flex items-center gap-1.5">
              <Zap className="w-3 h-3 text-yellow-400" />
              <span className="text-white/60">WEAK</span>
              <span className="text-white">x2</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Shield className="w-3 h-3 text-blue-400" />
              <span className="text-white/60">RESIST</span>
              <span className="text-white">-{Math.min(streak * 5, 50)}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-white/60">RETREAT</span>
              <div className="flex gap-0.5">
                {[1,2,3].map(i => (
                  <div key={i} className="w-2.5 h-2.5 rounded-full" style={{ background: i <= Math.max(1, 3 - Math.floor(streak / 3)) ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.2)' }} />
                ))}
              </div>
            </div>
          </div>

          {/* ── Footer ── */}
          <div className="flex items-end gap-2 px-1">
            {/* QR / XP progress mini */}
            <div className="flex flex-col gap-0.5 flex-shrink-0">
              <div className="grid grid-cols-8 gap-px p-1 rounded bg-black/80 border border-white/20" style={{ width: 40, height: 40 }}>
                {[1,0,0,1,1,0,1,0,0,1,0,0,0,1,0,1,0,0,1,1,0,0,1,0,1,0,0,1,0,0,0,0,0,1,0,0,1,0,1,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,1,0,0,0,0,1].map((b, i) => (
                  <div key={i} style={{ background: b ? '#fff' : '#000', borderRadius: 0.5 }} />
                ))}
              </div>
              <div className="text-[8px] font-anime text-white/40 text-center">LV.{String(level).padStart(2,'0')}</div>
            </div>

            {/* Lore text + XP bar */}
            <div className="flex-1 space-y-1">
              <p className="text-white/50 text-[9px] italic font-anime leading-tight">
                {streak >= 7 ? '"Seven days. The blade never rested."' : streak >= 3 ? '"Three days strong. The momentum builds."' : '"Distractions fear the blade. Time bends to the focused."'}
              </p>
              {/* XP level bar */}
              <div className="space-y-0.5">
                <div className="flex justify-between">
                  <span className="text-[8px] font-anime text-white/30">LVL PROGRESS</span>
                  <span className="text-[8px] font-anime" style={{ color: rarity.color }}>{xpInLevel}/100</span>
                </div>
                <div className="h-1 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.08)' }}>
                  <div className="h-full rounded-full transition-all duration-700" style={{ width: `${xpInLevel}%`, background: `linear-gradient(90deg, ${rarity.color}, #f472b6)`, boxShadow: `0 0 6px ${rarity.glow}` }} />
                </div>
              </div>
            </div>

            {/* Brand */}
            <div className="text-white font-black italic text-base tracking-wider font-anime flex-shrink-0" style={{ textShadow: `0 0 12px ${rarity.glow}` }}>
              Dastardly
            </div>
          </div>

          {/* Expand hint */}
          <div className="flex items-center justify-center gap-1.5 pb-0.5">
            <div className="h-px flex-1 opacity-20" style={{ background: `linear-gradient(90deg, transparent, ${rarity.color})` }} />
            <span className="text-white/20 text-[9px] font-anime tracking-widest">TAP TO {isExpanded ? 'COLLAPSE' : 'EXPAND'}</span>
            <ChevronDown className="w-3 h-3 text-white/20 transition-transform duration-300" style={{ transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)' }} />
            <div className="h-px flex-1 opacity-20" style={{ background: `linear-gradient(90deg, ${rarity.color}, transparent)` }} />
          </div>
        </div>

        {/* XP particles on top of card */}
        {xpParticles.map(p => (
          <div key={p.id} className="absolute animate-xp-float font-bold pointer-events-none z-30 font-anime" style={{ left: `${p.x}%`, top: `${p.y}%`, color: p.color, fontSize: p.amount > 20 ? '1rem' : '0.8rem', textShadow: `0 0 12px ${p.color}`, whiteSpace: 'nowrap' }}>
            +{p.amount} XP
          </div>
        ))}
      </button>

      {/* ── Expanded / Theater panel ───────────────────── */}
      <div
        className="overflow-hidden transition-all"
        style={{
          maxHeight: isExpanded ? (isTheater ? '3000px' : '1600px') : '0px',
          opacity: isExpanded ? 1 : 0,
          transitionDuration: isExpanded ? '600ms' : '250ms',
          transitionTimingFunction: isExpanded ? 'cubic-bezier(0.34,1.56,0.64,1)' : 'ease-in',
        }}
      >
        <div
          ref={cardRef}
          className="relative mt-2 rounded-2xl overflow-hidden"
          style={{
            background: 'linear-gradient(160deg, rgba(8,3,22,0.97) 0%, rgba(18,6,48,0.97) 50%, rgba(10,4,30,0.97) 100%)',
            border: `1.5px solid ${rarity.border}`,
            boxShadow: cardGlowing
              ? `0 0 ${40 * intensity}px ${rarity.glow}, 0 0 ${80 * intensity}px ${rarity.glow.replace(/[\d.]+\)$/, '0.3)')}, inset 0 1px 0 rgba(255,255,255,0.1)`
              : `0 0 20px ${rarity.glow.replace(/[\d.]+\)$/, '0.4)')}, inset 0 1px 0 rgba(255,255,255,0.06)`,
            transition: 'box-shadow 0.4s ease',
          }}
        >
          <CornerAccents />
          <div className="absolute top-0 left-0 right-0 h-px anime-frame-shimmer pointer-events-none" />
          <div className="absolute inset-0 pointer-events-none opacity-[0.03]" style={{ backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,1) 2px, rgba(255,255,255,1) 3px)' }} />
          <div className="absolute inset-0 pointer-events-none" style={{ background: `radial-gradient(ellipse at 50% 0%, ${rarity.bg} 0%, transparent 70%)` }} />

          {/* Combo flash overlay */}
          {showComboFlash && (
            <div className="absolute inset-0 z-50 pointer-events-none animate-fade-in" style={{ background: 'radial-gradient(ellipse at center, rgba(250,204,21,0.15) 0%, transparent 70%)' }} />
          )}

          {/* Energy orbs */}
          {energyOrbs.map(orb => (
            <div
              key={orb.id}
              className="absolute rounded-full pointer-events-none animate-energy-orb"
              style={{ left: `${orb.x}%`, top: `${orb.y}%`, width: orb.size, height: orb.size, background: orb.color, boxShadow: `0 0 ${orb.size * 2}px ${orb.color}`, ['--tx' as string]: `${orb.tx - orb.x}%`, ['--ty' as string]: `${orb.ty - orb.y}%` }}
            />
          ))}

          {/* XP particles */}
          {xpParticles.map(p => (
            <div
              key={p.id}
              className="absolute animate-xp-float font-bold pointer-events-none z-30 font-anime"
              style={{ left: `${p.x}%`, top: `${p.y}%`, color: p.color, fontSize: p.amount > 20 ? '1rem' : '0.8rem', textShadow: `0 0 12px ${p.color}, 0 0 24px ${p.color}`, whiteSpace: 'nowrap' }}
            >
              +{p.amount} XP
            </div>
          ))}

          {/* Level-up banner */}
          {showLevelUp && (
            <div className="absolute inset-x-0 top-4 flex justify-center z-40 pointer-events-none animate-level-flash">
              <div
                className="px-6 py-2 rounded-2xl text-white font-bold font-anime text-sm tracking-widest"
                style={{ background: `linear-gradient(135deg, ${rarity.color}, #ec4899, #facc15)`, boxShadow: `0 0 40px ${rarity.glow}, 0 0 80px rgba(250,204,21,0.4)`, letterSpacing: '0.25em' }}
              >
                LEVEL UP! LV.{level}
              </div>
            </div>
          )}

          <div className="p-4 sm:p-5 space-y-5">

            {/* ── Portrait + Identity ──────────────────── */}
            <div className="flex gap-4 items-start">
              {/* Portrait */}
              <div
                className="relative flex-shrink-0 rounded-xl overflow-hidden"
                style={{ width: isTheater ? 120 : 100, height: isTheater ? 140 : 120, border: `2px solid ${rarity.border}`, boxShadow: `0 0 20px ${rarity.glow}, 0 0 40px ${rarity.glow.replace(/[\d.]+\)$/, '0.25)')}`, transition: 'width 0.4s ease, height 0.4s ease' }}
              >
                <img
                  src="/87870cd8-4757-42cd-8794-3cec5b1bb6e0.png"
                  alt="Hero"
                  className={`w-full h-full object-cover object-top ${isSlashing ? 'anime-hero-slash' : 'anime-hero-float'}`}
                  style={{ filter: cardGlowing ? `drop-shadow(0 0 20px ${rarity.color}) brightness(1.2)` : `drop-shadow(0 0 10px ${rarity.color}) brightness(1.05)`, transition: 'filter 0.4s ease' }}
                  draggable={false}
                />
                {streak >= 2 && (
                  <div className="absolute top-1 right-1 w-7 h-7 rounded-lg flex flex-col items-center justify-center animate-combo-pop" style={{ background: 'linear-gradient(135deg, #f97316, #dc2626)', boxShadow: '0 0 10px rgba(249,115,22,0.8)' }}>
                    <span className="text-[8px] leading-none">🔥</span>
                    <span className="text-white text-[9px] font-bold leading-none font-anime">{streak}</span>
                  </div>
                )}
              </div>

              <div className="flex-1 min-w-0 space-y-2.5">
                <div>
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className="text-xs font-bold font-anime tracking-widest px-2.5 py-1 rounded-full" style={{ color: rarity.color, background: `${rarity.color}20`, border: `1px solid ${rarity.border}`, textShadow: `0 0 10px ${rarity.color}`, boxShadow: `0 0 12px ${rarity.glow}` }}>
                      ◆ {rarity.label}
                    </span>
                    {lastXpMultiplier > 1 && (
                      <span className="text-[9px] font-bold font-anime tracking-wider px-2 py-0.5 rounded-full" style={{ color: '#fb923c', background: 'rgba(249,115,22,0.15)', border: '1px solid rgba(249,115,22,0.35)', textShadow: '0 0 8px rgba(249,115,22,0.8)' }}>
                        {lastXpMultiplier}× XP
                      </span>
                    )}
                  </div>
                  <div className="text-white font-bold font-anime text-lg tracking-wide leading-tight">TIME SLAYER</div>
                  <div className="text-white/40 text-xs font-anime tracking-widest">LEVEL {level} · {totalXp} TOTAL XP</div>
                </div>

                {/* XP progress */}
                <div className="space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="text-white/50 text-[10px] font-anime tracking-widest">LVL PROGRESS</span>
                    <span className="font-anime text-xs" style={{ color: rarity.color }}>{xpInLevel}/100</span>
                  </div>
                  <div className="relative h-2 rounded-full overflow-visible" style={{ background: 'rgba(255,255,255,0.07)' }}>
                    <div className="absolute inset-y-0 left-0 rounded-full transition-all duration-700" style={{ width: `${xpInLevel}%`, background: `linear-gradient(90deg, ${rarity.color}, #f472b6)`, boxShadow: `0 0 10px ${rarity.glow}, 0 0 20px ${rarity.glow}` }} />
                    <div className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full animate-pulse transition-all duration-700" style={{ left: `calc(${xpInLevel}% - 6px)`, background: rarity.color, boxShadow: `0 0 8px ${rarity.glow}, 0 0 16px ${rarity.glow}` }} />
                  </div>
                  <div className="text-white/30 text-[9px] font-anime">{100 - xpInLevel} XP TO NEXT LEVEL</div>
                </div>

                {/* Key stats row */}
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { icon: <Trophy className="w-3 h-3 text-yellow-400" />, val: totalXp,               label: 'TOTAL XP',  bg: 'rgba(250,204,21,0.08)', border: 'rgba(250,204,21,0.15)', color: 'text-yellow-300' },
                    { icon: <Flame  className="w-3 h-3 text-orange-400 animate-fire-dance" />, val: streak, label: 'STREAK',   bg: 'rgba(249,115,22,0.08)', border: 'rgba(249,115,22,0.15)', color: 'text-orange-300' },
                    { icon: <Star   className="w-3 h-3 text-cyan-400" />,   val: totalQuestsCompleted,   label: 'QUESTS',    bg: 'rgba(56,189,248,0.08)',  border: 'rgba(56,189,248,0.15)',  color: 'text-cyan-300' },
                  ].map(s => (
                    <div key={s.label} className="flex flex-col items-center gap-0.5 px-1.5 py-1.5 rounded-lg" style={{ background: s.bg, border: `1px solid ${s.border}` }}>
                      {s.icon}
                      <span className={`${s.color} text-xs font-bold font-anime leading-none`}>{s.val}</span>
                      <span className="text-white/25 text-[7px] font-anime tracking-wider">{s.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <Divider />

            {/* ── Today vs Average ────────────────────── */}
            <TodayVsAverage />

            {/* Combo indicator */}
            {sessionCompletions >= 2 && (
              <div className="flex items-center justify-between px-3 py-2 rounded-xl" style={{ background: 'rgba(250,204,21,0.06)', border: '1px solid rgba(250,204,21,0.2)' }}>
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-yellow-400 animate-pulse" />
                  <span className="text-yellow-300 text-xs font-bold font-anime tracking-wider">{sessionCompletions}x COMBO</span>
                </div>
                <span className="text-yellow-400/60 text-[9px] font-anime">{sessionCompletions >= 5 ? '+20 BONUS XP' : sessionCompletions >= 3 ? '+10 BONUS XP' : 'KEEP GOING...'}</span>
              </div>
            )}

            <Divider />

            {/* ── Power Stats ──────────────────────────── */}
            <div className="space-y-2.5">
              <SectionLabel>POWER STATS</SectionLabel>
              {(Object.entries(stats) as [keyof typeof stats, number][]).map(([key, value]) => (
                <StatBar key={key} label={key} value={value} cfg={STAT_CFG[key]} />
              ))}
            </div>

            <Divider />

            {/* ── Arsenal ──────────────────────────────── */}
            <Arsenal />

            <Divider />

            {/* ── Time Killers ─────────────────────────── */}
            <div className="space-y-2">
              <SectionLabel>TIME KILLERS DEFEATED</SectionLabel>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { icon: '💀', name: 'Procrastination', count: Math.floor(totalQuestsCompleted * 0.4) },
                  { icon: '🧟', name: 'Distraction',     count: Math.floor(totalQuestsCompleted * 0.35) },
                  { icon: '👹', name: 'Time Waster',     count: Math.floor(totalQuestsCompleted * 0.25) },
                ].map(e => (
                  <div key={e.name} className="p-2.5 rounded-xl text-center" style={{ background: 'rgba(255,255,255,0.03)', border: `1px solid ${rarity.border.replace(/[\d.]+\)$/, '0.2)')}` }}>
                    <div className="text-2xl mb-1">{e.icon}</div>
                    <div className="text-white font-bold font-anime text-sm">{e.count}</div>
                    <div className="text-white/30 text-[8px] font-anime tracking-wider">{e.name.toUpperCase()}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* ── Theater-only sections ─────────────────── */}
            {isTheater && (
              <>
                <Divider />

                {/* Weekly XP chart */}
                <div className="space-y-2.5">
                  <SectionLabel>WEEKLY XP CHART</SectionLabel>
                  <WeeklyChart />
                </div>

                <Divider />

                {/* Category breakdown */}
                <div className="space-y-2.5">
                  <SectionLabel>CATEGORY BREAKDOWN (7 DAYS)</SectionLabel>
                  <CategoryBreakdown />
                </div>

                <Divider />

                {/* Best streak + detailed history */}
                <div className="space-y-2.5">
                  <SectionLabel>RECORDS</SectionLabel>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { label: 'BEST STREAK', value: `${bestStreak}d`, icon: <Flame className="w-4 h-4 text-orange-400 animate-fire-dance" />, color: '#fb923c', bg: 'rgba(249,115,22,0.08)', border: 'rgba(249,115,22,0.2)' },
                      { label: 'CURRENT STREAK', value: `${streak}d`, icon: <Flame className="w-4 h-4 text-red-400" />, color: '#f87171', bg: 'rgba(248,113,113,0.08)', border: 'rgba(248,113,113,0.2)' },
                      { label: 'TOTAL QUESTS', value: totalQuestsCompleted.toString(), icon: <Star className="w-4 h-4 text-cyan-400" />, color: '#38bdf8', bg: 'rgba(56,189,248,0.08)', border: 'rgba(56,189,248,0.2)' },
                      { label: 'TOTAL XP', value: totalXp.toString(), icon: <Trophy className="w-4 h-4 text-yellow-400" />, color: '#facc15', bg: 'rgba(250,204,21,0.08)', border: 'rgba(250,204,21,0.2)' },
                    ].map(r => (
                      <div key={r.label} className="p-3 rounded-xl flex items-center gap-2.5" style={{ background: r.bg, border: `1px solid ${r.border}` }}>
                        {r.icon}
                        <div>
                          <div className="text-white/30 text-[9px] font-anime tracking-widest">{r.label}</div>
                          <div className="font-bold font-anime text-base leading-tight" style={{ color: r.color }}>{r.value}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* ── Next rarity ───────────────────────────── */}
            {nextRarity && (
              <>
                <Divider />
                <div className="p-3 rounded-xl flex items-center gap-3" style={{ background: `${nextRarity.color}08`, border: `1px solid ${nextRarity.border.replace(/[\d.]+\)$/, '0.2)')}` }}>
                  <Sword className="w-4 h-4 flex-shrink-0" style={{ color: nextRarity.color }} />
                  <div className="min-w-0 flex-1">
                    <div className="text-white/50 text-[10px] font-anime tracking-widest">NEXT EVOLUTION</div>
                    <div className="text-white/40 text-xs">{nextRarity.label} at {nextRarity.minXp} XP</div>
                    <div className="mt-1.5 h-1 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.07)' }}>
                      <div className="h-full rounded-full transition-all duration-700" style={{ width: `${Math.min((totalXp / nextRarity.minXp) * 100, 100)}%`, background: `linear-gradient(90deg, ${rarity.color}, ${nextRarity.color})`, boxShadow: `0 0 6px ${nextRarity.glow}` }} />
                    </div>
                  </div>
                  <div className="ml-auto flex-shrink-0 text-xs font-bold font-anime px-2 py-1 rounded-lg" style={{ color: nextRarity.color, background: `${nextRarity.color}15`, border: `1px solid ${nextRarity.border}` }}>
                    {nextRarity.minXp - totalXp} XP
                  </div>
                </div>
              </>
            )}

            {/* Size mode toggle row */}
            <div className="flex items-center justify-center gap-2 pt-1">
              {(['collapsed', 'expanded', 'theater'] as SizeMode[]).map(mode => (
                <button
                  key={mode}
                  onClick={() => setSizeMode(mode)}
                  className="px-3 py-1 rounded-lg text-[9px] font-anime tracking-widest transition-all duration-200 hover:scale-105 active:scale-95"
                  style={{
                    background: sizeMode === mode ? `${rarity.color}20` : 'rgba(255,255,255,0.04)',
                    border: `1px solid ${sizeMode === mode ? rarity.border : 'rgba(255,255,255,0.08)'}`,
                    color: sizeMode === mode ? rarity.color : 'rgba(255,255,255,0.3)',
                    boxShadow: sizeMode === mode ? `0 0 8px ${rarity.glow}` : 'none',
                  }}
                >
                  {mode === 'collapsed' ? 'HIDE' : mode === 'expanded' ? 'COMPACT' : 'THEATER'}
                </button>
              ))}
            </div>

          </div>

          <div className="absolute bottom-0 left-0 right-0 h-px anime-frame-shimmer pointer-events-none" style={{ animationDelay: '1.5s' }} />
        </div>
      </div>
    </div>
  );
}
