import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { Treat } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { useTrial } from '../hooks/useTrial';
import { UpgradeModal } from './UpgradeModal';
import { Plus, Gift, Trash2, Edit2, Save, X, Target, Flame, Zap } from 'lucide-react';

export function TreatsManager() {
  const { user } = useAuth();
  const { trialStatus } = useTrial();
  const [treats, setTreats] = useState<Treat[]>([]);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [showNewTreatForm, setShowNewTreatForm] = useState(false);
  const [editingTreat, setEditingTreat] = useState<string | null>(null);
  const [newTreatTitle, setNewTreatTitle] = useState('');
  const [newTreatDescription, setNewTreatDescription] = useState('');
  const [newTreatMilestoneType, setNewTreatMilestoneType] = useState<'quests_completed' | 'level_reached' | 'streak_reached'>('quests_completed');
  const [newTreatMilestoneValue, setNewTreatMilestoneValue] = useState(5);
  const [newTreatIsRecurring, setNewTreatIsRecurring] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editMilestoneValue, setEditMilestoneValue] = useState(5);
  const [editIsRecurring, setEditIsRecurring] = useState(false);

  useEffect(() => {
    if (user) {
      loadTreats();
    }
  }, [user]);

  const loadTreats = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('treats')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (data) {
      setTreats(data);
    }
  };

  const createTreat = async () => {
    if (!newTreatTitle.trim() || !user) return;

    if (!trialStatus.hasAccess) {
      setShowUpgradeModal(true);
      return;
    }

    const { data } = await supabase
      .from('treats')
      .insert({
        user_id: user.id,
        title: newTreatTitle,
        description: newTreatDescription || null,
        milestone_type: newTreatMilestoneType,
        milestone_value: newTreatMilestoneValue,
        is_recurring: newTreatIsRecurring,
      })
      .select()
      .single();

    if (data) {
      setTreats([data, ...treats]);
      setNewTreatTitle('');
      setNewTreatDescription('');
      setNewTreatMilestoneValue(5);
      setNewTreatIsRecurring(false);
      setShowNewTreatForm(false);
    }
  };

  const deleteTreat = async (treatId: string) => {
    await supabase.from('treats').delete().eq('id', treatId);
    setTreats(treats.filter((t) => t.id !== treatId));
  };

  const startEditing = (treat: Treat) => {
    setEditingTreat(treat.id);
    setEditTitle(treat.title);
    setEditDescription(treat.description || '');
    setEditMilestoneValue(treat.milestone_value);
    setEditIsRecurring(treat.is_recurring);
  };

  const updateTreat = async (treatId: string) => {
    const { data } = await supabase
      .from('treats')
      .update({
        title: editTitle,
        description: editDescription || null,
        milestone_value: editMilestoneValue,
        is_recurring: editIsRecurring,
        updated_at: new Date().toISOString(),
      })
      .eq('id', treatId)
      .select()
      .single();

    if (data) {
      setTreats(treats.map((t) => (t.id === treatId ? data : t)));
      setEditingTreat(null);
    }
  };

  const getMilestoneIcon = (type: string) => {
    switch (type) {
      case 'quests_completed':
        return <Target className="w-4 h-4" />;
      case 'level_reached':
        return <Zap className="w-4 h-4" />;
      case 'streak_reached':
        return <Flame className="w-4 h-4" />;
      default:
        return <Gift className="w-4 h-4" />;
    }
  };

  const getMilestoneLabel = (type: string) => {
    switch (type) {
      case 'quests_completed':
        return 'Quests';
      case 'level_reached':
        return 'Level';
      case 'streak_reached':
        return 'Day Streak';
      default:
        return type;
    }
  };

  const getMilestoneColor = (type: string) => {
    switch (type) {
      case 'quests_completed':
        return 'from-cyan-400 to-blue-400';
      case 'level_reached':
        return 'from-yellow-400 to-orange-400';
      case 'streak_reached':
        return 'from-orange-400 to-red-400';
      default:
        return 'from-gray-400 to-gray-500';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-white text-2xl font-bold glow-text">My Treats</h2>
        <button
          onClick={() => setShowNewTreatForm(!showNewTreatForm)}
          className="w-12 h-12 rounded-2xl bg-gradient-to-br from-pink-400 to-rose-400 flex items-center justify-center glow-button transition-all hover:scale-110 active:scale-95 shadow-xl"
        >
          {showNewTreatForm ? <X className="w-6 h-6 text-white" strokeWidth={2.5} /> : <Plus className="w-6 h-6 text-white" strokeWidth={2.5} />}
        </button>
      </div>

      {showNewTreatForm && (
        <div className="glass-panel p-6 rounded-3xl glow-strong space-y-4">
          <h3 className="text-white text-lg font-semibold">Create New Treat</h3>
          <input
            type="text"
            value={newTreatTitle}
            onChange={(e) => setNewTreatTitle(e.target.value)}
            placeholder="Treat name (e.g., 'Ice cream', 'Movie night')"
            className="w-full bg-white/10 text-white placeholder-white/50 px-4 py-3 rounded-2xl outline-none focus:ring-2 focus:ring-pink-400"
          />
          <textarea
            value={newTreatDescription}
            onChange={(e) => setNewTreatDescription(e.target.value)}
            placeholder="Optional description"
            className="w-full bg-white/10 text-white placeholder-white/50 px-4 py-3 rounded-2xl outline-none focus:ring-2 focus:ring-pink-400 min-h-[80px]"
          />
          <div>
            <label className="text-white/70 text-sm mb-2 block">Milestone Type</label>
            <select
              value={newTreatMilestoneType}
              onChange={(e) => setNewTreatMilestoneType(e.target.value as any)}
              className="w-full bg-white/10 text-white px-4 py-3 rounded-2xl outline-none focus:ring-2 focus:ring-pink-400"
            >
              <option value="quests_completed">Quests Completed</option>
              <option value="level_reached">Level Reached</option>
              <option value="streak_reached">Day Streak Reached</option>
            </select>
          </div>
          <div>
            <label className="text-white/70 text-sm mb-2 block">
              {newTreatMilestoneType === 'quests_completed' && 'Number of Quests'}
              {newTreatMilestoneType === 'level_reached' && 'Level to Reach'}
              {newTreatMilestoneType === 'streak_reached' && 'Streak Days'}
            </label>
            <input
              type="number"
              value={newTreatMilestoneValue}
              onChange={(e) => setNewTreatMilestoneValue(Math.max(1, parseInt(e.target.value) || 1))}
              min="1"
              className="w-full bg-white/10 text-white px-4 py-3 rounded-2xl outline-none focus:ring-2 focus:ring-pink-400"
            />
          </div>
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={newTreatIsRecurring}
              onChange={(e) => setNewTreatIsRecurring(e.target.checked)}
              className="w-5 h-5 rounded bg-white/10 border-2 border-white/30 checked:bg-pink-400"
            />
            <span className="text-white text-sm">
              Recurring reward (repeats every time milestone is reached)
            </span>
          </label>
          <button
            onClick={createTreat}
            disabled={!newTreatTitle.trim()}
            className="w-full py-3 rounded-2xl bg-gradient-to-r from-pink-400 to-rose-400 text-white font-semibold glow-button transition-all hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
          >
            Create Treat
          </button>
        </div>
      )}

      <div className="space-y-4">
        {treats.length === 0 ? (
          <div className="glass-panel p-8 rounded-3xl text-center glow-soft">
            <Gift className="w-12 h-12 text-white/50 mx-auto mb-3" />
            <div className="text-white/70 text-lg">No treats yet. Create one to reward yourself!</div>
          </div>
        ) : (
          treats.map((treat) => {
            const isEditing = editingTreat === treat.id;

            return (
              <div key={treat.id} className="glass-panel p-5 rounded-3xl glow-soft">
                {isEditing ? (
                  <div className="space-y-4">
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      className="w-full bg-white/10 text-white px-4 py-2 rounded-2xl outline-none focus:ring-2 focus:ring-pink-400"
                    />
                    <textarea
                      value={editDescription}
                      onChange={(e) => setEditDescription(e.target.value)}
                      className="w-full bg-white/10 text-white px-4 py-2 rounded-2xl outline-none focus:ring-2 focus:ring-pink-400 min-h-[60px]"
                      placeholder="Description"
                    />
                    <input
                      type="number"
                      value={editMilestoneValue}
                      onChange={(e) => setEditMilestoneValue(Math.max(1, parseInt(e.target.value) || 1))}
                      min="1"
                      className="w-full bg-white/10 text-white px-4 py-2 rounded-2xl outline-none focus:ring-2 focus:ring-pink-400"
                    />
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editIsRecurring}
                        onChange={(e) => setEditIsRecurring(e.target.checked)}
                        className="w-5 h-5 rounded bg-white/10 border-2 border-white/30 checked:bg-pink-400"
                      />
                      <span className="text-white text-sm">Recurring reward</span>
                    </label>
                    <div className="flex gap-2">
                      <button
                        onClick={() => updateTreat(treat.id)}
                        className="flex-1 py-2 rounded-2xl bg-gradient-to-r from-pink-400 to-rose-400 text-white font-semibold glow-button transition-all hover:scale-105"
                      >
                        <Save className="w-4 h-4 inline mr-2" />
                        Save
                      </button>
                      <button
                        onClick={() => setEditingTreat(null)}
                        className="flex-1 py-2 rounded-2xl bg-white/10 text-white font-semibold transition-all hover:bg-white/20"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <Gift className="w-6 h-6 text-pink-300" />
                          <h3 className="text-white text-xl font-semibold">{treat.title}</h3>
                        </div>
                        {treat.description && (
                          <p className="text-white/70 text-sm mb-3">{treat.description}</p>
                        )}
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={`px-3 py-1.5 rounded-full bg-gradient-to-r ${getMilestoneColor(treat.milestone_type)} text-white text-sm font-medium glow-badge flex items-center gap-1.5`}>
                            {getMilestoneIcon(treat.milestone_type)}
                            {treat.milestone_value} {getMilestoneLabel(treat.milestone_type)}
                          </span>
                          {treat.is_recurring && (
                            <span className="px-3 py-1 rounded-full bg-white/10 text-white text-xs">
                              Recurring
                            </span>
                          )}
                          {treat.times_claimed > 0 && (
                            <span className="px-3 py-1 rounded-full bg-green-400/20 text-green-300 text-xs">
                              Claimed {treat.times_claimed}x
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => startEditing(treat)}
                          className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-all"
                        >
                          <Edit2 className="w-4 h-4 text-white" />
                        </button>
                        <button
                          onClick={() => deleteTreat(treat.id)}
                          className="w-9 h-9 rounded-full bg-red-400/20 hover:bg-red-400/30 flex items-center justify-center transition-all"
                        >
                          <Trash2 className="w-4 h-4 text-red-300" />
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            );
          })
        )}
      </div>

      <UpgradeModal
        isOpen={showUpgradeModal}
        onClose={() => setShowUpgradeModal(false)}
      />
    </div>
  );
}
