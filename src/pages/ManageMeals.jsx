import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { AlertTriangle, Loader2, Pencil } from 'lucide-react';
import MealImage from '@/components/meals/MealImage';
import MealEditorDialog from '@/components/admin/MealEditorDialog';
import { allergenText, macroCalories } from '@/lib/meal-utils';

const caloriesOff = (meal) => {
  const calories = meal.nutrition?.calories || 0;
  const expected = macroCalories(meal.nutrition);
  return calories > 0 && expected > 0 && Math.abs(calories - expected) / expected > 0.15;
};

export default function ManageMeals() {
  const { user } = useAuth();
  const [meals, setMeals] = useState(null);
  const [editing, setEditing] = useState(null);
  const isAdmin = user?.role === 'admin';

  const loadMeals = async () => {
    const list = await base44.entities.Meal.list();
    setMeals(list.sort((a, b) => a.name.localeCompare(b.name)));
  };

  useEffect(() => {
    if (isAdmin) loadMeals();
  }, [isAdmin]);

  if (!isAdmin) {
    return <div className="py-20 text-center text-gray-600">This page is for admins only.</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-gray-900">Manage Meals</h1>
        <p className="text-gray-600 mt-2 mb-6">Confirm allergens, halal status, nutrition, heating time and photos.</p>

        {!meals ? (
          <div className="flex justify-center py-16">
            <Loader2 className="w-8 h-8 animate-spin text-green-600" />
          </div>
        ) : meals.length === 0 ? (
          <p className="text-center text-gray-500 py-16">No meals yet.</p>
        ) : (
          <div className="space-y-3">
            {meals.map((meal) => (
              <Card key={meal.id}>
                <CardContent className="p-4 flex items-center gap-4">
                  <MealImage src={meal.image_url} alt={meal.name} className="w-16 h-16 object-cover rounded-lg flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-semibold text-gray-900">{meal.name}</h2>
                      <Badge variant="secondary" className="capitalize">{meal.category}</Badge>
                      {meal.is_halal && <Badge className="bg-emerald-100 text-emerald-700 border-0">Halal</Badge>}
                      {meal.is_available === false && <Badge variant="outline">Hidden</Badge>}
                    </div>
                    <p className="text-sm text-gray-600 mt-1">
                      ${meal.price?.toFixed(2)} · {allergenText(meal) ? `Contains: ${allergenText(meal)}` : 'No allergens set'}
                    </p>
                    {caloriesOff(meal) && (
                      <p className="text-xs text-orange-700 mt-1 flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" />
                        Calories don't match the macros
                      </p>
                    )}
                  </div>
                  <Button variant="outline" size="icon" className="min-h-[44px] min-w-[44px]" onClick={() => setEditing(meal)} aria-label={`Edit ${meal.name}`}>
                    <Pencil className="w-4 h-4" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      <MealEditorDialog meal={editing} onClose={() => setEditing(null)} onSaved={loadMeals} />
    </div>
  );
}