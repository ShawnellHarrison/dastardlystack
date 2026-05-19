import { X, Clock } from 'lucide-react';
import { useTrial } from '../hooks/useTrial';
import { useNavigate } from 'react-router-dom';

export function TrialReminder() {
  const { trialStatus, markReminderShown } = useTrial();
  const navigate = useNavigate();

  if (!trialStatus.shouldShowReminder) return null;

  const handleDismiss = () => {
    markReminderShown();
  };

  const handleUpgrade = () => {
    navigate('/subscription');
    markReminderShown();
  };

  return (
    <div className="bg-gradient-to-r from-amber-50 to-orange-50 border-b border-amber-200 px-4 py-3">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-1">
          <div className="w-8 h-8 bg-amber-100 rounded-full flex items-center justify-center flex-shrink-0">
            <Clock className="text-amber-600" size={16} />
          </div>
          <p className="text-sm text-gray-700">
            <span className="font-semibold">{trialStatus.daysRemaining} {trialStatus.daysRemaining === 1 ? 'day' : 'days'} left</span> in your trial.
            Upgrade now to keep all your progress and data.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleUpgrade}
            className="px-4 py-1.5 bg-amber-500 text-white text-sm font-medium rounded-lg hover:bg-amber-600 transition-colors whitespace-nowrap"
          >
            Upgrade
          </button>
          <button
            onClick={handleDismiss}
            className="p-1.5 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
