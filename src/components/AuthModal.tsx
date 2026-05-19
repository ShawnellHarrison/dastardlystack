import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Mail, Lock, User, Sparkles, Zap, Trophy, Flame, Gift, BookOpen, ShoppingCart, FolderKanban } from 'lucide-react';

interface Orb {
  id: number;
  x: number;
  y: number;
  size: number;
  color: string;
  duration: number;
  delay: number;
  label: string;
}

const ORB_COLORS = [
  { bg: 'rgba(192,38,211,0.9)', shadow: '0 0 20px rgba(192,38,211,0.8), 0 0 40px rgba(192,38,211,0.4)', text: '+50 XP' },
  { bg: 'rgba(56,189,248,0.9)', shadow: '0 0 20px rgba(56,189,248,0.8), 0 0 40px rgba(56,189,248,0.4)', text: 'LEVEL UP!' },
  { bg: 'rgba(250,204,21,0.9)', shadow: '0 0 20px rgba(250,204,21,0.8), 0 0 40px rgba(250,204,21,0.4)', text: '+100 XP' },
  { bg: 'rgba(249,115,22,0.9)', shadow: '0 0 20px rgba(249,115,22,0.8), 0 0 40px rgba(249,115,22,0.4)', text: '7 DAY STREAK' },
  { bg: 'rgba(52,211,153,0.9)', shadow: '0 0 20px rgba(52,211,153,0.8), 0 0 40px rgba(52,211,153,0.4)', text: 'QUEST DONE' },
  { bg: 'rgba(236,72,153,0.9)', shadow: '0 0 20px rgba(236,72,153,0.8), 0 0 40px rgba(236,72,153,0.4)', text: '+200 XP' },
];

function FloatingOrbs() {
  const orbs = useRef<Orb[]>(
    Array.from({ length: 12 }, (_, i) => {
      const c = ORB_COLORS[i % ORB_COLORS.length];
      return {
        id: i,
        x: 5 + Math.random() * 90,
        y: 5 + Math.random() * 90,
        size: 28 + Math.floor(Math.random() * 24),
        color: c.bg,
        duration: 6 + Math.random() * 8,
        delay: Math.random() * 5,
        label: c.text,
      };
    })
  ).current;

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {orbs.map((orb) => (
        <div
          key={orb.id}
          className="absolute rounded-full flex items-center justify-center"
          style={{
            left: `${orb.x}%`,
            top: `${orb.y}%`,
            width: orb.size,
            height: orb.size,
            background: orb.color,
            boxShadow: ORB_COLORS[orb.id % ORB_COLORS.length].shadow,
            animation: `float ${orb.duration}s ease-in-out ${orb.delay}s infinite`,
            opacity: 0.7,
          }}
        />
      ))}
    </div>
  );
}

const FEATURES = [
  { icon: <Sparkles className="w-4 h-4" />, label: 'Quest Tracking', color: 'from-cyan-400 to-blue-400' },
  { icon: <Trophy className="w-4 h-4" />, label: 'Level Up', color: 'from-yellow-400 to-orange-400' },
  { icon: <Flame className="w-4 h-4" />, label: 'Streaks', color: 'from-orange-400 to-red-400' },
  { icon: <Gift className="w-4 h-4" />, label: 'Treats', color: 'from-pink-400 to-rose-400' },
  { icon: <BookOpen className="w-4 h-4" />, label: 'Writing', color: 'from-fuchsia-400 to-pink-400' },
  { icon: <ShoppingCart className="w-4 h-4" />, label: 'Shopping', color: 'from-amber-400 to-yellow-400' },
  { icon: <FolderKanban className="w-4 h-4" />, label: 'Projects', color: 'from-emerald-400 to-teal-400' },
  { icon: <Zap className="w-4 h-4" />, label: 'XP Rewards', color: 'from-blue-400 to-cyan-400' },
];

