import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from './lib/supabase';
import type { UserProgress, Task, Treat, ProjectSubtask, Project, FoodLog } from './lib/supabase';
import { Flame, Zap, Trophy, Plus, CheckCircle, BookOpen, ShoppingCart, LogOut, Sparkles, Crown, Briefcase, Home, User, Heart, DollarSign, Users, GraduationCap, Tag, Calendar, ChevronLeft, ChevronRight, X, FolderKanban, Gift, MoreVertical, Utensils } from 'lucide-react';
import { useAuth } from './contexts/AuthContext';
import { useSubscription } from './hooks/useSubscription';
import { useTrial } from './hooks/useTrial';
import { AuthModal } from './components/AuthModal';
import { ShoppingList } from './components/ShoppingList';
import { Writing } from './components/Writing';
import { ProjectPlanning } from './components/ProjectPlanning';
import { FoodTracker } from './components/FoodTracker';
import { DastardlyLogo } from './components/DastardlyLogo';
import { QuestEditModal } from './components/QuestEditModal';
import { SubtaskEditModal } from './components/SubtaskEditModal';
import { TreatsManager } from './components/TreatsManager';
import { CelebrationModal } from './components/CelebrationModal';
import { QuestCompleteAnimation } from './components/QuestCompleteAnimation';
import { MotivationalBanner } from './components/MotivationalBanner';
import { TrialReminder } from './components/TrialReminder';
import { UpgradeModal } from './components/UpgradeModal';
import { SaveProgressModal } from './components/SaveProgressModal';
import { detectTaskCategory, detectFoodItem, type FoodDetectionResult } from './lib/gemini';
import { HeroCard } from './components/HeroCard';

