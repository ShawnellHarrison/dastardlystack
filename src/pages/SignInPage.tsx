import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Mail, Lock, User, Zap, ArrowLeft } from 'lucide-react';
import { DastardlyLogo } from '../components/DastardlyLogo';

export function SignInPage() {
  const navigate = useNavigate();
  const [isSignUp, setIsSignUp] = useState(false);
  const [useMagicLink, setUseMagicLink] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [magicLinkSent, setMagicLinkSent] = useState(false);
  const { signIn, signUp, signInWithMagicLink, user } = useAuth();

  useEffect(() => {
    if (user) {
      navigate('/');
    }
  }, [user, navigate]);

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

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-600 via-purple-600 to-pink-500 flex items-center justify-center p-4">
      <div className="w-full max-w-md relative">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 rounded-[2.5rem] blur-3xl opacity-50 animate-pulse"></div>

        <div className="relative">
          <div className="text-center mb-8 animate-slide-in">
            <DastardlyLogo />
          </div>

          <div className="relative glass-panel backdrop-blur-2xl rounded-3xl shadow-2xl p-8 border-2 border-white/30 glow-strong animate-slide-in">
            {magicLinkSent ? (
              <div className="text-center space-y-6 py-8">
                <div className="w-20 h-20 mx-auto bg-gradient-to-br from-emerald-400 to-cyan-400 rounded-full flex items-center justify-center glow-icon">
                  <Mail className="w-10 h-10 text-white" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-white mb-3">Check Your Email</h3>
                  <p className="text-white/80 text-lg">
                    We sent a magic link to <span className="font-semibold text-emerald-300">{email}</span>
                  </p>
                  <p className="text-white/60 text-sm mt-3">
                    Click the link in the email to sign in
                  </p>
                </div>
                <button
                  onClick={() => {
                    setMagicLinkSent(false);
                    setEmail('');
                  }}
                  className="text-emerald-300 hover:text-emerald-200 font-medium transition-colors"
                >
                  Back
                </button>
              </div>
            ) : (
              <>
                <div className="flex gap-3 mb-6 p-1.5 bg-white/5 rounded-2xl backdrop-blur-sm">
                  <button
                    type="button"
                    onClick={() => {
                      setUseMagicLink(true);
                      setIsSignUp(false);
                    }}
                    className={`flex-1 py-3 px-4 rounded-xl font-semibold transition-all duration-300 flex items-center justify-center gap-2 ${
                      useMagicLink
                        ? 'bg-gradient-to-r from-emerald-500 to-cyan-500 text-white shadow-xl scale-105 glow-button'
                        : 'bg-transparent text-white/70 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    <Zap className="w-4 h-4" />
                    <span>Magic Link</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setUseMagicLink(false);
                      setIsSignUp(false);
                    }}
                    className={`flex-1 py-3 px-4 rounded-xl font-semibold transition-all duration-300 ${
                      !useMagicLink && !isSignUp
                        ? 'bg-gradient-to-r from-emerald-500 to-cyan-500 text-white shadow-xl scale-105 glow-button'
                        : 'bg-transparent text-white/70 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setUseMagicLink(false);
                      setIsSignUp(true);
                    }}
                    className={`flex-1 py-3 px-4 rounded-xl font-semibold transition-all duration-300 ${
                      !useMagicLink && isSignUp
                        ? 'bg-gradient-to-r from-emerald-500 to-cyan-500 text-white shadow-xl scale-105 glow-button'
                        : 'bg-transparent text-white/70 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    Sign Up
                  </button>
                </div>

                {useMagicLink && (
                  <div className="mb-6 p-4 bg-emerald-500/10 border border-emerald-400/30 rounded-xl backdrop-blur-sm">
                    <p className="text-emerald-200 text-sm flex items-center gap-2">
                      <Zap className="w-4 h-4" />
                      <span>No password needed - we'll email you a sign-in link</span>
                    </p>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                  {!useMagicLink && isSignUp && (
                    <div className="animate-slide-in">
                      <label className="block text-sm font-semibold text-white/90 mb-2.5 ml-1">
                        Full Name
                      </label>
                      <div className="relative group">
                        <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/20 to-cyan-500/20 rounded-xl blur-sm opacity-0 group-hover:opacity-100 transition-opacity"></div>
                        <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-emerald-400 z-10" />
                        <input
                          type="text"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          className="relative w-full pl-12 pr-4 py-3.5 bg-white/10 border-2 border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400/50 transition-all backdrop-blur-sm"
                          placeholder="Enter your name"
                        />
                      </div>
                    </div>
                  )}

                  <div className="animate-slide-in">
                    <label className="block text-sm font-semibold text-white/90 mb-2.5 ml-1">
                      Email
                    </label>
                    <div className="relative group">
                      <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/20 to-cyan-500/20 rounded-xl blur-sm opacity-0 group-hover:opacity-100 transition-opacity"></div>
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-emerald-400 z-10" />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        className="relative w-full pl-12 pr-4 py-3.5 bg-white/10 border-2 border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400/50 transition-all backdrop-blur-sm"
                        placeholder="Enter your email"
                      />
                    </div>
                  </div>

                  {!useMagicLink && (
                    <div className="animate-slide-in">
                      <label className="block text-sm font-semibold text-white/90 mb-2.5 ml-1">
                        Password
                      </label>
                      <div className="relative group">
                        <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/20 to-cyan-500/20 rounded-xl blur-sm opacity-0 group-hover:opacity-100 transition-opacity"></div>
                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-emerald-400 z-10" />
                        <input
                          type="password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          required
                          minLength={6}
                          className="relative w-full pl-12 pr-4 py-3.5 bg-white/10 border-2 border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400/50 transition-all backdrop-blur-sm"
                          placeholder="Enter your password"
                        />
                      </div>
                    </div>
                  )}

                  {error && (
                    <div className="p-4 bg-red-500/20 border-2 border-red-400/50 rounded-xl backdrop-blur-sm animate-slide-in">
                      <p className="text-sm text-red-200 font-medium">{error}</p>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="relative w-full py-4 px-4 bg-gradient-to-r from-emerald-500 via-cyan-500 to-emerald-500 bg-size-200 hover:bg-pos-100 text-white font-bold rounded-xl transition-all duration-300 shadow-xl hover:shadow-2xl hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 glow-button overflow-hidden group"
                  >
                    <span className="relative z-10 flex items-center justify-center gap-2">
                      {loading ? (
                        'Loading...'
                      ) : useMagicLink ? (
                        <>
                          <Zap className="w-5 h-5" />
                          Send Magic Link
                        </>
                      ) : isSignUp ? (
                        'Create Account'
                      ) : (
                        'Sign In'
                      )}
                    </span>
                    <div className="absolute inset-0 bg-gradient-to-r from-cyan-400 to-emerald-400 opacity-0 group-hover:opacity-30 transition-opacity"></div>
                  </button>
                </form>

                <button
                  onClick={() => navigate('/')}
                  className="w-full mt-6 text-white/60 hover:text-white/80 text-sm transition-colors flex items-center justify-center gap-2"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back to Home
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