export function AuthModal() {
  const navigate = useNavigate();
  const [isSignUp, setIsSignUp] = useState(false);
  const [useMagicLink, setUseMagicLink] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [magicLinkSent, setMagicLinkSent] = useState(false);
  const [showAuthForm, setShowAuthForm] = useState(false);
  const [xpPop, setXpPop] = useState(false);
  const { signIn, signUp, signInWithMagicLink, signInAnonymously } = useAuth();

  useEffect(() => {
    const t = setInterval(() => setXpPop(v => !v), 2200);
    return () => clearInterval(t);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    setMagicLinkSent(false);

    try {
      if (useMagicLink) {
        const { error } = await signInWithMagicLink(email);
        if (error) throw error;
        setMagicLinkSent(true);
      } else if (isSignUp) {
        const { error } = await signUp(email, password, fullName);
        if (error) throw error;
      } else {
        const { error } = await signIn(email, password);
        if (error) throw error;
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleAnonymousSignIn = async () => {
    setError('');
    setLoading(true);
    try {
      const { error } = await signInAnonymously();
      if (error) throw error;
    } catch (err: any) {
      setError(err.message || 'Failed to continue as guest');
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" style={{ background: 'radial-gradient(ellipse at 30% 20%, rgba(192,38,211,0.25) 0%, transparent 50%), radial-gradient(ellipse at 70% 80%, rgba(56,189,248,0.2) 0%, transparent 50%), linear-gradient(160deg, #0a0318 0%, #0f0628 40%, #060d1f 100%)' }}>

      {/* Animated grid lines */}
      <div className="absolute inset-0 pointer-events-none opacity-10" style={{ backgroundImage: 'linear-gradient(rgba(192,38,211,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(192,38,211,0.5) 1px, transparent 1px)', backgroundSize: '60px 60px' }} />

      {/* Floating XP orbs */}
      <FloatingOrbs />

      {/* Top scanline shimmer */}
      <div className="absolute top-0 left-0 right-0 h-px" style={{ background: 'linear-gradient(90deg, transparent, rgba(192,38,211,0.8), rgba(56,189,248,0.8), transparent)', animation: 'frame-shimmer 3s linear infinite' }} />

      {/* Floating anime character — right side on desktop, bottom-right on mobile */}
      <div
        className="fixed bottom-0 right-0 pointer-events-none z-10 select-none"
        style={{ animation: 'float 6s ease-in-out infinite' }}
      >
        {/* Glow aura behind character */}
        <div className="absolute inset-x-0 bottom-0 h-40 pointer-events-none" style={{ background: 'radial-gradient(ellipse at 50% 100%, rgba(192,38,211,0.35) 0%, rgba(56,189,248,0.2) 40%, transparent 70%)', filter: 'blur(20px)' }} />
        <img
          src="/file_000000001838722fb68b68707976c600.png"
          alt=""
          className="relative anime-hero-float"
          style={{
            width: 'clamp(180px, 28vw, 340px)',
            height: 'auto',
            objectFit: 'contain',
            objectPosition: 'top',
            filter: 'drop-shadow(0 0 24px rgba(192,38,211,0.7)) drop-shadow(0 0 48px rgba(56,189,248,0.4)) brightness(1.05)',
            maskImage: 'linear-gradient(to top, transparent 0%, black 12%)',
            WebkitMaskImage: 'linear-gradient(to top, transparent 0%, black 12%)',
          }}
          draggable={false}
        />
      </div>

      <div className="relative min-h-screen flex flex-col items-center justify-center p-4 py-12">

        {!showAuthForm && !magicLinkSent ? (
          /* ── Landing view ── */
          <div className="w-full max-w-lg animate-slide-in">

            {/* Hero badge */}
            <div className="flex justify-center mb-6">
              <div className="relative">
                <div className="absolute inset-0 rounded-3xl blur-2xl opacity-90 animate-pulse" style={{ background: 'linear-gradient(135deg, rgba(192,38,211,0.8), rgba(56,189,248,0.6))' }} />
                <div className="relative p-5 rounded-3xl shadow-2xl" style={{ background: 'linear-gradient(135deg, #c026d3, #0ea5e9)', boxShadow: '0 0 40px rgba(192,38,211,0.6), 0 0 80px rgba(56,189,248,0.3)' }}>
                  <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center backdrop-blur-sm border border-white/20">
                    <span className="text-4xl font-black text-white" style={{ fontFamily: 'system-ui', textShadow: '0 0 20px rgba(255,255,255,0.8)' }}>D</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Title */}
            <div className="text-center mb-3">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full mb-4 text-xs font-bold tracking-widest" style={{ background: 'rgba(192,38,211,0.15)', border: '1px solid rgba(192,38,211,0.4)', color: 'rgba(240,171,252,1)' }}>
                <Sparkles className="w-3 h-3" />
                GAMIFIED PRODUCTIVITY
                <Sparkles className="w-3 h-3" />
              </div>
              <h1 className="text-5xl sm:text-6xl font-black text-white leading-none tracking-tight mb-4" style={{ textShadow: '0 0 40px rgba(192,38,211,0.5), 0 0 80px rgba(56,189,248,0.3)', fontFamily: 'system-ui' }}>
                DASTARDLY
              </h1>
              <p className="text-white/80 text-lg font-medium mb-1">Turn Your Life Into an Epic Quest</p>
              <p className="text-white/50 text-sm">Complete tasks. Earn XP. Level up. Unlock rewards.</p>
            </div>

            {/* Feature pills */}
            <div className="flex flex-wrap justify-center gap-2 mb-8">
              {FEATURES.map((f) => (
                <div
                  key={f.label}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-white text-xs font-semibold"
                  style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', backdropFilter: 'blur(10px)' }}
                >
                  <span className={`bg-gradient-to-r ${f.color} bg-clip-text text-transparent`}>{f.icon}</span>
                  <span className="text-white/80">{f.label}</span>
                </div>
              ))}
            </div>

            {/* XP counter demo */}
            <div className="flex justify-center gap-4 mb-8">
              {[
                { label: 'XP EARNED', value: '∞', color: '#38bdf8', glow: 'rgba(56,189,248,0.6)' },
                { label: 'QUESTS', value: '365', color: '#facc15', glow: 'rgba(250,204,21,0.6)' },
                { label: 'STREAKS', value: '30+', color: '#f97316', glow: 'rgba(249,115,22,0.6)' },
              ].map((stat) => (
                <div key={stat.label} className="flex flex-col items-center px-5 py-3 rounded-2xl" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                  <span className="text-2xl font-black" style={{ color: stat.color, textShadow: `0 0 12px ${stat.glow}` }}>{stat.value}</span>
                  <span className="text-white/40 text-xs tracking-widest mt-0.5">{stat.label}</span>
                </div>
              ))}
            </div>

            {/* CTA panel */}
            <div
              className="rounded-3xl p-6 space-y-4"
              style={{
                background: 'rgba(15,6,40,0.7)',
                backdropFilter: 'blur(24px)',
                border: '1px solid rgba(192,38,211,0.3)',
                boxShadow: '0 0 40px rgba(192,38,211,0.1), inset 0 1px 0 rgba(255,255,255,0.05)',
              }}
            >
              {/* Start Quest CTA */}
              <button
                onClick={handleAnonymousSignIn}
                disabled={loading}
                className="relative w-full py-5 px-6 rounded-2xl font-black text-xl text-white transition-all duration-200 hover:scale-[1.02] active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed overflow-hidden group"
                style={{
                  background: 'linear-gradient(135deg, #c026d3 0%, #7c3aed 40%, #0ea5e9 100%)',
                  boxShadow: '0 0 30px rgba(192,38,211,0.5), 0 0 60px rgba(56,189,248,0.2), 0 8px 32px rgba(0,0,0,0.4)',
                }}
              >
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200" style={{ background: 'linear-gradient(135deg, #d946ef 0%, #8b5cf6 40%, #38bdf8 100%)' }} />
                <div className="absolute top-0 left-0 right-0 h-px" style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.6), transparent)' }} />
                <span className="relative z-10 flex items-center justify-center gap-3">
                  {loading ? (
                    <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      <Sparkles className="w-6 h-6" strokeWidth={2.5} />
                      <span>START QUEST</span>
                      <Sparkles className="w-6 h-6" strokeWidth={2.5} />
                    </>
                  )}
                </span>
              </button>

              <p className="text-center text-white/40 text-xs tracking-wide">No account needed — jump right in</p>

              {/* Divider */}
              <div className="relative flex items-center gap-3">
                <div className="flex-1 h-px" style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.12))' }} />
                <span className="text-white/30 text-xs tracking-widest font-medium">OR</span>
                <div className="flex-1 h-px" style={{ background: 'linear-gradient(90deg, rgba(255,255,255,0.12), transparent)' }} />
              </div>

              {/* Sign in link */}
              <button
                onClick={() => navigate('/signin')}
                className="w-full py-3.5 px-6 rounded-2xl font-semibold text-sm text-white/80 transition-all duration-200 hover:text-white hover:scale-[1.01] active:scale-95"
                style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.12)' }}
              >
                Sign In / Create Account
              </button>
            </div>

            {error && (
              <div className="mt-4 p-4 rounded-2xl text-center" style={{ background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)' }}>
                <p className="text-red-300 text-sm">{error}</p>
              </div>
            )}
          </div>

        ) : magicLinkSent ? (
          /* ── Magic link sent ── */
          <div className="w-full max-w-md animate-slide-in">
            <div className="rounded-3xl p-10 text-center space-y-6" style={{ background: 'rgba(15,6,40,0.8)', backdropFilter: 'blur(24px)', border: '1px solid rgba(192,38,211,0.3)' }}>
              <div className="w-20 h-20 mx-auto rounded-full flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #10b981, #06b6d4)', boxShadow: '0 0 30px rgba(16,185,129,0.5)' }}>
                <Mail className="w-10 h-10 text-white" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-white mb-3">Check Your Email</h3>
                <p className="text-white/70">Magic link sent to <span className="text-emerald-300 font-semibold">{email}</span></p>
                <p className="text-white/40 text-sm mt-2">Click the link to sign in</p>
              </div>
              <button
                onClick={() => { setMagicLinkSent(false); setEmail(''); setShowAuthForm(false); }}
                className="text-fuchsia-300 hover:text-fuchsia-200 font-medium transition-colors text-sm"
              >
                Back to Start
              </button>
            </div>
          </div>

        ) : (
          /* ── Auth form ── */
          <div className="w-full max-w-md animate-slide-in">
            <div className="text-center mb-6">
              <h2 className="text-3xl font-black text-white mb-1" style={{ textShadow: '0 0 20px rgba(192,38,211,0.4)' }}>DASTARDLY</h2>
              <p className="text-white/50 text-sm">Save your progress, sync across devices</p>
            </div>

            <div
              className="rounded-3xl p-7 space-y-5"
              style={{
                background: 'rgba(15,6,40,0.85)',
                backdropFilter: 'blur(24px)',
                border: '1px solid rgba(192,38,211,0.3)',
                boxShadow: '0 0 40px rgba(192,38,211,0.1)',
              }}
            >
              {/* Tab switcher */}
              <div className="flex gap-2 p-1.5 rounded-2xl" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                {[
                  { label: 'Magic Link', key: 'magic' },
                  { label: 'Sign In', key: 'signin' },
                  { label: 'Sign Up', key: 'signup' },
                ].map(({ label, key }) => {
                  const active = key === 'magic' ? useMagicLink : key === 'signin' ? !useMagicLink && !isSignUp : !useMagicLink && isSignUp;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        if (key === 'magic') { setUseMagicLink(true); setIsSignUp(false); }
                        else if (key === 'signin') { setUseMagicLink(false); setIsSignUp(false); }
                        else { setUseMagicLink(false); setIsSignUp(true); }
                      }}
                      className={`flex-1 py-2.5 px-2 rounded-xl font-semibold text-sm transition-all duration-200 ${active ? 'text-white scale-105' : 'text-white/50 hover:text-white/80'}`}
                      style={active ? { background: 'linear-gradient(135deg, #c026d3, #0ea5e9)', boxShadow: '0 0 16px rgba(192,38,211,0.4)' } : {}}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>

              {useMagicLink && (
                <div className="flex items-center gap-2 px-4 py-3 rounded-xl text-sm" style={{ background: 'rgba(192,38,211,0.1)', border: '1px solid rgba(192,38,211,0.2)' }}>
                  <Zap className="w-4 h-4 text-fuchsia-300 flex-shrink-0" />
                  <span className="text-fuchsia-200/80">No password needed — we'll email you a link</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                {!useMagicLink && isSignUp && (
                  <div>
                    <label className="block text-xs font-semibold text-white/60 mb-2 ml-1 tracking-wider uppercase">Full Name</label>
                    <div className="relative">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-fuchsia-400" />
                      <input
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full pl-11 pr-4 py-3.5 rounded-xl text-white placeholder-white/30 text-sm outline-none transition-all"
                        style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)' }}
                        placeholder="Your name"
                        onFocus={(e) => (e.target.style.border = '1px solid rgba(192,38,211,0.6)')}
                        onBlur={(e) => (e.target.style.border = '1px solid rgba(255,255,255,0.12)')}
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-white/60 mb-2 ml-1 tracking-wider uppercase">Email</label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-fuchsia-400" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="w-full pl-11 pr-4 py-3.5 rounded-xl text-white placeholder-white/30 text-sm outline-none transition-all"
                      style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)' }}
                      placeholder="you@example.com"
                      onFocus={(e) => (e.target.style.border = '1px solid rgba(192,38,211,0.6)')}
                      onBlur={(e) => (e.target.style.border = '1px solid rgba(255,255,255,0.12)')}
                    />
                  </div>
                </div>

                {!useMagicLink && (
                  <div>
                    <label className="block text-xs font-semibold text-white/60 mb-2 ml-1 tracking-wider uppercase">Password</label>
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-fuchsia-400" />
                      <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        minLength={6}
                        className="w-full pl-11 pr-4 py-3.5 rounded-xl text-white placeholder-white/30 text-sm outline-none transition-all"
                        style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)' }}
                        placeholder="••••••••"
                        onFocus={(e) => (e.target.style.border = '1px solid rgba(192,38,211,0.6)')}
                        onBlur={(e) => (e.target.style.border = '1px solid rgba(255,255,255,0.12)')}
                      />
                    </div>
                  </div>
                )}

                {error && (
                  <div className="p-3 rounded-xl" style={{ background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)' }}>
                    <p className="text-red-300 text-sm">{error}</p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-4 rounded-2xl font-bold text-white transition-all duration-200 hover:scale-[1.02] active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{ background: 'linear-gradient(135deg, #c026d3, #7c3aed, #0ea5e9)', boxShadow: '0 0 24px rgba(192,38,211,0.4)' }}
                >
                  {loading ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mx-auto" />
                  ) : useMagicLink ? (
                    <span className="flex items-center justify-center gap-2"><Zap className="w-4 h-4" /> Send Magic Link</span>
                  ) : isSignUp ? 'Create Account' : 'Sign In'}
                </button>
              </form>

              <button
                onClick={() => setShowAuthForm(false)}
                className="w-full text-white/30 hover:text-white/60 text-sm transition-colors pt-1"
              >
                Back
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
