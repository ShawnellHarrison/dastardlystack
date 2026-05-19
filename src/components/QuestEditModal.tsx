import { useState } from 'react';
import { X, Save, Calendar, FileText, Tag, Zap, Trash2, Copy } from 'lucide-react';
import type { Task } from '../lib/supabase';

interface QuestEditModalProps {
  task: Task;
  onClose: () => void;
  onSave: (task: Task) => void;
  onDelete: (taskId: string) => void;
  onExtend?: (task: Task, endDate: string) => void;
}

export function QuestEditModal({ task, onClose, onSave, onDelete, onExtend }: QuestEditModalProps) {
  const [editedText, setEditedText] = useState(task.text);
  const [editedDetails, setEditedDetails] = useState(task.details || '');
  const [editedDate, setEditedDate] = useState(task.quest_date || '');
  const [editedXpReward, setEditedXpReward] = useState(task.xp_reward);
  const [showExtend, setShowExtend] = useState(false);
  const [extendEndDate, setExtendEndDate] = useState('');

  const handleSave = () => {
    onSave({
      ...task,
      text: editedText,
      details: editedDetails || null,
      quest_date: editedDate || null,
      xp_reward: editedXpReward,
    });
  };

  const handleDelete = () => {
    if (confirm('Are you sure you want to delete this quest?')) {
      onDelete(task.id);
    }
  };

  const handleExtend = () => {
    if (!extendEndDate || !onExtend) return;

    const startDate = new Date(editedDate || task.quest_date || new Date());
    const endDate = new Date(extendEndDate);

    if (endDate <= startDate) {
      alert('End date must be after the start date');
      return;
    }

    const updatedTask = {
      ...task,
      text: editedText,
      details: editedDetails || null,
      quest_date: editedDate || null,
      xp_reward: editedXpReward,
    };

    onExtend(updatedTask, extendEndDate);
    onClose();
  };

  const formatDateForInput = (dateString: string | null | undefined) => {
    if (!dateString) return '';
    return dateString;
  };

  const getMinExtendDate = () => {
    if (!editedDate) return '';
    const date = new Date(editedDate);
    date.setDate(date.getDate() + 1);
    return date.toISOString().split('T')[0];
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
      <div className="glass-panel rounded-3xl p-6 max-w-lg w-full glow-strong shadow-2xl animate-slide-in max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-white text-2xl font-bold glow-text">Edit Quest</h3>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-all"
          >
            <X className="w-5 h-5 text-white" />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="flex items-center gap-2 text-white/70 text-sm mb-2">
              <FileText className="w-4 h-4" />
              Quest Title
            </label>
            <input
              type="text"
              value={editedText}
              onChange={(e) => setEditedText(e.target.value)}
              className="w-full bg-white/10 text-white placeholder-white/50 px-4 py-3 rounded-2xl outline-none focus:ring-2 focus:ring-cyan-400"
              placeholder="What do you want to accomplish?"
            />
          </div>

          <div>
            <label className="flex items-center gap-2 text-white/70 text-sm mb-2">
              <FileText className="w-4 h-4" />
              Quest Details
            </label>
            <textarea
              value={editedDetails}
              onChange={(e) => setEditedDetails(e.target.value)}
              className="w-full bg-white/10 text-white placeholder-white/50 px-4 py-3 rounded-2xl outline-none focus:ring-2 focus:ring-cyan-400 min-h-[100px] resize-none"
              placeholder="Add any additional details, notes, or specifications..."
            />
          </div>

          <div>
            <label className="flex items-center gap-2 text-white/70 text-sm mb-2">
              <Calendar className="w-4 h-4" />
              Quest Date
            </label>
            <input
              type="date"
              value={formatDateForInput(editedDate)}
              onChange={(e) => setEditedDate(e.target.value)}
              className="w-full bg-white/10 text-white px-4 py-3 rounded-2xl outline-none focus:ring-2 focus:ring-cyan-400"
            />
          </div>

          <div>
            <label className="flex items-center gap-2 text-white/70 text-sm mb-2">
              <Zap className="w-4 h-4" />
              XP Reward
            </label>
            <input
              type="number"
              value={editedXpReward}
              onChange={(e) => setEditedXpReward(Math.max(1, parseInt(e.target.value) || 1))}
              min="1"
              step="5"
              className="w-full bg-white/10 text-white px-4 py-3 rounded-2xl outline-none focus:ring-2 focus:ring-cyan-400"
            />
          </div>

          <div className="flex items-center gap-2 text-white/70 text-sm p-3 bg-white/5 rounded-2xl">
            <Tag className="w-4 h-4" />
            <span>Category: <span className="text-white font-medium">{task.category}</span></span>
          </div>

          {onExtend && editedDate && (
            <div className="border-t border-white/10 pt-4">
              <button
                onClick={() => setShowExtend(!showExtend)}
                className="w-full flex items-center justify-between gap-2 text-white/70 hover:text-white text-sm p-3 bg-white/5 hover:bg-white/10 rounded-2xl transition-all"
              >
                <div className="flex items-center gap-2">
                  <Copy className="w-4 h-4" />
                  <span>Extend Across Multiple Days</span>
                </div>
                <span className="text-xs">{showExtend ? '▼' : '►'}</span>
              </button>

              {showExtend && (
                <div className="mt-3 space-y-3 p-4 bg-white/5 rounded-2xl">
                  <p className="text-white/60 text-xs">
                    Create copies of this quest for every day until the end date
                  </p>
                  <div>
                    <label className="flex items-center gap-2 text-white/70 text-sm mb-2">
                      <Calendar className="w-4 h-4" />
                      Extend Until
                    </label>
                    <input
                      type="date"
                      value={extendEndDate}
                      onChange={(e) => setExtendEndDate(e.target.value)}
                      min={getMinExtendDate()}
                      className="w-full bg-white/10 text-white px-4 py-2 rounded-xl outline-none focus:ring-2 focus:ring-purple-400"
                    />
                  </div>
                  <button
                    onClick={handleExtend}
                    disabled={!extendEndDate}
                    className="w-full py-2 rounded-xl bg-gradient-to-r from-purple-400 to-pink-400 text-white font-semibold glow-button transition-all hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center gap-2"
                  >
                    <Copy className="w-4 h-4" />
                    Extend Quest
                  </button>
                </div>
              )}
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button
              onClick={handleSave}
              disabled={!editedText.trim()}
              className="flex-1 py-3 rounded-2xl bg-gradient-to-r from-green-400 to-emerald-400 text-white font-semibold glow-button transition-all hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center gap-2"
            >
              <Save className="w-5 h-5" />
              Save Quest
            </button>
            <button
              onClick={handleDelete}
              className="px-4 py-3 rounded-2xl bg-gradient-to-r from-red-400 to-rose-400 text-white font-semibold glow-button transition-all hover:scale-105 flex items-center justify-center gap-2"
              title="Delete Quest"
            >
              <Trash2 className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
