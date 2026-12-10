import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Check } from 'lucide-react';
import { PLAN_MEALS } from '@/lib/plans';

const TBC = <span className="text-gray-400 font-medium">To be confirmed</span>;

export default function GoalPlanCard({ plan, frequency }) {
  const price = plan.pricePerMeal;
  const weekly = (meals) => (price * meals * (1 - (frequency.discount || 0) / 100)).toFixed(2);

  return (
    <Card id={plan.id} className="scroll-mt-24 border-0 shadow-lg flex flex-col">
      <CardHeader>
        <Badge className="w-fit bg-green-100 text-green-700 hover:bg-green-100">{plan.focus}</Badge>
        <CardTitle className="text-2xl">{plan.name}</CardTitle>
        <CardDescription>{plan.description}</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col gap-5">
        <ul className="space-y-2 text-sm text-gray-700">
          <li className="flex gap-2"><Check className="w-4 h-4 text-green-600 mt-0.5 shrink-0" />{PLAN_MEALS.min}–{PLAN_MEALS.max} meals per week</li>
          <li className="flex gap-2"><Check className="w-4 h-4 text-green-600 mt-0.5 shrink-0" />{PLAN_MEALS.desserts} sugar-free desserts included</li>
        </ul>
        <dl className="space-y-2 text-sm border-t pt-4">
          <div className="flex justify-between gap-4">
            <dt className="text-gray-600">Price per meal</dt>
            <dd className="font-bold text-gray-900">{price ? `$${price.toFixed(2)}` : TBC}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-gray-600">Weekly total</dt>
            <dd className="font-bold text-gray-900 text-right">{price ? `$${weekly(PLAN_MEALS.min)} to $${weekly(PLAN_MEALS.max)}` : TBC}</dd>
          </div>
        </dl>
        <Button asChild variant="outline" className="mt-auto border-green-600 text-green-700 hover:bg-green-50 min-h-[44px]">
          <a href="#order-now">See plans you can order now</a>
        </Button>
      </CardContent>
    </Card>
  );
}