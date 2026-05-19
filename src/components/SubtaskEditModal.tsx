import { useState } from 'react';
import type { ProjectSubtask, Project } from '../lib/supabase';
import { X, Save, Trash2, FolderKanban } from 'lucide-react';

interface SubtaskEditModalProps {
  subtask: ProjectSubtask & { project: Project };
  onClose: () => void;
  onSave: (subtask: ProjectSubtask) => void;
  onDelete: (subtaskId: string) => void;
}

export function SubtaskEditModal({ subtask, onClose, onSave, onDelete }: SubtaskEditModalProps) {
  const [title, setTitle] = useState(subtask.title);
  const [description, setDescription] = useState(subtask.description || '');

  const handleSave = () => {
    if (!title.trim()) return;

    onSave({
      ...subtask,
      title: title.trim(),
      description: description.trim() || null,
    });
  };

  const handleDelete = () => {
    if (confirm('Delete this step?')) {
      onDelete(subtask.id);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
      <div className="glass-panel rounded-3xl p-6 max-w-2xl w-full glow-strong shadow-2xl animate-slide-in max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center glow-icon">
              <FolderKanban className="w-5 h-5 text-white" />
            </div>
            <h3 className="text-white text-2xl font-bold glow-text">Edit Step</h3>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-all"
          >
            <X className="w-5 h-5 text-white" />
          </button>
        </div>

        <div className="space-y-4">
          <div className="px-3 py-2 rounded-lg bg-white/10 border border-white/20">
            <div className="text-white/70 text-xs mb-1">Project</div>
            <div className="text-white font-medium">{subtask.project.title}</div>
          </div>

          <div>
            <label className="block text-white text-sm font-medium mb-2">
              Step Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent"
              placeholder="Enter step title"
            />
          </div>

          <div>
            <label className="block text-white text-sm font-medium mb-2">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent resize-none"
              placeholder="Add details about this step..."
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              onClick={handleSave}
              disabled={!title.trim()}
              className="flex-1 py-3 px-4 bg-gradient-to-r from-purple-400 to-pink-400 text-white font-semibold rounded-xl glow-button transition-all hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center gap-2"
            >
              <Save className="w-5 h-5" />
              Save Changes
            </button>
            <button
              onClick={handleDelete}
              className="px-4 py-3 bg-red-500/20 hover:bg-red-500/30 text-red-300 font-semibold rounded-xl transition-all hover:scale-105 active:scale-95 flex items-center justify-center gap-2"
            >
              <Trash2 className="w-5 h-5" />
              Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