function App() {
  const navigate = useNavigate();
  const { user, loading: authLoading, signOut, isAnonymous } = useAuth();
  const { subscription } = useSubscription();
  const { trialStatus } = useTrial();
  const [userProgress, setUserProgress] = useState<UserProgress | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [projectSubtasks, setProjectSubtasks] = useState<(ProjectSubtask & { project: Project })[]>([]);
  const [foodLogs, setFoodLogs] = useState<FoodLog[]>([]);
  const [newTaskText, setNewTaskText] = useState('');
  const [activeView, setActiveView] = useState<'tasks' | 'writing' | 'shopping' | 'projects' | 'treats' | 'food'>('tasks');
  const [isLoading, setIsLoading] = useState(true);
  const [isDetectingCategory, setIsDetectingCategory] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showCalendarModal, setShowCalendarModal] = useState(false);
  const [touchStartX, setTouchStartX] = useState(0);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [editingSubtask, setEditingSubtask] = useState<(ProjectSubtask & { project: Project }) | null>(null);
  const [treats, setTreats] = useState<Treat[]>([]);
  const [celebrationTreat, setCelebrationTreat] = useState<{ treat: Treat; milestone: string } | null>(null);
  const [totalQuestsCompleted, setTotalQuestsCompleted] = useState(0);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [anonymousCompletions, setAnonymousCompletions] = useState(0);
  const [showSaveProgressModal, setShowSaveProgressModal] = useState(false);
  const [guestDismissedModal, setGuestDismissedModal] = useState(false);
  const [questCompleteAnimation, setQuestCompleteAnimation] = useState<{ xpGained: number } | null>(null);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showMotivationalBanner, setShowMotivationalBanner] = useState(false);
  const [questsUntilNextTreat, setQuestsUntilNextTreat] = useState<number | null>(null);
  const [isHeroCelebrating, setIsHeroCelebrating] = useState(false);
  const [lastXpGain, setLastXpGain] = useState(0);
  const [sessionCompletions, setSessionCompletions] = useState(0);
  const [lastCompletionTime, setLastCompletionTime] = useState<number>(0);
  const [completedCategories, setCompletedCategories] = useState<string[]>([]);
  const [lastXpMultiplier, setLastXpMultiplier] = useState(1);
  const [todayXp, setTodayXp] = useState(0);
  const [weeklyXpData, setWeeklyXpData] = useState<{ date: string; xp: number; quests: number }[]>([]);
  const [bestStreak, setBestStreak] = useState(0);
  const [categoryBreakdown, setCategoryBreakdown] = useState<Record<string, number>>({});

  useEffect(() => {
    if (user) {
      initializeUser();

      if (isAnonymous) {
        const sessionStart = localStorage.getItem('anonymousSessionStart');
        if (!sessionStart) {
          localStorage.setItem('anonymousSessionStart', new Date().toISOString());
        }
      } else {
        localStorage.removeItem('anonymousSessionStart');
      }
    }
  }, [user, isAnonymous]);

  useEffect(() => {
    if (user) {
      loadTasks(user.id, selectedDate);
    }
  }, [selectedDate, user]);

  useEffect(() => {
    if (isAnonymous && !showSaveProgressModal && !guestDismissedModal) {
      const sessionStart = localStorage.getItem('anonymousSessionStart');
      if (sessionStart) {
        const startTime = new Date(sessionStart);
        const now = new Date();
        const hoursPassed = (now.getTime() - startTime.getTime()) / (1000 * 60 * 60);

        if (hoursPassed >= 24) {
          setShowSaveProgressModal(true);
        }
      }
    }
  }, [isAnonymous, showSaveProgressModal, guestDismissedModal]);

  const initializeUser = async () => {
    if (!user) return;

    const { data: progress } = await supabase
      .from('user_progress')
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle();

    if (!progress) {
      const { data: newProgress } = await supabase
        .from('user_progress')
        .insert({
          user_id: user.id,
          level: 1,
          total_xp: 0,
          current_streak: 1,
          last_activity_date: new Date().toISOString().split('T')[0],
        })
        .select()
        .single();

      setUserProgress(newProgress);
    } else {
      setUserProgress(progress);
      setBestStreak((progress as any).best_streak ?? progress.current_streak);
    }

    loadTasks(user.id, selectedDate);
    loadTreats();
    loadTotalQuestsCompleted();
    loadWeeklyXp(user.id);
    loadCategoryBreakdown(user.id);
    setIsLoading(false);
  };

  const loadTreats = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('treats')
      .select('*')
      .eq('user_id', user.id);

    if (data) {
      setTreats(data);
    }
  };

  const loadTotalQuestsCompleted = async () => {
    if (!user) return;

    const { count } = await supabase
      .from('tasks')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .eq('completed', true);

    if (count !== null) {
      setTotalQuestsCompleted(count);
    }
  };

  const loadWeeklyXp = async (uid: string) => {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
    const startDate = sevenDaysAgo.toISOString().split('T')[0];

    const { data } = await supabase
      .from('daily_xp_log')
      .select('log_date, xp_earned, quests_completed')
      .eq('user_id', uid)
      .gte('log_date', startDate)
      .order('log_date', { ascending: true });

    // Build a full 7-day array filling gaps with 0
    const today = new Date();
    const result: { date: string; xp: number; quests: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const found = data?.find(r => r.log_date === dateStr);
      result.push({ date: dateStr, xp: found?.xp_earned ?? 0, quests: found?.quests_completed ?? 0 });
    }

    setWeeklyXpData(result);

    const todayStr = today.toISOString().split('T')[0];
    const todayEntry = result.find(r => r.date === todayStr);
    setTodayXp(todayEntry?.xp ?? 0);
  };

  const loadCategoryBreakdown = async (uid: string) => {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);

    const { data } = await supabase
      .from('tasks')
      .select('category')
      .eq('user_id', uid)
      .eq('completed', true)
      .gte('completed_at', sevenDaysAgo.toISOString());

    if (data) {
      const counts: Record<string, number> = {};
      for (const t of data) {
        counts[t.category] = (counts[t.category] ?? 0) + 1;
      }
      setCategoryBreakdown(counts);
    }
  };

  const loadTasks = async (uid: string, date?: Date) => {
    let query = supabase
      .from('tasks')
      .select('*')
      .eq('user_id', uid);

    if (date) {
      query = query.eq('quest_date', formatDateForDb(date));
    }

    const { data } = await query.order('created_at', { ascending: false });

    if (data) setTasks(data);

    if (date) {
      const { data: subtasksData } = await supabase
        .from('project_subtasks')
        .select('*, project:projects(*)')
        .eq('user_id', uid)
        .eq('quest_date', formatDateForDb(date))
        .order('created_at', { ascending: false });

      if (subtasksData) {
        setProjectSubtasks(subtasksData as any);
      }
    } else {
      setProjectSubtasks([]);
    }

    loadFoodLogs(uid, date);
  };

  const loadFoodLogs = async (uid: string, date?: Date) => {
    if (!date) {
      setFoodLogs([]);
      return;
    }

    const { data } = await supabase
      .from('food_logs')
      .select('*')
      .eq('user_id', uid)
      .eq('log_date', formatDateForDb(date))
      .order('created_at', { ascending: false });

    if (data) {
      setFoodLogs(data);
    }
  };

  const addTask = async () => {
    if (!newTaskText.trim() || !user || isDetectingCategory) return;

    if (!isAnonymous && !trialStatus.hasAccess) {
      setShowUpgradeModal(true);
      return;
    }

    const taskText = newTaskText;

    setNewTaskText('');
    setIsDetectingCategory(true);

    try {
      const categoryResult = await detectTaskCategory(taskText);
      const detectedCategory = categoryResult.category;
      const xpReward = CATEGORY_XP[detectedCategory] ?? CATEGORY_XP.default;

      const optimisticTask: Task = {
        id: 'temp-' + Date.now(),
        user_id: user.id,
        text: taskText,
        category: detectedCategory,
        xp_reward: xpReward,
        completed: false,
        completed_at: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        quest_date: formatDateForDb(selectedDate),
      };

      setTasks([optimisticTask, ...tasks]);

      const { data } = await supabase
        .from('tasks')
        .insert({
          user_id: user.id,
          text: taskText,
          category: detectedCategory,
          xp_reward: xpReward,
          quest_date: formatDateForDb(selectedDate),
        })
        .select()
        .single();

      if (data) {
        setTasks(current =>
          current.map(t => t.id === optimisticTask.id ? data : t)
        );
      }
    } catch (error) {
      console.error('Failed to add task:', error);
    } finally {
      setIsDetectingCategory(false);
    }
  };

  const completeTask = async (task: Task) => {
    if (!user || !userProgress) return;

    if (!isAnonymous && !trialStatus.hasAccess) {
      setShowUpgradeModal(true);
      return;
    }

    const now = Date.now();
    const streak = userProgress.current_streak;
    const multiplier = getStreakMultiplier(streak);

    // Use category-weighted XP with streak multiplier
    const baseXp = CATEGORY_XP[task.category] ?? CATEGORY_XP.default;
    const streakXp = Math.round(baseXp * multiplier);

    // Combo window bonus
    const newSessionCount = (now - lastCompletionTime < 5 * 60 * 1000)
      ? sessionCompletions + 1
      : 1;
    const comboBonus = getComboBonus(newSessionCount, now - lastCompletionTime);
    const xpEarned = streakXp + comboBonus;

    setSessionCompletions(newSessionCount);
    setLastCompletionTime(now);
    setLastXpMultiplier(multiplier);

    // Track categories for Energy stat
    setCompletedCategories(prev => {
      const updated = [...prev];
      if (!updated.includes(task.category)) updated.push(task.category);
      return updated;
    });

    const newTotalXp = userProgress.total_xp + xpEarned;
    const newLevel = Math.floor(newTotalXp / 100) + 1;
    const oldLevel = userProgress.level;
    const newQuestsCompleted = totalQuestsCompleted + 1;

    setTasks(tasks.map(t => t.id === task.id ? { ...t, completed: true } : t));
    setUserProgress({
      ...userProgress,
      total_xp: newTotalXp,
      level: newLevel,
    });
    setTotalQuestsCompleted(newQuestsCompleted);

    // Update today XP state immediately
    const newTodayXp = todayXp + xpEarned;
    setTodayXp(newTodayXp);

    // Update category breakdown
    setCategoryBreakdown(prev => ({ ...prev, [task.category]: (prev[task.category] ?? 0) + 1 }));

    // Update best streak
    const newBestStreak = Math.max(bestStreak, streak);
    if (newBestStreak > bestStreak) setBestStreak(newBestStreak);

    setQuestCompleteAnimation({ xpGained: xpEarned });
    setLastXpGain(xpEarned);
    setIsHeroCelebrating(true);

    supabase
      .from('tasks')
      .update({ completed: true, completed_at: new Date().toISOString() })
      .eq('id', task.id)
      .then();

    const todayStr = new Date().toISOString().split('T')[0];
    supabase
      .from('daily_xp_log')
      .upsert(
        { user_id: user.id, log_date: todayStr, xp_earned: newTodayXp, quests_completed: newQuestsCompleted, updated_at: new Date().toISOString() },
        { onConflict: 'user_id,log_date' }
      )
      .then();

    supabase
      .from('user_progress')
      .update({
        total_xp: newTotalXp,
        level: newLevel,
        best_streak: newBestStreak,
        last_activity_date: todayStr,
        updated_at: new Date().toISOString(),
      })
      .eq('user_id', user.id)
      .then();

    setTimeout(() => {
      checkMilestones(newQuestsCompleted, newLevel, streak, oldLevel);
      calculateQuestsUntilNextTreat(newQuestsCompleted, newLevel);
      setShowMotivationalBanner(true);
    }, 2000);

    if (isAnonymous) {
      const newCount = anonymousCompletions + 1;
      setAnonymousCompletions(newCount);

      if (newCount >= 3 && !showSaveProgressModal && !guestDismissedModal) {
        setShowSaveProgressModal(true);
      }
    }
  };

  const calculateQuestsUntilNextTreat = (questsCompleted: number, level: number) => {
    const questCompletedTreats = treats.filter(t => t.milestone_type === 'quests_completed');

    if (questCompletedTreats.length === 0) {
      setQuestsUntilNextTreat(null);
      return;
    }

    let closestDistance = Infinity;

    for (const treat of questCompletedTreats) {
      if (treat.is_recurring) {
        const nextMilestone = Math.ceil(questsCompleted / treat.milestone_value) * treat.milestone_value;
        const distance = nextMilestone - questsCompleted;
        if (distance > 0 && distance < closestDistance) {
          closestDistance = distance;
        }
      } else {
        if (treat.times_claimed === 0 || !treat.last_claimed_at) {
          const distance = treat.milestone_value - questsCompleted;
          if (distance > 0 && distance < closestDistance) {
            closestDistance = distance;
          }
        }
      }
    }

    if (closestDistance === Infinity) {
      setQuestsUntilNextTreat(null);
    } else {
      setQuestsUntilNextTreat(closestDistance);
    }
  };

  const checkMilestones = (questsCompleted: number, level: number, streak: number, oldLevel: number) => {
    const eligibleTreats = treats.filter(treat => {
      if (treat.milestone_type === 'quests_completed') {
        if (treat.is_recurring) {
          return questsCompleted % treat.milestone_value === 0;
        } else {
          return questsCompleted === treat.milestone_value &&
                 (treat.times_claimed === 0 || !treat.last_claimed_at);
        }
      } else if (treat.milestone_type === 'level_reached') {
        if (treat.is_recurring) {
          return level >= treat.milestone_value && level !== oldLevel && level % treat.milestone_value === 0;
        } else {
          return level === treat.milestone_value &&
                 (treat.times_claimed === 0 || !treat.last_claimed_at);
        }
      } else if (treat.milestone_type === 'streak_reached') {
        if (treat.is_recurring) {
          return streak % treat.milestone_value === 0;
        } else {
          return streak === treat.milestone_value &&
                 (treat.times_claimed === 0 || !treat.last_claimed_at);
        }
      }
      return false;
    });

    if (eligibleTreats.length > 0) {
      const treat = eligibleTreats[0];
      let milestoneText = '';

      if (treat.milestone_type === 'quests_completed') {
        milestoneText = `You completed ${questsCompleted} quests!`;
      } else if (treat.milestone_type === 'level_reached') {
        milestoneText = `You reached level ${level}!`;
      } else if (treat.milestone_type === 'streak_reached') {
        milestoneText = `You achieved a ${streak} day streak!`;
      }

      setCelebrationTreat({ treat, milestone: milestoneText });
    }
  };

  const saveTask = async (updatedTask: Task) => {
    setTasks(tasks.map(t => t.id === updatedTask.id ? updatedTask : t));
    setEditingTask(null);

    await supabase
      .from('tasks')
      .update({
        text: updatedTask.text,
        details: updatedTask.details,
        quest_date: updatedTask.quest_date,
        xp_reward: updatedTask.xp_reward,
        updated_at: new Date().toISOString(),
      })
      .eq('id', updatedTask.id);
  };

  const deleteTask = async (taskId: string) => {
    setTasks(tasks.filter(t => t.id !== taskId));
    setEditingTask(null);

    await supabase
      .from('tasks')
      .delete()
      .eq('id', taskId);
  };

  const extendTask = async (task: Task, endDateString: string) => {
    if (!user) return;

    const startDate = new Date(task.quest_date || new Date());
    const endDate = new Date(endDateString);

    const tasksToCreate = [];
    const currentDate = new Date(startDate);
    currentDate.setDate(currentDate.getDate() + 1);

    while (currentDate <= endDate) {
      tasksToCreate.push({
        user_id: user.id,
        text: task.text,
        details: task.details,
        category: task.category,
        xp_reward: task.xp_reward,
        quest_date: formatDateForDb(new Date(currentDate)),
      });
      currentDate.setDate(currentDate.getDate() + 1);
    }

    if (tasksToCreate.length > 0) {
      await supabase
        .from('tasks')
        .insert(tasksToCreate);

      loadTasks(user.id, selectedDate);
    }

    setEditingTask(null);
  };

  const toggleProjectSubtask = async (subtask: ProjectSubtask & { project: Project }) => {
    if (!isAnonymous && !trialStatus.hasAccess) {
      setShowUpgradeModal(true);
      return;
    }

    const newCompleted = !subtask.completed;

    setProjectSubtasks(projectSubtasks.map(st =>
      st.id === subtask.id ? { ...st, completed: newCompleted } : st
    ));

    await supabase
      .from('project_subtasks')
      .update({ completed: newCompleted })
      .eq('id', subtask.id);

    if (newCompleted && user && userProgress) {
      const now = Date.now();
      const streak = userProgress.current_streak;
      const multiplier = getStreakMultiplier(streak);
      const newSessionCount = (now - lastCompletionTime < 5 * 60 * 1000)
        ? sessionCompletions + 1
        : 1;
      const comboBonus = getComboBonus(newSessionCount, now - lastCompletionTime);
      const xpReward = Math.round(15 * multiplier) + comboBonus;

      setSessionCompletions(newSessionCount);
      setLastCompletionTime(now);

      const newTotalXp = userProgress.total_xp + xpReward;
      const newLevel = Math.floor(newTotalXp / 100) + 1;
      const oldLevel = userProgress.level;
      const newQuestsCompleted = totalQuestsCompleted + 1;

      setUserProgress({
        ...userProgress,
        total_xp: newTotalXp,
        level: newLevel,
      });
      setTotalQuestsCompleted(newQuestsCompleted);

      setQuestCompleteAnimation({ xpGained: xpReward });
      setLastXpGain(xpReward);
      setIsHeroCelebrating(true);

      supabase
        .from('user_progress')
        .update({
          total_xp: newTotalXp,
          level: newLevel,
          last_activity_date: new Date().toISOString().split('T')[0],
          updated_at: new Date().toISOString(),
        })
        .eq('user_id', user.id)
        .then();

      setTimeout(() => {
        checkMilestones(newQuestsCompleted, newLevel, userProgress.current_streak, oldLevel);
        calculateQuestsUntilNextTreat(newQuestsCompleted, newLevel);
        setShowMotivationalBanner(true);
      }, 2000);

      if (isAnonymous) {
        const newCount = anonymousCompletions + 1;
        setAnonymousCompletions(newCount);

        if (newCount >= 3 && !showSaveProgressModal) {
          setShowSaveProgressModal(true);
        }
      }
    }
  };

  const saveSubtask = async (updatedSubtask: ProjectSubtask) => {
    setProjectSubtasks(projectSubtasks.map(st =>
      st.id === updatedSubtask.id ? { ...st, ...updatedSubtask } : st
    ));
    setEditingSubtask(null);

    await supabase
      .from('project_subtasks')
      .update({
        title: updatedSubtask.title,
        description: updatedSubtask.description,
        updated_at: new Date().toISOString(),
      })
      .eq('id', updatedSubtask.id);
  };

  const deleteSubtask = async (subtaskId: string) => {
    setProjectSubtasks(projectSubtasks.filter(st => st.id !== subtaskId));
    setEditingSubtask(null);

    await supabase
      .from('project_subtasks')
      .delete()
      .eq('id', subtaskId);
  };

  const handleFoodLogged = async () => {
    if (!user || !userProgress) return;

    const xpReward = 10;
    const newTotalXp = userProgress.total_xp + xpReward;
    const newLevel = Math.floor(newTotalXp / 100) + 1;
    const oldLevel = userProgress.level;
    const newQuestsCompleted = totalQuestsCompleted + 1;

    setUserProgress({
      ...userProgress,
      total_xp: newTotalXp,
      level: newLevel,
    });
    setTotalQuestsCompleted(newQuestsCompleted);

    setQuestCompleteAnimation({ xpGained: xpReward });

    supabase
      .from('user_progress')
      .update({
        total_xp: newTotalXp,
        level: newLevel,
        last_activity_date: new Date().toISOString().split('T')[0],
        updated_at: new Date().toISOString(),
      })
      .eq('user_id', user.id)
      .then();

    setTimeout(() => {
      checkMilestones(newQuestsCompleted, newLevel, userProgress.current_streak, oldLevel);
      calculateQuestsUntilNextTreat(newQuestsCompleted, newLevel);
      setShowMotivationalBanner(true);
    }, 2000);

    if (isAnonymous) {
      const newCount = anonymousCompletions + 1;
      setAnonymousCompletions(newCount);

      if (newCount >= 3 && !showSaveProgressModal && !guestDismissedModal) {
        setShowSaveProgressModal(true);
      }
    }

    if (user) {
      loadFoodLogs(user.id, selectedDate);
    }
  };

  const claimTreat = async () => {
    if (!celebrationTreat) return;

    const { treat } = celebrationTreat;

    await supabase
      .from('treats')
      .update({
        last_claimed_at: new Date().toISOString(),
        times_claimed: treat.times_claimed + 1,
        updated_at: new Date().toISOString(),
      })
      .eq('id', treat.id);

    setTreats(treats.map(t =>
      t.id === treat.id
        ? { ...t, last_claimed_at: new Date().toISOString(), times_claimed: t.times_claimed + 1 }
        : t
    ));

    setCelebrationTreat(null);
  };

  const getXpForNextLevel = () => {
    if (!userProgress) return 100;
    return (userProgress.level * 100) - userProgress.total_xp;
  };

  const getXpProgress = () => {
    if (!userProgress) return 0;
    const currentLevelXp = userProgress.total_xp % 100;
    return (currentLevelXp / 100) * 100;
  };

  const formatDate = (date: Date = new Date()) => {
    return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  };

  const formatDateShort = (date: Date) => {
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const formatDateForDb = (date: Date) => {
    return date.toISOString().split('T')[0];
  };

  const isToday = (date: Date) => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  const goToPreviousDay = () => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() - 1);
    setSelectedDate(newDate);
  };

  const goToNextDay = () => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() + 1);
    setSelectedDate(newDate);
  };

  const goToToday = () => {
    setSelectedDate(new Date());
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartX(e.touches[0].clientX);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const touchEndX = e.changedTouches[0].clientX;
    const diff = touchStartX - touchEndX;

    if (Math.abs(diff) > 50) {
      if (diff > 0) {
        goToNextDay();
      } else {
        goToPreviousDay();
      }
    }
  };

  const getCategoryIcon = (category: string) => {
    const iconProps = { className: "w-4 h-4", strokeWidth: 2.5 };
    switch (category) {
      case 'Work': return <Briefcase {...iconProps} />;
      case 'Home': return <Home {...iconProps} />;
      case 'Personal': return <User {...iconProps} />;
      case 'Health': return <Heart {...iconProps} />;
      case 'Finance': return <DollarSign {...iconProps} />;
      case 'Shopping': return <ShoppingCart {...iconProps} />;
      case 'Family': return <Users {...iconProps} />;
      case 'Education': return <GraduationCap {...iconProps} />;
      default: return <Tag {...iconProps} />;
    }
  };

  const getCategoryColors = (category: string) => {
    switch (category) {
      case 'Work': return 'from-blue-400 to-indigo-400';
      case 'Home': return 'from-green-400 to-emerald-400';
      case 'Personal': return 'from-purple-400 to-pink-400';
      case 'Health': return 'from-red-400 to-rose-400';
      case 'Finance': return 'from-yellow-400 to-amber-400';
      case 'Shopping': return 'from-orange-400 to-pink-400';
      case 'Family': return 'from-teal-400 to-cyan-400';
      case 'Education': return 'from-violet-400 to-purple-400';
      default: return 'from-gray-400 to-slate-400';
    }
  };

  // XP weights by category — harder habits = more XP
  const CATEGORY_XP: Record<string, number> = {
    Health: 35,
    Finance: 30,
    Work: 28,
    Education: 28,
    Personal: 25,
    Family: 22,
    Home: 20,
    Shopping: 15,
    default: 25,
  };

  const getStreakMultiplier = (streak: number): number => {
    if (streak >= 14) return 2.0;
    if (streak >= 7)  return 1.5;
    if (streak >= 3)  return 1.25;
    return 1.0;
  };

  const getComboBonus = (sessionCount: number, timeSinceLast: number): number => {
    const COMBO_WINDOW_MS = 5 * 60 * 1000; // 5 minutes
    if (timeSinceLast > COMBO_WINDOW_MS) return 0;
    if (sessionCount >= 5) return 20;
    if (sessionCount >= 3) return 10;
    return 0;
  };

  const calcXpReward = (category: string, streak: number): number => {
    const base = CATEGORY_XP[category] ?? CATEGORY_XP.default;
    const multiplier = getStreakMultiplier(streak);
    return Math.round(base * multiplier);
  };

  const incompleteTasks = tasks.filter(t => !t.completed);

  if (authLoading || (user && isLoading)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-blue-600 via-purple-600 to-pink-500">
        <div className="glass-panel p-8 rounded-3xl">
          <div className="animate-pulse text-white text-xl">Loading...</div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen overflow-x-hidden"
      style={{
        background: 'linear-gradient(160deg, #0f0628 0%, #1a0a3d 20%, #2d0a6e 40%, #4a0e82 55%, #7c1fa0 70%, #c026d3 85%, #ec4899 100%)',
      }}
    >
      {/* Animated background energy lines */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 40px, rgba(192,38,211,0.3) 40px, rgba(192,38,211,0.3) 41px)',
          }}
        />
        <div className="absolute inset-0 opacity-5"
          style={{
            backgroundImage: 'repeating-linear-gradient(-45deg, transparent, transparent 60px, rgba(56,189,248,0.5) 60px, rgba(56,189,248,0.5) 61px)',
          }}
        />
      </div>

      <TrialReminder />

      <div className="sticky top-0 z-30 backdrop-blur-md pb-3"
        style={{ background: 'linear-gradient(180deg, rgba(15,6,40,0.97) 0%, rgba(26,10,61,0.95) 70%, transparent 100%)' }}
      >
        <div className="px-2.5 sm:px-3 md:px-4 pt-3 sm:pt-4">
          <div className="max-w-2xl mx-auto space-y-2 sm:space-y-3">
            <div className="flex items-center justify-between gap-2 sm:gap-3">
              <DastardlyLogo />
              <div className="flex items-center gap-2 sm:gap-3">
                <div className="relative">
                  <button
                    onClick={() => setShowUserMenu(!showUserMenu)}
                    className="glass-panel w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center text-white hover:bg-white/20 transition-all active:scale-95"
                    title="User Menu"
                  >
                    <MoreVertical className="w-5 h-5" />
                  </button>
                {showUserMenu && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setShowUserMenu(false)}
                    />
                    <div className="absolute right-0 top-12 z-50 glass-panel rounded-2xl shadow-2xl p-2 min-w-[180px] border border-white/20">
                      <button
                        onClick={() => {
                          setShowUserMenu(false);
                          navigate('/subscription');
                        }}
                        className={`w-full px-4 py-3 rounded-xl flex items-center gap-3 text-white hover:bg-white/20 transition-all text-left active:scale-95 ${
                          subscription?.subscription_status === 'active'
                            ? 'bg-gradient-to-r from-yellow-400/20 to-orange-400/20'
                            : ''
                        }`}
                      >
                        <Crown className={`w-4 h-4 ${
                          subscription?.subscription_status === 'active'
                            ? 'text-yellow-300'
                            : 'text-white'
                        }`} />
                        <span className="text-sm">{subscription?.subscription_status === 'active' ? 'Premium Active' : 'Upgrade'}</span>
                      </button>
                      <button
                        onClick={() => {
                          setShowUserMenu(false);
                          signOut();
                        }}
                        className="w-full px-4 py-3 rounded-xl flex items-center gap-3 text-white hover:bg-white/20 transition-all text-left mt-1 active:scale-95"
                      >
                        <LogOut className="w-4 h-4" />
                        <span className="text-sm">Sign Out</span>
                      </button>
                    </div>
                  </>
                )}
                </div>
              </div>
            </div>

            {/* Quest Input — first thing you see, immediate task entry */}
            <div className="relative">
              <div className="absolute inset-0 rounded-2xl blur-xl opacity-70 animate-pulse"
                style={{ background: 'linear-gradient(135deg, rgba(192,38,211,0.5), rgba(56,189,248,0.4), rgba(236,72,153,0.5))' }}
              />
              <div
                className="relative p-3 sm:p-5 rounded-2xl border-2 anime-card-shine overflow-hidden"
                style={{
                  background: 'rgba(15,6,40,0.75)',
                  backdropFilter: 'blur(20px)',
                  borderColor: 'transparent',
                  backgroundClip: 'padding-box',
                  boxShadow: '0 0 0 2px rgba(192,38,211,0.6), 0 20px 40px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.1)',
                }}
              >
                {/* Top accent line */}
                <div className="absolute top-0 left-0 right-0 h-0.5 anime-frame-shimmer" />
                <div className="flex items-center gap-2 sm:gap-4 md:gap-5">
                  <Sparkles className="w-6 h-6 sm:w-8 sm:h-8 text-fuchsia-300 animate-pulse flex-shrink-0" strokeWidth={2.5} />
                  <input
                    type="text"
                    value={newTaskText}
                    onChange={(e) => setNewTaskText(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && addTask()}
                    placeholder="What's your next win?"
                    disabled={isDetectingCategory}
                    className="flex-1 bg-transparent text-white placeholder-white/50 outline-none text-base sm:text-xl font-light disabled:opacity-50 min-w-0"
                    autoFocus
                  />
                  <button
                    onClick={addTask}
                    disabled={isDetectingCategory || !newTaskText.trim()}
                    className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl flex items-center justify-center transition-all active:scale-90 shadow-2xl disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100 flex-shrink-0"
                    style={{
                      background: 'linear-gradient(135deg, #c026d3, #7c3aed, #0ea5e9)',
                      boxShadow: '0 0 20px rgba(192,38,211,0.6), 0 0 40px rgba(124,58,237,0.3)',
                    }}
                  >
                    {isDetectingCategory ? (
                      <div className="w-5 h-5 sm:w-6 sm:h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <Plus className="w-6 h-6 sm:w-7 sm:h-7 text-white" strokeWidth={3} />
                    )}
                  </button>
                </div>
                {isDetectingCategory && (
                  <div className="mt-2 flex items-center gap-2 text-fuchsia-300/80 text-xs">
                    <Sparkles className="w-3 h-3 animate-pulse" />
                    <span className="font-anime tracking-wider">AI CATEGORIZING...</span>
                  </div>
                )}
                {/* Bottom accent line */}
                <div className="absolute bottom-0 left-0 right-0 h-0.5 anime-frame-shimmer" style={{ animationDelay: '2s' }} />
              </div>
            </div>

            {/* Date switcher + mini stats — always visible in header */}
            <div className="flex items-center gap-2">
              <div
                className="flex items-center gap-1 flex-1 p-1.5 rounded-xl"
                style={{
                  background: 'rgba(15,6,40,0.7)',
                  backdropFilter: 'blur(20px)',
                  border: '1px solid rgba(192,38,211,0.2)',
                }}
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
              >
                <button
                  onClick={goToPreviousDay}
                  className="w-7 h-7 rounded-lg flex items-center justify-center transition-all active:scale-90 flex-shrink-0"
                  style={{ background: 'rgba(192,38,211,0.15)' }}
                >
                  <ChevronLeft className="w-3.5 h-3.5 text-fuchsia-300" />
                </button>
                <div className="flex-1 text-center">
                  <div className="text-white text-xs font-medium font-anime tracking-wide leading-tight">
                    {formatDate(selectedDate)}
                  </div>
                  {!isToday(selectedDate) && (
                    <button onClick={goToToday} className="text-fuchsia-300 text-xs font-anime tracking-wider leading-none">
                      TODAY
                    </button>
                  )}
                </div>
                <button
                  onClick={goToNextDay}
                  className="w-7 h-7 rounded-lg flex items-center justify-center transition-all active:scale-90 flex-shrink-0"
                  style={{ background: 'rgba(192,38,211,0.15)' }}
                >
                  <ChevronRight className="w-3.5 h-3.5 text-fuchsia-300" />
                </button>
              </div>
              {/* Compact stats */}
              <div className="flex gap-1.5">
                <div className="flex flex-col items-center px-2 py-1 rounded-xl" style={{ background: 'rgba(15,6,40,0.7)', border: '1px solid rgba(251,191,36,0.25)' }}>
                  <span className="text-white text-xs font-bold font-anime leading-none">{userProgress?.level ?? 1}</span>
                  <span className="text-yellow-300/60 text-xs font-anime leading-none" style={{ fontSize: '9px' }}>LVL</span>
                </div>
                <div className="flex flex-col items-center px-2 py-1 rounded-xl" style={{ background: 'rgba(15,6,40,0.7)', border: '1px solid rgba(249,115,22,0.25)' }}>
                  <span className="text-white text-xs font-bold font-anime leading-none">{userProgress?.current_streak ?? 0}</span>
                  <span className="text-orange-300/60 text-xs font-anime leading-none" style={{ fontSize: '9px' }}>STK</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>

      <div className="px-2.5 sm:px-3 md:px-4 pb-36 relative z-10">
        <div className="max-w-2xl mx-auto space-y-2.5 sm:space-y-3">

        {activeView === 'tasks' && (
          <>
            <div className="space-y-2.5 sm:space-y-2.5">
              {incompleteTasks.length === 0 && projectSubtasks.filter(st => !st.completed).length === 0 ? (
                <div
                  className="p-6 sm:p-10 rounded-2xl text-center border anime-neon-border"
                  style={{
                    background: 'rgba(15,6,40,0.6)',
                    backdropFilter: 'blur(20px)',
                  }}
                >
                  <Sparkles className="w-10 h-10 text-fuchsia-400/60 mx-auto mb-3 animate-pulse" strokeWidth={2} />
                  <div className="text-white/60 text-sm font-anime tracking-wider">NO ACTIVE QUESTS</div>
                  <div className="text-white/40 text-xs mt-1">Add one above to begin your mission.</div>
                </div>
              ) : (
                <>
                  {incompleteTasks.map((task, index) => (
                    <div
                      key={task.id}
                      className="relative p-3 sm:p-5 rounded-xl flex items-start gap-2.5 sm:gap-4 cursor-pointer transition-all animate-slide-in overflow-hidden anime-card-shine group"
                      style={{
                        animationDelay: `${index * 50}ms`,
                        background: 'rgba(15,6,40,0.7)',
                        backdropFilter: 'blur(20px)',
                        border: '1px solid rgba(192,38,211,0.3)',
                        boxShadow: '0 0 0 1px rgba(56,189,248,0.1), 0 4px 20px rgba(0,0,0,0.4)',
                      }}
                      onClick={() => setEditingTask(task)}
                    >
                      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-fuchsia-400/50 to-transparent" />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 sm:gap-2 mb-2 flex-wrap">
                          <span className={`px-2 py-0.5 sm:px-3 sm:py-1.5 rounded-full bg-gradient-to-r ${getCategoryColors(task.category)} text-white text-xs font-medium flex items-center gap-1`}>
                            {getCategoryIcon(task.category)}
                            <span className="hidden sm:inline">{task.category}</span>
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-gradient-to-r from-cyan-400 to-blue-400 text-white text-xs font-medium">
                            +{task.xp_reward} XP
                          </span>
                        </div>
                        <p className="text-white text-sm sm:text-lg break-words">{task.text}</p>
                        {task.details && (
                          <p className="text-white/70 text-xs sm:text-sm mt-2 line-clamp-2 break-words">{task.details}</p>
                        )}
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          completeTask(task);
                        }}
                        className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center transition-all active:scale-90 flex-shrink-0"
                        style={{
                          background: 'linear-gradient(135deg, #10b981, #059669)',
                          boxShadow: '0 0 16px rgba(16,185,129,0.6), 0 0 32px rgba(16,185,129,0.3)',
                        }}
                      >
                        <CheckCircle className="w-5 h-5 sm:w-6 sm:h-6 text-white" strokeWidth={2.5} />
                      </button>
                    </div>
                  ))}

                  {projectSubtasks.filter(st => !st.completed).map((subtask, index) => (
                    <div
                      key={subtask.id}
                      className="relative p-3 sm:p-5 rounded-xl flex items-start gap-2.5 sm:gap-4 cursor-pointer transition-all animate-slide-in overflow-hidden anime-card-shine"
                      style={{
                        animationDelay: `${(incompleteTasks.length + index) * 50}ms`,
                        background: 'rgba(15,6,40,0.7)',
                        backdropFilter: 'blur(20px)',
                        border: '1px solid rgba(124,58,237,0.4)',
                        boxShadow: '0 0 0 1px rgba(236,72,153,0.1), 0 4px 20px rgba(0,0,0,0.4)',
                      }}
                      onClick={() => setEditingSubtask(subtask)}
                    >
                      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-violet-400/50 to-transparent" />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 sm:gap-2 mb-2 flex-wrap">
                          <span className="px-2 py-0.5 sm:px-3 sm:py-1.5 rounded-full bg-gradient-to-r from-purple-400 to-pink-400 text-white text-xs font-medium flex items-center gap-1">
                            <FolderKanban className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline">Project</span>
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-gradient-to-r from-cyan-400 to-blue-400 text-white text-xs font-medium">
                            +15 XP
                          </span>
                        </div>
                        <p className="text-white text-sm sm:text-lg break-words">{subtask.title}</p>
                        <p className="text-white/50 text-xs sm:text-sm mt-1 break-words">
                          {subtask.project.title}
                        </p>
                        {subtask.description && (
                          <p className="text-white/70 text-xs sm:text-sm mt-2 line-clamp-2 break-words">{subtask.description}</p>
                        )}
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleProjectSubtask(subtask);
                        }}
                        className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center transition-all active:scale-90 flex-shrink-0"
                        style={{
                          background: 'linear-gradient(135deg, #10b981, #059669)',
                          boxShadow: '0 0 16px rgba(16,185,129,0.6), 0 0 32px rgba(16,185,129,0.3)',
                        }}
                      >
                        <CheckCircle className="w-5 h-5 sm:w-6 sm:h-6 text-white" strokeWidth={2.5} />
                      </button>
                    </div>
                  ))}

                  {foodLogs.map((log, index) => (
                    <div
                      key={log.id}
                      className="relative p-3 sm:p-5 rounded-xl flex items-start gap-2.5 sm:gap-4 transition-all animate-slide-in overflow-hidden"
                      style={{
                        animationDelay: `${(incompleteTasks.length + projectSubtasks.filter(st => !st.completed).length + index) * 50}ms`,
                        background: 'rgba(15,6,40,0.7)',
                        backdropFilter: 'blur(20px)',
                        border: '1px solid rgba(251,146,60,0.3)',
                        boxShadow: '0 4px 20px rgba(0,0,0,0.4)',
                      }}
                    >
                      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-orange-400/50 to-transparent" />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 sm:gap-2 mb-2 flex-wrap">
                          <span className="px-2 py-0.5 sm:px-3 sm:py-1.5 rounded-full bg-gradient-to-r from-orange-400 to-pink-400 text-white text-xs font-medium flex items-center gap-1">
                            <Utensils className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline">Food</span>
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-gradient-to-r from-cyan-400 to-blue-400 text-white text-xs font-medium">
                            +{log.xp_reward} XP
                          </span>
                        </div>
                        <p className="text-white text-sm sm:text-lg break-words capitalize">{log.meal_type}</p>
                        {log.food_name && (
                          <p className="text-white/70 text-xs sm:text-sm mt-1 break-words">{log.food_name}</p>
                        )}
                        {(log.portion || log.calories) && (
                          <p className="text-white/50 text-xs mt-1">
                            {log.portion && <span>{log.portion}</span>}
                            {log.portion && log.calories && <span> • </span>}
                            {log.calories && <span>{log.calories} cal</span>}
                          </p>
                        )}
                      </div>
                      <div
                        className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                        style={{
                          background: 'linear-gradient(135deg, #10b981, #059669)',
                          boxShadow: '0 0 16px rgba(16,185,129,0.5)',
                        }}
                      >
                        <CheckCircle className="w-5 h-5 sm:w-6 sm:h-6 text-white" strokeWidth={2.5} />
                      </div>
                    </div>
                  ))}
                </>
              )}
            </div>
          </>
        )}

        {activeView === 'writing' && <Writing />}

        {activeView === 'shopping' && <ShoppingList />}

        {activeView === 'projects' && <ProjectPlanning />}

        {activeView === 'treats' && <TreatsManager />}

        {activeView === 'food' && <FoodTracker selectedDate={selectedDate} onFoodLogged={handleFoodLogged} />}

        {/* Hero Card — always visible below all content */}
        <HeroCard
          level={userProgress?.level ?? 1}
          totalXp={userProgress?.total_xp ?? 0}
          streak={userProgress?.current_streak ?? 0}
          bestStreak={bestStreak}
          isCelebrating={isHeroCelebrating}
          lastXpGain={lastXpGain}
          lastXpMultiplier={lastXpMultiplier}
          totalQuestsCompleted={totalQuestsCompleted}
          sessionCompletions={sessionCompletions}
          completedCategories={completedCategories}
          todayXp={todayXp}
          weeklyXpData={weeklyXpData}
          categoryBreakdown={categoryBreakdown}
          onAnimationEnd={() => setIsHeroCelebrating(false)}
        />

        <div className="fixed bottom-0 left-0 right-0 z-40 px-2.5 sm:px-3 md:px-4 pb-3 pt-2"
          style={{ background: 'linear-gradient(0deg, rgba(15,6,40,0.98) 0%, rgba(15,6,40,0.95) 80%, transparent 100%)' }}
        >
          <div className="max-w-2xl mx-auto space-y-2">
          {/* Anime nav bar */}
          <div
            className="p-2 rounded-2xl"
            style={{
              background: 'rgba(15,6,40,0.9)',
              backdropFilter: 'blur(24px)',
              border: '1px solid rgba(192,38,211,0.25)',
              boxShadow: '0 0 20px rgba(192,38,211,0.1), 0 -4px 20px rgba(0,0,0,0.4)',
            }}
          >
          <div className="grid grid-cols-9 gap-1.5 sm:gap-2 w-full">
            {([
              { view: 'tasks' as const, icon: <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-white" strokeWidth={2.5} />, label: 'Quests', activeGrad: 'from-blue-500 via-cyan-400 to-teal-400', glowColor: 'rgba(56,189,248,0.7)', onClick: () => setActiveView('tasks') },
              { view: 'treats' as const, icon: <Gift className="w-4 h-4 sm:w-5 sm:h-5 text-white" strokeWidth={2.5} />, label: 'Treats', activeGrad: 'from-pink-500 to-rose-400', glowColor: 'rgba(251,113,133,0.7)', onClick: () => setActiveView('treats') },
              { view: 'writing' as const, icon: <BookOpen className="w-4 h-4 sm:w-5 sm:h-5 text-white" strokeWidth={2.5} />, label: 'Writing', activeGrad: 'from-fuchsia-500 to-pink-400', glowColor: 'rgba(192,38,211,0.7)', onClick: () => setActiveView('writing') },
              { view: 'shopping' as const, icon: <ShoppingCart className="w-4 h-4 sm:w-5 sm:h-5 text-white" strokeWidth={2.5} />, label: 'Shopping', activeGrad: 'from-orange-500 to-amber-400', glowColor: 'rgba(251,146,60,0.7)', onClick: () => setActiveView('shopping') },
              { view: 'food' as const, icon: <Utensils className="w-4 h-4 sm:w-5 sm:h-5 text-white" strokeWidth={2.5} />, label: 'Food Log', activeGrad: 'from-orange-400 to-pink-500', glowColor: 'rgba(251,146,60,0.7)', onClick: () => setActiveView('food') },
            ].map(({ view, icon, label, activeGrad, glowColor, onClick }) => (
              <div key={view} className="relative group">
                <button
                  onClick={onClick}
                  className={`w-full aspect-square rounded-xl flex items-center justify-center transition-all duration-200 active:scale-90 hover:scale-105 ${
                    activeView === view ? `bg-gradient-to-br ${activeGrad} scale-105` : ''
                  }`}
                  style={activeView === view
                    ? { boxShadow: `0 0 16px 4px ${glowColor}, 0 0 32px 8px ${glowColor.replace('0.7','0.3')}` }
                    : { background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }
                  }
                >
                  {icon}
                </button>
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-black/90 text-fuchsia-300 text-xs rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-150 pointer-events-none z-50 font-anime tracking-wider border border-fuchsia-500/30">
                  {label}
                  <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-black/90" />
                </div>
              </div>
            )))}

            <div className="relative group">
              <button
                onClick={() => setShowCalendarModal(true)}
                className="w-full aspect-square rounded-xl flex items-center justify-center transition-all duration-200 active:scale-90 hover:scale-105"
                style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}
              >
                <Calendar className="w-4 h-4 sm:w-5 sm:h-5 text-white" strokeWidth={2.5} />
              </button>
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-black/90 text-fuchsia-300 text-xs rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-150 pointer-events-none z-50 font-anime tracking-wider border border-fuchsia-500/30">
                Calendar
                <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-black/90" />
              </div>
            </div>

            <div className="relative group">
              <button
                onClick={() => setActiveView('projects')}
                className={`w-full aspect-square rounded-xl flex items-center justify-center transition-all duration-200 active:scale-90 hover:scale-105 ${
                  activeView === 'projects' ? 'bg-gradient-to-r from-emerald-500 to-teal-400 scale-105' : ''
                }`}
                style={activeView === 'projects'
                  ? { boxShadow: '0 0 16px 4px rgba(52,211,153,0.7), 0 0 32px 8px rgba(52,211,153,0.3)' }
                  : { background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }
                }
              >
                <FolderKanban className="w-4 h-4 sm:w-5 sm:h-5 text-white" strokeWidth={2.5} />
              </button>
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-black/90 text-fuchsia-300 text-xs rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-150 pointer-events-none z-50 font-anime tracking-wider border border-fuchsia-500/30">
                Projects
                <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-black/90" />
              </div>
            </div>

            <div className="relative group">
              <a
                href="https://amzn.to/4uobaQF"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full aspect-square rounded-xl flex items-center justify-center transition-all duration-200 active:scale-90 hover:scale-105 block"
                style={{
                  background: 'linear-gradient(135deg, #064e3b 0%, #065f46 60%, #047857 100%)',
                  animation: 'dealsPulse 2s ease-in-out infinite',
                }}
              >
                <svg viewBox="0 0 32 32" className="w-4 h-4 sm:w-6 sm:h-6" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M5 5 L18 5 L27 14 L16 25 L5 14 Z" fill="#bbf7d0" stroke="#34d399" strokeWidth="1"/>
                  <circle cx="10" cy="10" r="2" fill="#065f46"/>
                  <path d="M15 8 L11 16 L15 16 L13 24 L21 13 L17 13 L20 8 Z" fill="#fbbf24" stroke="#f59e0b" strokeWidth="0.5"/>
                </svg>
              </a>
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-black/80 text-white text-xs rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-150 pointer-events-none z-50">
                Deals
                <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-black/80" />
              </div>
            </div>

            <div className="relative group">
              <a
                href="https://fat-cop.net/"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full aspect-square rounded-xl flex items-center justify-center transition-all duration-200 active:scale-90 hover:scale-105 hover:[box-shadow:0_0_14px_3px_rgba(253,200,48,0.7)] block"
                style={{ background: 'linear-gradient(135deg, #f37335 0%, #fdc830 100%)' }}
              >
                <svg viewBox="0 0 32 32" className="w-5 h-5 sm:w-7 sm:h-7" fill="none" xmlns="http://www.w3.org/2000/svg">
                  {/* hat */}
                  <rect x="9" y="5" width="14" height="4" rx="1.5" fill="#1a1a2e"/>
                  <rect x="7" y="8" width="18" height="2" rx="1" fill="#1a1a2e"/>
                  <rect x="13" y="5" width="6" height="1.5" rx="0.75" fill="#fdc830"/>
                  {/* badge on hat */}
                  <circle cx="16" cy="6" r="1" fill="#fdc830"/>
                  {/* face */}
                  <ellipse cx="16" cy="14" rx="6" ry="5.5" fill="#f5c5a3"/>
                  {/* cheeks */}
                  <ellipse cx="12.5" cy="15" rx="1.5" ry="1" fill="#f0937a" opacity="0.6"/>
                  <ellipse cx="19.5" cy="15" rx="1.5" ry="1" fill="#f0937a" opacity="0.6"/>
                  {/* eyes */}
                  <circle cx="14" cy="13" r="1" fill="#333"/>
                  <circle cx="18" cy="13" r="1" fill="#333"/>
                  <circle cx="14.3" cy="12.7" r="0.3" fill="white"/>
                  <circle cx="18.3" cy="12.7" r="0.3" fill="white"/>
                  {/* mustache */}
                  <path d="M13 16 Q14.5 17.5 16 16 Q17.5 17.5 19 16" stroke="#5a3010" strokeWidth="1.2" strokeLinecap="round" fill="none"/>
                  {/* body - big belly */}
                  <ellipse cx="16" cy="24" rx="7" ry="6" fill="#1a3a6b"/>
                  {/* belt */}
                  <rect x="9.5" y="24" width="13" height="2" rx="1" fill="#8B4513"/>
                  <rect x="14.5" y="23.5" width="3" height="3" rx="0.5" fill="#fdc830"/>
                  {/* shirt buttons */}
                  <circle cx="16" cy="22" r="0.5" fill="white"/>
                  <circle cx="16" cy="20" r="0.5" fill="white"/>
                  {/* donut */}
                  <circle cx="24" cy="12" r="3.5" fill="#f5c5a3"/>
                  <circle cx="24" cy="12" r="1.5" fill="white"/>
                  <path d="M21 10 Q24 8 27 10" stroke="#e87c6f" strokeWidth="1" strokeLinecap="round" fill="none"/>
                  <circle cx="22" cy="11" r="0.4" fill="#e87c6f"/>
                  <circle cx="25" cy="10" r="0.4" fill="#a0d9f0"/>
                  <circle cx="23.5" cy="13.5" r="0.4" fill="#a8d88a"/>
                </svg>
              </a>
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-black/90 text-fuchsia-300 text-xs rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-150 pointer-events-none z-50 font-anime tracking-wider border border-fuchsia-500/30">
                Fat Cop Game
                <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-black/90" />
              </div>
            </div>
          </div>
          </div>{/* end anime nav wrapper */}
          </div>
        </div>

        </div>{/* end max-w-2xl */}
      </div>{/* end scrollable content */}

        {showCalendarModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
            <div className="glass-panel rounded-3xl p-6 max-w-md w-full glow-strong shadow-2xl animate-slide-in">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-white text-2xl font-bold glow-text">Quest Calendar</h3>
                <button
                  onClick={() => setShowCalendarModal(false)}
                  className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-all"
                >
                  <X className="w-5 h-5 text-white" />
                </button>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between mb-4">
                  <button
                    onClick={() => {
                      const newDate = new Date(selectedDate);
                      newDate.setMonth(newDate.getMonth() - 1);
                      setSelectedDate(newDate);
                    }}
                    className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-all"
                  >
                    <ChevronLeft className="w-5 h-5 text-white" />
                  </button>

                  <div className="text-white text-lg font-semibold">
                    {selectedDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                  </div>

                  <button
                    onClick={() => {
                      const newDate = new Date(selectedDate);
                      newDate.setMonth(newDate.getMonth() + 1);
                      setSelectedDate(newDate);
                    }}
                    className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-all"
                  >
                    <ChevronRight className="w-5 h-5 text-white" />
                  </button>
                </div>

                <div className="grid grid-cols-7 gap-2">
                  {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                    <div key={day} className="text-white/70 text-xs text-center font-semibold py-2">
                      {day}
                    </div>
                  ))}

                  {(() => {
                    const year = selectedDate.getFullYear();
                    const month = selectedDate.getMonth();
                    const firstDay = new Date(year, month, 1).getDay();
                    const daysInMonth = new Date(year, month + 1, 0).getDate();
                    const days = [];

                    for (let i = 0; i < firstDay; i++) {
                      days.push(<div key={`empty-${i}`} />);
                    }

                    for (let day = 1; day <= daysInMonth; day++) {
                      const date = new Date(year, month, day);
                      const isSelected = date.toDateString() === selectedDate.toDateString();
                      const isTodayDate = isToday(date);

                      days.push(
                        <button
                          key={day}
                          onClick={() => {
                            setSelectedDate(date);
                            setShowCalendarModal(false);
                          }}
                          className={`aspect-square rounded-full flex items-center justify-center text-sm transition-all ${
                            isSelected
                              ? 'bg-gradient-to-br from-blue-400 to-purple-400 text-white font-bold scale-110 glow-strong'
                              : isTodayDate
                              ? 'bg-white/20 text-white font-semibold'
                              : 'bg-white/5 text-white/70 hover:bg-white/10 hover:text-white'
                          }`}
                        >
                          {day}
                        </button>
                      );
                    }

                    return days;
                  })()}
                </div>

                <button
                  onClick={() => {
                    goToToday();
                    setShowCalendarModal(false);
                  }}
                  className="w-full py-3 rounded-2xl bg-gradient-to-r from-cyan-400 to-blue-400 text-white font-semibold glow-button transition-all hover:scale-105"
                >
                  Go to Today
                </button>
              </div>
            </div>
          </div>
        )}

        {editingTask && (
          <QuestEditModal
            task={editingTask}
            onClose={() => setEditingTask(null)}
            onSave={saveTask}
            onDelete={deleteTask}
            onExtend={extendTask}
          />
        )}

        {editingSubtask && (
          <SubtaskEditModal
            subtask={editingSubtask}
            onClose={() => setEditingSubtask(null)}
            onSave={saveSubtask}
            onDelete={deleteSubtask}
          />
        )}

        {questCompleteAnimation && (
          <QuestCompleteAnimation
            xpGained={questCompleteAnimation.xpGained}
            onComplete={() => setQuestCompleteAnimation(null)}
          />
        )}

        {showMotivationalBanner && (
          <MotivationalBanner
            questsUntilNextTreat={questsUntilNextTreat}
            totalQuestsCompleted={totalQuestsCompleted}
            onDismiss={() => setShowMotivationalBanner(false)}
          />
        )}

        {celebrationTreat && (
          <CelebrationModal
            treat={celebrationTreat.treat}
            milestoneAchieved={celebrationTreat.milestone}
            onClaim={claimTreat}
            onClose={() => setCelebrationTreat(null)}
          />
        )}

        <UpgradeModal
          isOpen={showUpgradeModal}
          onClose={() => setShowUpgradeModal(false)}
        />

        {showSaveProgressModal && isAnonymous && (
          <SaveProgressModal
            completedCount={anonymousCompletions}
            onClose={() => {
              setShowSaveProgressModal(false);
              setGuestDismissedModal(true);
            }}
          />
        )}

        {!user && <AuthModal />}
    </div>
  );
}

export default App;
