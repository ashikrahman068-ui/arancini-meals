import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export default function OrderablePlanCard({ plan, isCurrent, onSubscribe }) {
  return (
    <Card className={plan.popular ? 'border-2 border-green-500 shadow-lg' : 'border-0 shadow-lg'}>
      <CardHeader className="pb-3">
        {plan.popular && <Badge className="w-fit bg-green-600 text-white hover:bg-green-600">Most popular</Badge>}
        <CardTitle className="text-xl">{plan.name}</CardTitle>
        <CardDescription>{plan.meals}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div>
          <span className="text-3xl font-bold text-gray-900">${plan.price.toFixed(2)}</span>
          <span className="text-sm text-gray-500"> per {plan.period}</span>
        </div>
        <p className="text-sm text-gray-600">
          {plan.savings}% subscriber discount applied at checkout, plus ${plan.deliveryFee} delivery.
        </p>
        <Button
          className="w-full bg-green-600 hover:bg-green-700 text-white min-h-[44px]"
          onClick={() => onSubscribe(plan)}
          disabled={isCurrent}
        >
          {isCurrent ? 'Current plan' : 'Subscribe'}
        </Button>
        <p className="text-xs text-center text-gray-500">Pause or cancel anytime</p>
      </CardContent>
    </Card>
  );
}