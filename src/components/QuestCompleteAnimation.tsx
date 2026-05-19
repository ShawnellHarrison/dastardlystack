import { useEffect } from 'react';
import { Sparkles, Star, Trophy } from 'lucide-react';

interface QuestCompleteAnimationProps {
  xpGained: number;
  onComplete: () => void;
}

export function QuestCompleteAnimation({ xpGained, onComplete }: QuestCompleteAnimationProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onComplete();
    }, 2000);

    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className="fixed inset-0 pointer-events-none flex items-center justify-center z-50">
      <div className="relative animate-bounce-in">
        <div className="absolute inset-0 bg-gradient-to-r from-yellow-400 via-orange-400 to-pink-400 rounded-full blur-3xl opacity-60 animate-pulse"></div>

        <div className="relative glass-panel rounded-3xl p-8 glow-strong shadow-2xl">
          <div className="flex flex-col items-center gap-4">
            <div className="relative">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-green-400 to-emerald-400 flex items-center justify-center glow-strong animate-scale-in">
                <Trophy className="w-10 h-10 text-white" strokeWidth={2.5} />
              </div>

              <Sparkles className="w-6 h-6 text-yellow-300 animate-float absolute -top-2 -right-2" />
              <Sparkles className="w-5 h-5 text-pink-300 animate-float-delay-1 absolute -bottom-2 -left-2" />
              <Star className="w-5 h-5 text-cyan-300 animate-float-delay-2 absolute top-2 -left-4" />
              <Star className="w-4 h-4 text-purple-300 animate-float absolute bottom-2 -right-4" />
            </div>

            <div className="text-center">
              <h3 className="text-white text-2xl font-bold glow-text mb-2">
                Quest Complete!
              </h3>
              <div className="px-4 py-2 rounded-full bg-gradient-to-r from-cyan-400 to-blue-400 text-white font-bold text-lg glow-badge">
                +{xpGained} XP
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="fixed inset-0 pointer-events-none">
        {Array.from({ length: 20 }).map((_, i) => (
          <div
            key={i}
            className="absolute animate-confetti"
            style={{
              left: `${Math.random() * 100}%`,
              top: '-10%',
              animationDelay: `${Math.random() * 0.5}s`,
              animationDuration: `${2 + Math.random() * 2}s`,
            }}
          >
            <div
              className="w-3 h-3 rounded-full"
              style={{
                background: [
                  'linear-gradient(135deg, #fbbf24, #f59e0b)',
                  'linear-gradient(135deg, #ec4899, #db2777)',
                  'linear-gradient(135deg, #8b5cf6, #7c3aed)',
                  'linear-gradient(135deg, #06b6d4, #0891b2)',
                  'linear-gradient(135deg, #10b981, #059669)',
                ][Math.floor(Math.random() * 5)],
              }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
