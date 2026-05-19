import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { FoodLog } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { useTrial } from '../hooks/useTrial';
import { UpgradeModal } from './UpgradeModal';
import { Plus, Coffee, Sun, Moon, Apple, Sparkles, Trash2, Edit2, Save, X } from 'lucide-react';

interface FoodTrackerProps {
  selectedDate?: Date;
  onFoodLogged?: () => void;
}

export function FoodTracker({ selectedDate = new Date(), onFoodLogged }: FoodTrackerProps) {
  const { user, isAnonymous } = useAuth();
  const { trialStatus } = useTrial();
  const [foodLogs, setFoodLogs] = useState<FoodLog[]>([]);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [showQuickLog, setShowQuickLog] = useState(false);
  const [selectedMealType, setSelectedMealType] = useState<'breakfast' | 'lunch' | 'dinner' | 'snack'>('breakfast');
  const [foodName, setFoodName] = useState('');
  const [portion, setPortion] = useState('');
  const [calories, setCalories] = useState('');
  const [editingLog, setEditingLog] = useState<FoodLog | null>(null);

  useEffect(() => {
    if (user) {
      loadFoodLogs();
    }
  }, [user, selectedDate]);

  const loadFoodLogs = async () => {
    if (!user) return;

    const dateStr = formatDateForDb(selectedDate);
    const { data } = await supabase
      .from('food_logs')
      .select('*')
      .eq('user_id', user.id)
      .eq('log_date', dateStr)
      .order('created_at', { ascending: false });

    if (data) {
      setFoodLogs(data);
    }
  };

  const formatDateForDb = (date: Date) => {
    return date.toISOString().split('T')[0];
  };

  const quickLogMeal = async (mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack') => {
    if (!user) return;

    if (!isAnonymous && !trialStatus.hasAccess) {
      setShowUpgradeModal(true);
      return;
    }

    const { data } = await supabase
      .from('food_logs')
      .insert({
        user_id: user.id,
        meal_type: mealType,
        food_name: '',
        portion: '',
        calories: null,
        log_date: formatDateForDb(selectedDate),
        xp_reward: 10,
      })
      .select()
      .single();

    if (data) {
      setFoodLogs([data, ...foodLogs]);
      if (onFoodLogged) {
        onFoodLogged();
      }
    }
  };

  const logDetailedMeal = async () => {
    if (!user) return;

    if (!isAnonymous && !trialStatus.hasAccess) {
      setShowUpgradeModal(true);
      return;
    }

    const { data } = await supabase
      .from('food_logs')
      .insert({
        user_id: user.id,
        meal_type: selectedMealType,
        food_name: foodName,
        portion: portion,
        calories: calories ? parseInt(calories) : null,
        log_date: formatDateForDb(selectedDate),
        xp_reward: 10,
      })
      .select()
      .single();

    if (data) {
      setFoodLogs([data, ...foodLogs]);
      setShowQuickLog(false);
      setFoodName('');
      setPortion('');
      setCalories('');
      if (onFoodLogged) {
        onFoodLogged();
      }
    }
  };

  const updateLog = async () => {
    if (!editingLog) return;

    const { data } = await supabase
      .from('food_logs')
      .update({
        food_name: foodName,
        portion: portion,
        calories: calories ? parseInt(calories) : null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', editingLog.id)
      .select()
      .single();

    if (data) {
      setFoodLogs(foodLogs.map(log => log.id === data.id ? data : log));
      setEditingLog(null);
      setFoodName('');
      setPortion('');
      setCalories('');
    }
  };

  const deleteLog = async (logId: string) => {
    await supabase.from('food_logs').delete().eq('id', logId);
    setFoodLogs(foodLogs.filter(log => log.id !== logId));
  };

  const startEditing = (log: FoodLog) => {
    setEditingLog(log);
    setFoodName(log.food_name);
    setPortion(log.portion);
    setCalories(log.calories?.toString() || '');
  };

  const getMealIcon = (mealType: string) => {
    switch (mealType) {
      case 'breakfast':
        return <Coffee className="w-4 h-4" />;
      case 'lunch':
        return <Sun className="w-4 h-4" />;
      case 'dinner':
        return <Moon className="w-4 h-4" />;
      case 'snack':
        return <Apple className="w-4 h-4" />;
      default:
        return <Apple className="w-4 h-4" />;
    }
  };

  const getMealLabel = (mealType: string) => {
    return mealType.charAt(0).toUpperCase() + mealType.slice(1);
  };

  const getMealColor = (mealType: string) => {
    switch (mealType) {
      case 'breakfast':
        return 'from-yellow-400 to-orange-400';
      case 'lunch':
        return 'from-orange-400 to-amber-400';
      case 'dinner':
        return 'from-blue-400 to-indigo-400';
      case 'snack':
        return 'from-green-400 to-emerald-400';
      default:
        return 'from-gray-400 to-slate-400';
    }
  };

  const getStreak = () => {
    return foodLogs.length;
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-white text-2xl font-bold glow-text">Food Tracker</h2>
        <button
          onClick={() => setShowQuickLog(!showQuickLog)}
          className="w-12 h-12 rounded-2xl bg-gradient-to-br from-orange-400 to-pink-400 flex items-center justify-center glow-button transition-all hover:scale-110 active:scale-95 shadow-xl"
        >
          {showQuickLog ? <X className="w-6 h-6 text-white" strokeWidth={2.5} /> : <Plus className="w-6 h-6 text-white" strokeWidth={2.5} />}
        </button>
      </div>

      {getStreak() > 0 && (
        <div className="glass-panel p-4 rounded-2xl glow-soft">
          <div className="flex items-center gap-3">
            <Sparkles className="w-5 h-5 text-yellow-300" />
            <div className="text-white text-sm">
              <span className="font-semibold">{getStreak()} logs today</span> - Keep it up!
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={() => quickLogMeal('breakfast')}
          className="glass-panel p-4 rounded-2xl hover:bg-white/20 transition-all active:scale-95 flex flex-col items-center gap-2"
        >
          <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${getMealColor('breakfast')} flex items-center justify-center`}>
            <Coffee className="w-6 h-6 text-white" />
          </div>
          <span className="text-white text-sm font-medium">Breakfast</span>
          <span className="text-white/50 text-xs">+10 XP</span>
        </button>

        <button
          onClick={() => quickLogMeal('lunch')}
          className="glass-panel p-4 rounded-2xl hover:bg-white/20 transition-all active:scale-95 flex flex-col items-center gap-2"
        >
          <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${getMealColor('lunch')} flex items-center justify-center`}>
            <Sun className="w-6 h-6 text-white" />
          </div>
          <span className="text-white text-sm font-medium">Lunch</span>
          <span className="text-white/50 text-xs">+10 XP</span>
        </button>

        <button
          onClick={() => quickLogMeal('dinner')}
          className="glass-panel p-4 rounded-2xl hover:bg-white/20 transition-all active:scale-95 flex flex-col items-center gap-2"
        >
          <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${getMealColor('dinner')} flex items-center justify-center`}>
            <Moon className="w-6 h-6 text-white" />
          </div>
          <span className="text-white text-sm font-medium">Dinner</span>
          <span className="text-white/50 text-xs">+10 XP</span>
        </button>

        <button
          onClick={() => quickLogMeal('snack')}
          className="glass-panel p-4 rounded-2xl hover:bg-white/20 transition-all active:scale-95 flex flex-col items-center gap-2"
        >
          <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${getMealColor('snack')} flex items-center justify-center`}>
            <Apple className="w-6 h-6 text-white" />
          </div>
          <span className="text-white text-sm font-medium">Snack</span>
          <span className="text-white/50 text-xs">+10 XP</span>
        </button>
      </div>

      {showQuickLog && (
        <div className="glass-panel p-6 rounded-3xl glow-strong space-y-4">
          <h3 className="text-white text-lg font-semibold">Log with Details</h3>

          <div>
            <label className="text-white/70 text-sm mb-2 block">Meal Type</label>
            <div className="grid grid-cols-4 gap-2">
              {['breakfast', 'lunch', 'dinner', 'snack'].map((type) => (
                <button
                  key={type}
                  onClick={() => setSelectedMealType(type as any)}
                  className={`py-2 px-3 rounded-xl text-xs font-medium transition-all ${
                    selectedMealType === type
                      ? `bg-gradient-to-r ${getMealColor(type)} text-white`
                      : 'bg-white/10 text-white/70 hover:bg-white/20'
                  }`}
                >
                  {getMealLabel(type)}
                </button>
              ))}
            </div>
          </div>

          <input
            type="text"
            value={foodName}
            onChange={(e) => setFoodName(e.target.value)}
            placeholder="What did you eat? (optional)"
            className="w-full bg-white/10 text-white placeholder-white/50 px-4 py-3 rounded-2xl outline-none focus:ring-2 focus:ring-orange-400"
          />

          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              value={portion}
              onChange={(e) => setPortion(e.target.value)}
              placeholder="Portion (optional)"
              className="w-full bg-white/10 text-white placeholder-white/50 px-4 py-2 rounded-2xl outline-none focus:ring-2 focus:ring-orange-400"
            />
            <input
              type="number"
              value={calories}
              onChange={(e) => setCalories(e.target.value)}
              placeholder="Calories (optional)"
              className="w-full bg-white/10 text-white placeholder-white/50 px-4 py-2 rounded-2xl outline-none focus:ring-2 focus:ring-orange-400"
            />
          </div>

          <button
            onClick={logDetailedMeal}
            className="w-full py-3 rounded-2xl bg-gradient-to-r from-orange-400 to-pink-400 text-white font-semibold glow-button transition-all hover:scale-105"
          >
            Log Meal +10 XP
          </button>
        </div>
      )}

      <div className="space-y-3">
        <h3 className="text-white text-lg font-semibold">Today's Logs</h3>
        {foodLogs.length === 0 ? (
          <div className="glass-panel p-8 rounded-3xl text-center glow-soft">
            <div className="text-white/70 text-base">No meals logged yet today.</div>
            <div className="text-white/50 text-sm mt-1">Tap a meal above to start!</div>
          </div>
        ) : (
          foodLogs.map((log) => (
            <div key={log.id} className="glass-panel p-4 rounded-2xl glow-soft">
              {editingLog?.id === log.id ? (
                <div className="space-y-3">
                  <input
                    type="text"
                    value={foodName}
                    onChange={(e) => setFoodName(e.target.value)}
                    placeholder="What did you eat?"
                    className="w-full bg-white/10 text-white placeholder-white/50 px-3 py-2 rounded-xl outline-none focus:ring-2 focus:ring-orange-400"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={portion}
                      onChange={(e) => setPortion(e.target.value)}
                      placeholder="Portion"
                      className="w-full bg-white/10 text-white placeholder-white/50 px-3 py-2 rounded-xl outline-none focus:ring-2 focus:ring-orange-400"
                    />
                    <input
                      type="number"
                      value={calories}
                      onChange={(e) => setCalories(e.target.value)}
                      placeholder="Calories"
                      className="w-full bg-white/10 text-white placeholder-white/50 px-3 py-2 rounded-xl outline-none focus:ring-2 focus:ring-orange-400"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={updateLog}
                      className="flex-1 py-2 rounded-xl bg-green-400 text-white hover:bg-green-500 transition-all flex items-center justify-center gap-2"
                    >
                      <Save className="w-4 h-4" />
                      Save
                    </button>
                    <button
                      onClick={() => setEditingLog(null)}
                      className="flex-1 py-2 rounded-xl bg-white/10 text-white hover:bg-white/20 transition-all"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-start gap-3">
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${getMealColor(log.meal_type)} flex items-center justify-center flex-shrink-0`}>
                    {getMealIcon(log.meal_type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-white font-medium">{getMealLabel(log.meal_type)}</span>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-cyan-400/20 text-cyan-300">+{log.xp_reward} XP</span>
                    </div>
                    {log.food_name && (
                      <p className="text-white/80 text-sm">{log.food_name}</p>
                    )}
                    {(log.portion || log.calories) && (
                      <p className="text-white/50 text-xs mt-1">
                        {log.portion && <span>{log.portion}</span>}
                        {log.portion && log.calories && <span> • </span>}
                        {log.calories && <span>{log.calories} cal</span>}
                      </p>
                    )}
                  </div>
                  <div className="flex gap-2 flex-shrink-0">
                    <button
                      onClick={() => startEditing(log)}
                      className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center transition-all"
                    >
                      <Edit2 className="w-4 h-4 text-white" />
                    </button>
                    <button
                      onClick={() => deleteLog(log.id)}
                      className="w-8 h-8 rounded-lg bg-red-400/20 hover:bg-red-400/30 flex items-center justify-center transition-all"
                    >
                      <Trash2 className="w-4 h-4 text-red-300" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      <UpgradeModal
        isOpen={showUpgradeModal}
        onClose={() => setShowUpgradeModal(false)}
      />
    </div>
  );
}
