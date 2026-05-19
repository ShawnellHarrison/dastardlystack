import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { Project, ProjectSubtask } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { useTrial } from '../hooks/useTrial';
import { UpgradeModal } from './UpgradeModal';
import { Plus, CheckCircle, Circle, Calendar, Target, Clock, ChevronDown, ChevronUp, Trash2, Edit2, Save, X } from 'lucide-react';

export function ProjectPlanning() {
  const { user } = useAuth();
  const { trialStatus } = useTrial();
  const [projects, setProjects] = useState<Project[]>([]);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [subtasks, setSubtasks] = useState<Record<string, ProjectSubtask[]>>({});
  const [expandedProject, setExpandedProject] = useState<string | null>(null);
  const [newProjectTitle, setNewProjectTitle] = useState('');
  const [newProjectDescription, setNewProjectDescription] = useState('');
  const [newProjectStartDate, setNewProjectStartDate] = useState('');
  const [newProjectEndDate, setNewProjectEndDate] = useState('');
  const [newProjectColor, setNewProjectColor] = useState('blue');
  const [showNewProjectForm, setShowNewProjectForm] = useState(false);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');
  const [newSubtaskDescription, setNewSubtaskDescription] = useState('');
  const [newSubtaskDate, setNewSubtaskDate] = useState('');
  const [editingProject, setEditingProject] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editStartDate, setEditStartDate] = useState('');
  const [editEndDate, setEditEndDate] = useState('');
  const [editStatus, setEditStatus] = useState<'planning' | 'in_progress' | 'completed' | 'on_hold'>('planning');
  const [editingSubtask, setEditingSubtask] = useState<string | null>(null);
  const [editSubtaskTitle, setEditSubtaskTitle] = useState('');
  const [editSubtaskDescription, setEditSubtaskDescription] = useState('');
  const [editSubtaskDate, setEditSubtaskDate] = useState('');

  useEffect(() => {
    if (user) {
      loadProjects();
    }
  }, [user]);

  const loadProjects = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('projects')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (data) {
      setProjects(data);
      data.forEach((project) => {
        loadSubtasks(project.id);
      });
    }
  };

  const loadSubtasks = async (projectId: string) => {
    const { data } = await supabase
      .from('project_subtasks')
      .select('*')
      .eq('project_id', projectId)
      .order('position', { ascending: true });

    if (data) {
      setSubtasks((prev) => ({ ...prev, [projectId]: data }));
    }
  };

  const createProject = async () => {
    if (!newProjectTitle.trim() || !user) return;

    if (!trialStatus.hasAccess) {
      setShowUpgradeModal(true);
      return;
    }

    const { data } = await supabase
      .from('projects')
      .insert({
        user_id: user.id,
        title: newProjectTitle,
        description: newProjectDescription || null,
        start_date: newProjectStartDate || null,
        end_date: newProjectEndDate || null,
        color: newProjectColor,
        status: 'planning',
      })
      .select()
      .single();

    if (data) {
      setProjects([data, ...projects]);
      setNewProjectTitle('');
      setNewProjectDescription('');
      setNewProjectStartDate('');
      setNewProjectEndDate('');
      setNewProjectColor('blue');
      setShowNewProjectForm(false);
    }
  };

  const deleteProject = async (projectId: string) => {
    await supabase.from('projects').delete().eq('id', projectId);
    setProjects(projects.filter((p) => p.id !== projectId));
    const newSubtasks = { ...subtasks };
    delete newSubtasks[projectId];
    setSubtasks(newSubtasks);
  };

  const updateProject = async (projectId: string) => {
    const { data } = await supabase
      .from('projects')
      .update({
        title: editTitle,
        description: editDescription || null,
        start_date: editStartDate || null,
        end_date: editEndDate || null,
        status: editStatus,
      })
      .eq('id', projectId)
      .select()
      .single();

    if (data) {
      setProjects(projects.map((p) => (p.id === projectId ? data : p)));
      setEditingProject(null);
    }
  };

  const addSubtask = async (projectId: string) => {
    if (!newSubtaskTitle.trim() || !user) return;

    if (!trialStatus.hasAccess) {
      setShowUpgradeModal(true);
      return;
    }

    const currentSubtasks = subtasks[projectId] || [];
    const nextPosition = currentSubtasks.length;

    const { data } = await supabase
      .from('project_subtasks')
      .insert({
        project_id: projectId,
        user_id: user.id,
        title: newSubtaskTitle,
        description: newSubtaskDescription || null,
        position: nextPosition,
        quest_date: newSubtaskDate || null,
      })
      .select()
      .single();

    if (data) {
      setSubtasks({
        ...subtasks,
        [projectId]: [...currentSubtasks, data],
      });
      setNewSubtaskTitle('');
      setNewSubtaskDescription('');
      setNewSubtaskDate('');
    }
  };

  const toggleSubtask = async (projectId: string, subtask: ProjectSubtask) => {
    if (!trialStatus.hasAccess) {
      setShowUpgradeModal(true);
      return;
    }

    const { data } = await supabase
      .from('project_subtasks')
      .update({ completed: !subtask.completed })
      .eq('id', subtask.id)
      .select()
      .single();

    if (data) {
      setSubtasks({
        ...subtasks,
        [projectId]: subtasks[projectId].map((st) => (st.id === subtask.id ? data : st)),
      });
    }
  };

  const deleteSubtask = async (projectId: string, subtaskId: string) => {
    await supabase.from('project_subtasks').delete().eq('id', subtaskId);
    setSubtasks({
      ...subtasks,
      [projectId]: subtasks[projectId].filter((st) => st.id !== subtaskId),
    });
  };

  const updateSubtask = async (projectId: string, subtaskId: string) => {
    const { data } = await supabase
      .from('project_subtasks')
      .update({
        title: editSubtaskTitle,
        description: editSubtaskDescription || null,
        quest_date: editSubtaskDate || null
      })
      .eq('id', subtaskId)
      .select()
      .single();

    if (data) {
      setSubtasks({
        ...subtasks,
        [projectId]: subtasks[projectId].map((st) => (st.id === subtaskId ? data : st)),
      });
      setEditingSubtask(null);
    }
  };

  const calculateProgress = (projectId: string) => {
    const projectSubtasks = subtasks[projectId] || [];
    if (projectSubtasks.length === 0) return 0;
    const completed = projectSubtasks.filter((st) => st.completed).length;
    return Math.round((completed / projectSubtasks.length) * 100);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'planning':
        return 'from-gray-400 to-gray-500';
      case 'in_progress':
        return 'from-blue-400 to-cyan-400';
      case 'completed':
        return 'from-green-400 to-emerald-400';
      case 'on_hold':
        return 'from-orange-400 to-amber-400';
      default:
        return 'from-gray-400 to-gray-500';
    }
  };

  const getColorClasses = (color: string) => {
    switch (color) {
      case 'blue':
        return 'from-blue-400 to-cyan-400';
      case 'green':
        return 'from-green-400 to-emerald-400';
      case 'purple':
        return 'from-purple-400 to-pink-400';
      case 'orange':
        return 'from-orange-400 to-amber-400';
      case 'red':
        return 'from-red-400 to-rose-400';
      default:
        return 'from-blue-400 to-cyan-400';
    }
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'Not set';
    return new Date(dateString).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const startEditing = (project: Project) => {
    setEditingProject(project.id);
    setEditTitle(project.title);
    setEditDescription(project.description || '');
    setEditStartDate(project.start_date || '');
    setEditEndDate(project.end_date || '');
    setEditStatus(project.status);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-white text-2xl font-bold glow-text">Project Planning</h2>
          <p className="text-white/60 text-sm mt-1 flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5" />
            Schedule steps to add them to your daily quests
          </p>
        </div>
        <button
          onClick={() => setShowNewProjectForm(!showNewProjectForm)}
          className="w-12 h-12 rounded-2xl bg-gradient-to-br from-green-400 to-emerald-400 flex items-center justify-center glow-button transition-all hover:scale-110 active:scale-95 shadow-xl"
        >
          {showNewProjectForm ? <X className="w-6 h-6 text-white" strokeWidth={2.5} /> : <Plus className="w-6 h-6 text-white" strokeWidth={2.5} />}
        </button>
      </div>

      {showNewProjectForm && (
        <div className="glass-panel p-6 rounded-3xl glow-strong space-y-4">
          <h3 className="text-white text-lg font-semibold">Create New Project</h3>
          <input
            type="text"
            value={newProjectTitle}
            onChange={(e) => setNewProjectTitle(e.target.value)}
            placeholder="Project title"
            className="w-full bg-white/10 text-white placeholder-white/50 px-4 py-3 rounded-2xl outline-none focus:ring-2 focus:ring-cyan-400"
          />
          <textarea
            value={newProjectDescription}
            onChange={(e) => setNewProjectDescription(e.target.value)}
            placeholder="Project description (optional)"
            className="w-full bg-white/10 text-white placeholder-white/50 px-4 py-3 rounded-2xl outline-none focus:ring-2 focus:ring-cyan-400 min-h-[80px]"
          />
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-white/70 text-sm mb-1 block">Start Date</label>
              <input
                type="date"
                value={newProjectStartDate}
                onChange={(e) => setNewProjectStartDate(e.target.value)}
                className="w-full bg-white/10 text-white px-4 py-2 rounded-2xl outline-none focus:ring-2 focus:ring-cyan-400"
              />
            </div>
            <div>
              <label className="text-white/70 text-sm mb-1 block">End Date</label>
              <input
                type="date"
                value={newProjectEndDate}
                onChange={(e) => setNewProjectEndDate(e.target.value)}
                className="w-full bg-white/10 text-white px-4 py-2 rounded-2xl outline-none focus:ring-2 focus:ring-cyan-400"
              />
            </div>
          </div>
          <div>
            <label className="text-white/70 text-sm mb-2 block">Color Theme</label>
            <div className="flex gap-2">
              {['blue', 'green', 'purple', 'orange', 'red'].map((color) => (
                <button
                  key={color}
                  onClick={() => setNewProjectColor(color)}
                  className={`w-10 h-10 rounded-full bg-gradient-to-br ${getColorClasses(color)} transition-all ${
                    newProjectColor === color ? 'ring-4 ring-white/50 scale-110' : 'hover:scale-105'
                  }`}
                />
              ))}
            </div>
          </div>
          <button
            onClick={createProject}
            disabled={!newProjectTitle.trim()}
            className="w-full py-3 rounded-2xl bg-gradient-to-r from-green-400 to-emerald-400 text-white font-semibold glow-button transition-all hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
          >
            Create Project
          </button>
        </div>
      )}

      <div className="space-y-4">
        {projects.length === 0 ? (
          <div className="glass-panel p-8 rounded-3xl text-center glow-soft">
            <div className="text-white/70 text-lg">No projects yet. Create one to get started!</div>
          </div>
        ) : (
          projects.map((project) => {
            const progress = calculateProgress(project.id);
            const isExpanded = expandedProject === project.id;
            const isEditing = editingProject === project.id;
            const projectSubtasks = subtasks[project.id] || [];

            return (
              <div key={project.id} className="glass-panel rounded-3xl glow-soft overflow-hidden">
                <div className="p-5">
                  {isEditing ? (
                    <div className="space-y-4">
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="w-full bg-white/10 text-white px-4 py-2 rounded-2xl outline-none focus:ring-2 focus:ring-cyan-400"
                      />
                      <textarea
                        value={editDescription}
                        onChange={(e) => setEditDescription(e.target.value)}
                        className="w-full bg-white/10 text-white px-4 py-2 rounded-2xl outline-none focus:ring-2 focus:ring-cyan-400 min-h-[60px]"
                        placeholder="Description"
                      />
                      <div className="grid grid-cols-2 gap-4">
                        <input
                          type="date"
                          value={editStartDate}
                          onChange={(e) => setEditStartDate(e.target.value)}
                          className="bg-white/10 text-white px-3 py-2 rounded-2xl outline-none focus:ring-2 focus:ring-cyan-400"
                        />
                        <input
                          type="date"
                          value={editEndDate}
                          onChange={(e) => setEditEndDate(e.target.value)}
                          className="bg-white/10 text-white px-3 py-2 rounded-2xl outline-none focus:ring-2 focus:ring-cyan-400"
                        />
                      </div>
                      <select
                        value={editStatus}
                        onChange={(e) => setEditStatus(e.target.value as any)}
                        className="w-full bg-white/10 text-white px-4 py-2 rounded-2xl outline-none focus:ring-2 focus:ring-cyan-400"
                      >
                        <option value="planning">Planning</option>
                        <option value="in_progress">In Progress</option>
                        <option value="completed">Completed</option>
                        <option value="on_hold">On Hold</option>
                      </select>
                      <div className="flex gap-2">
                        <button
                          onClick={() => updateProject(project.id)}
                          className="flex-1 py-2 rounded-2xl bg-gradient-to-r from-green-400 to-emerald-400 text-white font-semibold glow-button transition-all hover:scale-105"
                        >
                          <Save className="w-4 h-4 inline mr-2" />
                          Save
                        </button>
                        <button
                          onClick={() => setEditingProject(null)}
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
                          <div className="flex items-center gap-2 mb-2">
                            <h3 className="text-white text-xl font-semibold">{project.title}</h3>
                            <span className={`px-3 py-1 rounded-full bg-gradient-to-r ${getStatusColor(project.status)} text-white text-xs font-medium`}>
                              {project.status.replace('_', ' ')}
                            </span>
                          </div>
                          {project.description && (
                            <p className="text-white/70 text-sm mb-3">{project.description}</p>
                          )}
                          <div className="flex flex-wrap gap-3 text-sm">
                            {project.start_date && (
                              <div className="flex items-center gap-1 text-white/70">
                                <Clock className="w-4 h-4" />
                                <span>Start: {formatDate(project.start_date)}</span>
                              </div>
                            )}
                            {project.end_date && (
                              <div className="flex items-center gap-1 text-white/70">
                                <Target className="w-4 h-4" />
                                <span>Due: {formatDate(project.end_date)}</span>
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => startEditing(project)}
                            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-all"
                          >
                            <Edit2 className="w-4 h-4 text-white" />
                          </button>
                          <button
                            onClick={() => deleteProject(project.id)}
                            className="w-9 h-9 rounded-full bg-red-400/20 hover:bg-red-400/30 flex items-center justify-center transition-all"
                          >
                            <Trash2 className="w-4 h-4 text-red-300" />
                          </button>
                        </div>
                      </div>

                      <div className="mb-3">
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-white/70 text-sm">Progress</span>
                          <span className="text-white font-semibold">{progress}%</span>
                        </div>
                        <div className="w-full h-3 bg-white/10 rounded-full overflow-hidden">
                          <div
                            className={`h-full bg-gradient-to-r ${getColorClasses(project.color)} transition-all duration-500`}
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                        <div className="mt-2 text-white/70 text-xs">
                          {projectSubtasks.filter((st) => st.completed).length} of {projectSubtasks.length} steps completed
                        </div>
                      </div>

                      <button
                        onClick={() => setExpandedProject(isExpanded ? null : project.id)}
                        className="w-full py-2 rounded-2xl bg-white/10 hover:bg-white/20 flex items-center justify-center gap-2 text-white transition-all"
                      >
                        {isExpanded ? (
                          <>
                            <ChevronUp className="w-4 h-4" />
                            Hide Steps
                          </>
                        ) : (
                          <>
                            <ChevronDown className="w-4 h-4" />
                            Show Steps
                          </>
                        )}
                      </button>
                    </>
                  )}
                </div>

                {isExpanded && !isEditing && (
                  <div className="border-t border-white/10 p-5 bg-black/20 space-y-3">
                    <div className="space-y-2">
                      <div className="bg-cyan-400/10 border border-cyan-400/30 rounded-2xl p-3 mb-3">
                        <div className="flex items-start gap-2">
                          <Calendar className="w-4 h-4 text-cyan-300 flex-shrink-0 mt-0.5" />
                          <p className="text-cyan-100 text-xs">
                            Add a date to schedule this step on your calendar. It will appear as a quest on that day!
                          </p>
                        </div>
                      </div>
                      <input
                        type="text"
                        value={newSubtaskTitle}
                        onChange={(e) => setNewSubtaskTitle(e.target.value)}
                        placeholder="Step title..."
                        className="w-full bg-white/10 text-white placeholder-white/50 px-4 py-2 rounded-2xl outline-none focus:ring-2 focus:ring-cyan-400"
                      />
                      <textarea
                        value={newSubtaskDescription}
                        onChange={(e) => setNewSubtaskDescription(e.target.value)}
                        placeholder="Description (optional)..."
                        className="w-full bg-white/10 text-white placeholder-white/50 px-4 py-2 rounded-2xl outline-none focus:ring-2 focus:ring-cyan-400 min-h-[60px] resize-none"
                      />
                      <div className="flex gap-2">
                        <div className="flex-1 relative">
                          <input
                            type="date"
                            value={newSubtaskDate}
                            onChange={(e) => setNewSubtaskDate(e.target.value)}
                            className="w-full bg-white/10 text-white px-4 py-2 rounded-2xl outline-none focus:ring-2 focus:ring-cyan-400"
                            placeholder="Schedule date (optional)"
                          />
                          {!newSubtaskDate && (
                            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-white/50 text-sm pointer-events-none flex items-center gap-1">
                              <Calendar className="w-4 h-4" />
                              <span>Schedule on calendar (optional)</span>
                            </div>
                          )}
                        </div>
                        <button
                          onClick={() => addSubtask(project.id)}
                          disabled={!newSubtaskTitle.trim()}
                          className="px-4 py-2 rounded-2xl bg-gradient-to-r from-green-400 to-emerald-400 text-white font-semibold glow-button transition-all hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                        >
                          <Plus className="w-5 h-5" strokeWidth={2.5} />
                        </button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      {projectSubtasks.map((subtask) => (
                        <div
                          key={subtask.id}
                          className="bg-white/5 p-3 rounded-2xl hover:bg-white/10 transition-all"
                        >
                          {editingSubtask === subtask.id ? (
                            <div className="space-y-3">
                              <div className="text-xs text-cyan-200 flex items-center gap-1">
                                <Edit2 className="w-3 h-3" />
                                <span>Edit step details:</span>
                              </div>
                              <input
                                type="text"
                                value={editSubtaskTitle}
                                onChange={(e) => setEditSubtaskTitle(e.target.value)}
                                placeholder="Step title"
                                className="w-full bg-white/10 text-white px-3 py-2 rounded-xl outline-none focus:ring-2 focus:ring-cyan-400"
                              />
                              <textarea
                                value={editSubtaskDescription}
                                onChange={(e) => setEditSubtaskDescription(e.target.value)}
                                placeholder="Description (optional)"
                                className="w-full bg-white/10 text-white placeholder-white/50 px-3 py-2 rounded-xl outline-none focus:ring-2 focus:ring-cyan-400 min-h-[60px] resize-none"
                              />
                              <div className="flex items-center gap-2">
                                <div className="flex-1">
                                  <label className="text-xs text-white/70 mb-1 block">Calendar Date</label>
                                  <input
                                    type="date"
                                    value={editSubtaskDate}
                                    onChange={(e) => setEditSubtaskDate(e.target.value)}
                                    className="w-full bg-white/10 text-white px-3 py-2 rounded-xl outline-none focus:ring-2 focus:ring-cyan-400"
                                  />
                                </div>
                              </div>
                              <div className="flex gap-2">
                                <button
                                  onClick={() => updateSubtask(project.id, subtask.id)}
                                  className="flex-1 px-3 py-2 rounded-xl bg-gradient-to-r from-green-400 to-emerald-400 text-white hover:scale-105 transition-all flex items-center justify-center gap-1"
                                >
                                  <Save className="w-4 h-4" />
                                  <span className="text-sm font-semibold">Save</span>
                                </button>
                                <button
                                  onClick={() => setEditingSubtask(null)}
                                  className="px-4 py-2 rounded-xl bg-white/10 text-white hover:bg-white/20 transition-all"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          ) : (
                            <>
                              <div className="flex items-center gap-3">
                                <button
                                  onClick={() => toggleSubtask(project.id, subtask)}
                                  className="flex-shrink-0"
                                >
                                  {subtask.completed ? (
                                    <CheckCircle className="w-5 h-5 text-green-400" strokeWidth={2.5} />
                                  ) : (
                                    <Circle className="w-5 h-5 text-white/50" strokeWidth={2.5} />
                                  )}
                                </button>
                                <div className="flex-1">
                                  <span className={`text-white font-medium ${subtask.completed ? 'line-through opacity-50' : ''}`}>
                                    {subtask.title}
                                  </span>
                                  {subtask.description && (
                                    <p className={`text-white/60 text-sm mt-1 ${subtask.completed ? 'line-through opacity-50' : ''}`}>
                                      {subtask.description}
                                    </p>
                                  )}
                                  {subtask.quest_date ? (
                                    <div className="flex items-center gap-1 text-xs mt-1.5">
                                      <div className="px-2 py-0.5 rounded-full bg-gradient-to-r from-cyan-400/20 to-blue-400/20 border border-cyan-400/30 flex items-center gap-1">
                                        <Calendar className="w-3 h-3 text-cyan-300" />
                                        <span className="text-cyan-100">{formatDate(subtask.quest_date)}</span>
                                      </div>
                                      <span className="text-white/50">• Will appear as quest</span>
                                    </div>
                                  ) : (
                                    <div className="flex items-center gap-1 text-xs text-white/40 mt-1.5">
                                      <Calendar className="w-3 h-3" />
                                      <span>Not scheduled on calendar</span>
                                    </div>
                                  )}
                                </div>
                                <button
                                  onClick={() => {
                                    setEditingSubtask(subtask.id);
                                    setEditSubtaskTitle(subtask.title);
                                    setEditSubtaskDescription(subtask.description || '');
                                    setEditSubtaskDate(subtask.quest_date || '');
                                  }}
                                  className="flex-shrink-0 px-2 py-1 rounded-lg bg-white/5 hover:bg-cyan-400/20 text-white/50 hover:text-cyan-300 transition-all"
                                  title="Edit step"
                                >
                                  <Edit2 className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => deleteSubtask(project.id, subtask.id)}
                                  className="flex-shrink-0 text-red-300 hover:text-red-200 transition-colors"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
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
