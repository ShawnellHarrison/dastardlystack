import React from 'react';
import { stripeProducts } from '../stripe-config';
import { SubscriptionCard } from '../components/subscription/SubscriptionCard';
import { SubscriptionStatus } from '../components/subscription/SubscriptionStatus';
import { useSubscription } from '../hooks/useSubscription';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

export function SubscriptionPage() {
  const { subscription } = useSubscription();

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="mb-8">
          <Link
            to="/"
            className="inline-flex items-center text-indigo-600 hover:text-indigo-700 mb-4"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Back to App
          </Link>
          
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Subscription Plans</h1>
          <p className="text-gray-600">Choose the plan that works best for you</p>
        </div>

        <div className="mb-8">
          <SubscriptionStatus />
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {stripeProducts.map((product) => (
            <SubscriptionCard
              key={product.priceId}
              product={product}
              isCurrentPlan={subscription?.price_id === product.priceId && subscription?.subscription_status === 'active'}
            />
          ))}
        </div>
      </div>
    </div>
  );
}