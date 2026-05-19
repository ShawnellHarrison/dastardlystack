import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from './useAuth';

interface TrialStatus {
  isInTrial: boolean;
  hasExpired: boolean;
  daysRemaining: number;
  trialEndsAt: Date | null;
  hasActiveSubscription: boolean;
  hasAccess: boolean;
  shouldShowReminder: boolean;
}

export function useTrial() {
  const { user } = useAuth();
  const [trialStatus, setTrialStatus] = useState<TrialStatus>({
    isInTrial: false,
    hasExpired: false,
    daysRemaining: 0,
    trialEndsAt: null,
    hasActiveSubscription: false,
    hasAccess: true,
    shouldShowReminder: false,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    const fetchTrialStatus = async () => {
      try {
        setLoading(true);

        const [profileResponse, subscriptionResponse] = await Promise.all([
          supabase
            .from('profiles')
            .select('trial_ends_at, last_reminder_shown_at')
            .eq('id', user.id)
            .maybeSingle(),
          supabase
            .from('stripe_user_subscriptions')
            .select('subscription_status')
            .maybeSingle(),
        ]);

        const profile = profileResponse.data;
        const subscription = subscriptionResponse.data;

        if (!profile) {
          setLoading(false);
          return;
        }

        const now = new Date();
        const trialEndsAt = profile.trial_ends_at ? new Date(profile.trial_ends_at) : null;
        const hasActiveSubscription = subscription?.subscription_status === 'active' || subscription?.subscription_status === 'trialing';

        let isInTrial = false;
        let hasExpired = false;
        let daysRemaining = 0;
        let shouldShowReminder = false;

        if (trialEndsAt) {
          const timeRemaining = trialEndsAt.getTime() - now.getTime();
          daysRemaining = Math.ceil(timeRemaining / (1000 * 60 * 60 * 24));

          isInTrial = daysRemaining > 0;
          hasExpired = daysRemaining <= 0;

          const lastReminderShown = profile.last_reminder_shown_at
            ? new Date(profile.last_reminder_shown_at)
            : null;

          const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
          shouldShowReminder = isInTrial && (!lastReminderShown || lastReminderShown < oneDayAgo);
        }

        const hasAccess = hasActiveSubscription || isInTrial;

        setTrialStatus({
          isInTrial,
          hasExpired,
          daysRemaining: Math.max(0, daysRemaining),
          trialEndsAt,
          hasActiveSubscription,
          hasAccess,
          shouldShowReminder,
        });
      } catch (error) {
        console.error('Error fetching trial status:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchTrialStatus();
  }, [user]);

  const markReminderShown = async () => {
    if (!user) return;

    try {
      await supabase
        .from('profiles')
        .update({ last_reminder_shown_at: new Date().toISOString() })
        .eq('id', user.id);

      setTrialStatus(prev => ({ ...prev, shouldShowReminder: false }));
    } catch (error) {
      console.error('Error marking reminder as shown:', error);
    }
  };

  return {
    trialStatus,
    loading,
    markReminderShown,
  };
}
