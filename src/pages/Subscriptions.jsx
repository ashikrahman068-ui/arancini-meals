import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { createPageUrl } from '@/utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Check, Truck, MapPin } from 'lucide-react';
import GoalPlanCard from '@/components/plans/GoalPlanCard';
import OrderablePlanCard from '@/components/plans/OrderablePlanCard';
import useHashScroll from '@/hooks/use-hash-scroll';
import { GOAL_PLANS, FREQUENCIES, ORDERABLE_PLANS, PLAN_DELIVERY_FEE } from '@/lib/plans';

const FAQS = [
  { q: 'Can I customize my meals?', a: "Yes! You can choose your meals each week from our full menu. We'll remember your preferences and suggest meals you might like." },
  { q: 'Can I skip a week?', a: 'Absolutely. You can skip any delivery up to 5 days before your scheduled delivery date. No fees, no questions asked.' },
  { q: 'How does billing work?', a: "You'll be charged automatically before each delivery. For weekly plans, that's once a week. For bi-weekly, once every two weeks, and monthly plans are billed once per month." },
  { q: 'Can I cancel anytime?', a: "Yes! There's no long-term commitment. You can pause or cancel your subscription anytime from your account settings." }
];

const discountLabel = (frequency) =>
  frequency.discount === null ? 'discount to be confirmed' : frequency.discount > 0 ? `${frequency.discount}% off upfront` : 'pay as you go';

export default function Subscriptions() {
  const [user, setUser] = useState(null);
  const [currentSubscription, setCurrentSubscription] = useState(null);
  const [frequency, setFrequency] = useState(FREQUENCIES[0]);
  const navigate = useNavigate();
  useHashScroll();

  useEffect(() => {
    // Guests can browse plans and prices without an account
    base44.auth.me().then(async (currentUser) => {
      setUser(currentUser);
      const subscriptions = await base44.entities.Subscription.filter({ user_email: currentUser.email, status: 'active' });
      if (subscriptions.length > 0) setCurrentSubscription(subscriptions[0]);
    }).catch(() => {});
  }, []);

  const handleSubscribe = (plan) => {
    const checkoutUrl = `${createPageUrl('SubscriptionCheckout')}?planId=${plan.id}`;
    // Sign in first, then continue straight to checkout for the chosen plan
    if (!user) base44.auth.redirectToLogin(checkoutUrl);
    else navigate(checkoutUrl);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-white py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">Meal Plans</h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Three plans built around your goal. Each includes 12–15 chef-prepared meals per week plus 2 sugar-free desserts.
          </p>
          <p className="mt-4 inline-flex items-center gap-2 text-green-800 font-semibold">
            <Check className="w-5 h-5" />
            Halal, vegan and gluten-free options available
          </p>
        </div>

        {currentSubscription && (
          <Card className="mb-8 bg-green-50 border-green-200">
            <CardContent className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-semibold text-gray-900 text-lg">Active Subscription: {currentSubscription.plan_name}</h2>
                <p className="text-gray-600">{currentSubscription.meals_per_week} meals · {currentSubscription.plan_type} delivery</p>
              </div>
              <Button onClick={() => navigate(createPageUrl('ManageSubscription'))} variant="outline">Manage Subscription</Button>
            </CardContent>
          </Card>
        )}

        {/* Billing options */}
        <div className="flex flex-wrap justify-center gap-2 mb-8" role="group" aria-label="Billing option">
          {FREQUENCIES.map((option) => (
            <Button
              key={option.id}
              variant={frequency.id === option.id ? 'default' : 'outline'}
              aria-pressed={frequency.id === option.id}
              onClick={() => setFrequency(option)}
              className={`min-h-[44px] ${frequency.id === option.id ? 'bg-green-600 hover:bg-green-700 text-white' : 'border-gray-300 text-gray-700'}`}
            >
              {option.label}: {discountLabel(option)}
            </Button>
          ))}
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {GOAL_PLANS.map((plan) => (
            <GoalPlanCard key={plan.id} plan={plan} frequency={frequency} />
          ))}
        </div>

        {/* Delivery and pickup */}
        <div className="grid sm:grid-cols-2 gap-4 mt-8">
          <div className="p-5 bg-white rounded-xl border border-gray-200 flex gap-3">
            <Truck className="w-6 h-6 text-green-600 shrink-0" />
            <p className="text-gray-800"><strong>Delivery:</strong> ${PLAN_DELIVERY_FEE} per delivery across Sydney's Inner West.</p>
          </div>
          <div className="p-5 bg-white rounded-xl border border-gray-200 flex gap-3">
            <MapPin className="w-6 h-6 text-green-600 shrink-0" />
            <p className="text-gray-800"><strong>Pickup:</strong> free from 377 Enmore Road, Marrickville, on your scheduled delivery day.</p>
          </div>
        </div>

        {/* Plans available to order today */}
        <div id="order-now" className="mt-16 scroll-mt-24">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-3">Plans you can order now</h2>
          <p className="text-center text-gray-600 mb-8">Pick your meals each week from the full menu.</p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {ORDERABLE_PLANS.map((plan) => (
              <OrderablePlanCard
                key={plan.id}
                plan={plan}
                isCurrent={currentSubscription?.plan_name === plan.name}
                onSubscribe={handleSubscribe}
              />
            ))}
          </div>
        </div>

        <div className="mt-20 max-w-3xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">Frequently Asked Questions</h2>
          <div className="space-y-6">
            {FAQS.map((faq) => (
              <Card key={faq.q}>
                <CardHeader>
                  <CardTitle className="text-lg">{faq.q}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600">{faq.a}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}