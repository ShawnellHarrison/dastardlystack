import { Gift, Sparkles, X, Check } from 'lucide-react';
import type { Treat } from '../lib/supabase';

interface CelebrationModalProps {
  treat: Treat;
  milestoneAchieved: string;
  onClaim: () => void;
  onClose: () => void;
}

export function CelebrationModal({ treat, milestoneAchieved, onClaim, onClose }: CelebrationModalProps) {
  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
      <div className="glass-panel rounded-3xl p-8 max-w-md w-full glow-strong shadow-2xl animate-slide-in relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-pink-500/20 via-purple-500/20 to-yellow-500/20 animate-pulse pointer-events-none"></div>

        <div className="relative">
          <button
            onClick={onClose}
            className="absolute -top-2 -right-2 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-all"
          >
            <X className="w-5 h-5 text-white" />
          </button>

          <div className="text-center space-y-6">
            <div className="relative">
              <div className="w-24 h-24 mx-auto rounded-full bg-gradient-to-br from-pink-400 to-rose-400 flex items-center justify-center glow-strong animate-bounce">
                <Gift className="w-12 h-12 text-white" strokeWidth={2.5} />
              </div>
              <div className="absolute inset-0 flex items-center justify-center">
                <Sparkles className="w-8 h-8 text-yellow-300 animate-pulse absolute -top-2 -right-8" />
                <Sparkles className="w-6 h-6 text-pink-300 animate-pulse absolute -bottom-4 -left-6" />
                <Sparkles className="w-7 h-7 text-purple-300 animate-pulse absolute top-4 -left-10" />
                <Sparkles className="w-5 h-5 text-cyan-300 animate-pulse absolute bottom-0 -right-4" />
              </div>
            </div>

            <div>
              <h2 className="text-white text-3xl font-bold mb-2 glow-text">
                Milestone Achieved!
              </h2>
              <p className="text-white/80 text-lg">
                {milestoneAchieved}
              </p>
            </div>

            <div className="glass-panel p-6 rounded-2xl bg-white/5">
              <div className="flex items-center gap-3 mb-3">
                <Gift className="w-6 h-6 text-pink-300" />
                <h3 className="text-white text-xl font-semibold">{treat.title}</h3>
              </div>
              {treat.description && (
                <p className="text-white/70 text-sm">{treat.description}</p>
              )}
            </div>

            <div className="space-y-3">
              <button
                onClick={onClaim}
                className="w-full py-4 rounded-2xl bg-gradient-to-r from-pink-400 via-purple-400 to-yellow-400 text-white font-bold text-lg glow-button transition-all hover:scale-105 shadow-xl flex items-center justify-center gap-2"
              >
                <Check className="w-6 h-6" strokeWidth={2.5} />
                Claim My Treat!
              </button>
              <button
                onClick={onClose}
                className="w-full py-3 rounded-2xl bg-white/10 text-white font-semibold transition-all hover:bg-white/20"
              >
                Maybe Later
              </button>
            </div>

            {treat.is_recurring && (
              <p className="text-white/50 text-xs">
                This is a recurring reward. You'll see it again when you reach this milestone!
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
