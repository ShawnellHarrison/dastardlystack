import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Mail, Zap, Sparkles, Trophy } from 'lucide-react';

interface SaveProgressModalProps {
  completedCount: number;
  onClose: () => void;
}

export function SaveProgressModal({ completedCount, onClose }: SaveProgressModalProps) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [magicLinkSent, setMagicLinkSent] = useState(false);
  const { signInWithMagicLink } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { error } = await signInWithMagicLink(email);
      if (error) throw error;
      setMagicLinkSent(true);
    } catch (err: any) {
      setError(err.message || 'Failed to send magic link');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-xl flex items-center justify-center p-4 z-50 animate-fade-in">
      <div className="w-full max-w-md relative">
        <div className="absolute inset-0 bg-gradient-to-r from-yellow-500 via-orange-500 to-pink-500 rounded-[2.5rem] blur-3xl opacity-50 animate-pulse"></div>

        <div className="relative glass-panel backdrop-blur-2xl rounded-3xl shadow-2xl p-8 border-2 border-white/30 glow-strong animate-slide-in">
          {magicLinkSent ? (
            <div className="text-center space-y-6">
              <div className="w-20 h-20 mx-auto bg-gradient-to-br from-emerald-400 to-cyan-400 rounded-full flex items-center justify-center glow-icon">
                <Mail className="w-10 h-10 text-white" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-white mb-3">Check Your Inbox</h3>
                <p className="text-white/80 text-lg">
                  We sent you a link at <span className="font-semibold text-emerald-300">{email}</span>
                </p>
                <p className="text-white/70 text-base mt-3">
                  Click it to save your progress and unlock everything
                </p>
              </div>
              <button
                onClick={onClose}
                className="text-white/40 hover:text-white/50 text-xs transition-colors"
              >
                Continue as guest
              </button>
            </div>
          ) : (
            <>
              <div className="text-center mb-8">
                <div className="w-20 h-20 mx-auto bg-gradient-to-br from-yellow-400 to-orange-400 rounded-full flex items-center justify-center glow-icon mb-4">
                  <Trophy className="w-10 h-10 text-white" />
                </div>
                <h2 className="text-3xl font-bold text-white mb-3 glow-text">
                  {completedCount} {completedCount === 1 ? 'Win' : 'Wins'} Achieved!
                </h2>
                <p className="text-white/90 text-lg font-medium mb-3">
                  You're building great momentum
                </p>
                <p className="text-white/70 text-base">
                  Save your progress to keep your streaks, rewards, and unlock all features
                </p>
              </div>

              <div className="mb-6 p-4 bg-gradient-to-r from-emerald-500/10 to-cyan-500/10 border border-emerald-400/30 rounded-2xl backdrop-blur-sm space-y-2">
                <div className="flex items-center gap-2.5 text-emerald-200 text-sm">
                  <Zap className="w-4 h-4 flex-shrink-0" />
                  <span>Keep your daily streaks and XP</span>
                </div>
                <div className="flex items-center gap-2.5 text-cyan-200 text-sm">
                  <Trophy className="w-4 h-4 flex-shrink-0" />
                  <span>Unlock writing, projects & treats</span>
                </div>
                <div className="flex items-center gap-2.5 text-purple-200 text-sm">
                  <Sparkles className="w-4 h-4 flex-shrink-0" />
                  <span>Access from any device</span>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <div className="relative group">
                    <div className="absolute inset-0 bg-gradient-to-r from-yellow-500/20 to-orange-500/20 rounded-xl blur-sm opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-yellow-400 z-10" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="relative w-full pl-12 pr-4 py-3.5 bg-white/10 border-2 border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400/50 transition-all backdrop-blur-sm"
                      placeholder="your@email.com"
                    />
                  </div>
                </div>

                {error && (
                  <div className="p-4 bg-red-500/20 border-2 border-red-400/50 rounded-xl backdrop-blur-sm">
                    <p className="text-sm text-red-200 font-medium">{error}</p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="relative w-full py-4 px-4 bg-gradient-to-r from-yellow-500 via-orange-500 to-yellow-500 bg-size-200 hover:bg-pos-100 text-white font-bold rounded-xl transition-all duration-300 shadow-xl hover:shadow-2xl hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 glow-button overflow-hidden group text-lg"
                >
                  <span className="relative z-10 flex items-center justify-center gap-2">
                    {loading ? (
                      'Saving...'
                    ) : (
                      <>
                        <Zap className="w-5 h-5" />
                        Save My Progress
                      </>
                    )}
                  </span>
                  <div className="absolute inset-0 bg-gradient-to-r from-orange-400 to-yellow-400 opacity-0 group-hover:opacity-30 transition-opacity"></div>
                </button>
              </form>

              <div className="mt-6 text-center">
                <button
                  onClick={onClose}
                  className="text-white/40 hover:text-white/50 text-xs transition-colors"
                >
                  Continue as guest
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
