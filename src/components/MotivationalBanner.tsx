import { useEffect, useState } from 'react';
import { Gift, X } from 'lucide-react';

interface MotivationalBannerProps {
  questsUntilNextTreat: number | null;
  totalQuestsCompleted: number;
  onDismiss: () => void;
}

export function MotivationalBanner({
  questsUntilNextTreat,
  totalQuestsCompleted,
  onDismiss,
}: MotivationalBannerProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setTimeout(() => setIsVisible(true), 100);

    const timer = setTimeout(() => {
      handleDismiss();
    }, 5000);

    return () => clearTimeout(timer);
  }, []);

  const handleDismiss = () => {
    setIsVisible(false);
    setTimeout(onDismiss, 300);
  };

  const getMotivationalMessage = () => {
    if (questsUntilNextTreat === null) {
      return "Keep the momentum going.";
    }

    if (questsUntilNextTreat === 1) {
      return "One more win to earn your treat!";
    }

    if (questsUntilNextTreat <= 3) {
      return "You're so close! Keep the momentum going.";
    }

    return "Keep the momentum going.";
  };

  const getMessage = () => {
    if (questsUntilNextTreat === null) {
      return `${totalQuestsCompleted} ${totalQuestsCompleted === 1 ? 'quest' : 'quests'} completed!`;
    }

    return `${questsUntilNextTreat} more ${questsUntilNextTreat === 1 ? 'win' : 'wins'} to reach your treat!`;
  };

  return (
    <div
      className={`fixed top-20 left-1/2 transform -translate-x-1/2 z-40 transition-all duration-300 ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'
      }`}
      style={{ maxWidth: 'calc(100vw - 2rem)' }}
    >
      <div className="glass-panel px-5 py-4 rounded-2xl shadow-2xl border-2 border-white/30 flex items-start gap-3 min-w-[280px] animate-bounce-in">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-pink-400 to-rose-400 flex items-center justify-center flex-shrink-0">
          <Gift className="w-5 h-5 text-white" strokeWidth={2.5} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-white font-semibold text-sm sm:text-base mb-0.5">
            {getMessage()}
          </p>
          <p className="text-white/80 text-xs sm:text-sm">
            {getMotivationalMessage()}
          </p>
        </div>
        <button
          onClick={handleDismiss}
          className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-all flex-shrink-0"
          aria-label="Dismiss"
        >
          <X className="w-4 h-4 text-white" />
        </button>
      </div>
    </div>
  );
}
