import React from 'react';
import { Crown, AlertCircle } from 'lucide-react';
import { useSubscription } from '../../hooks/useSubscription';
import { getProductByPriceId } from '../../stripe-config';

export function SubscriptionStatus() {
  const { subscription, loading, error } = useSubscription();

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow p-4">
        <div className="animate-pulse flex items-center">
          <div className="w-5 h-5 bg-gray-300 rounded mr-2"></div>
          <div className="h-4 bg-gray-300 rounded w-32"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <div className="flex items-center">
          <AlertCircle className="w-5 h-5 text-red-500 mr-2" />
          <span className="text-red-700 text-sm">Failed to load subscription status</span>
        </div>
      </div>
    );
  }

  if (!subscription || subscription.subscription_status === 'not_started') {
    return (
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
        <div className="flex items-center">
          <Crown className="w-5 h-5 text-gray-400 mr-2" />
          <span className="text-gray-600 text-sm">No active subscription</span>
        </div>
      </div>
    );
  }

  const product = subscription.price_id ? getProductByPriceId(subscription.price_id) : null;
  const isActive = subscription.subscription_status === 'active';

  return (
    <div className={`rounded-lg shadow p-4 ${
      isActive ? 'bg-green-50 border border-green-200' : 'bg-yellow-50 border border-yellow-200'
    }`}>
      <div className="flex items-center">
        <Crown className={`w-5 h-5 mr-2 ${
          isActive ? 'text-green-500' : 'text-yellow-500'
        }`} />
        <div>
          <span className={`text-sm font-medium ${
            isActive ? 'text-green-800' : 'text-yellow-800'
          }`}>
            {product?.name || 'Premium Plan'}
          </span>
          <div className={`text-xs ${
            isActive ? 'text-green-600' : 'text-yellow-600'
          }`}>
            Status: {subscription.subscription_status.replace('_', ' ')}
          </div>
        </div>
      </div>
    </div>
  );
}