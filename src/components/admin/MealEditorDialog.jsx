import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertTriangle, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { ALLERGENS, HIGH_PROTEIN_GRAMS, macroCalories } from '@/lib/meal-utils';
import MealImageUpload from './MealImageUpload';

const CATEGORIES = ['breakfast', 'lunch', 'dinner', 'snack', 'dessert'];
const MACROS = ['calories', 'protein', 'carbs', 'fat'];

export default function MealEditorDialog({ meal, onClose, onSaved }) {
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!meal) return;
    setForm({
      name: meal.name || '',
      description: meal.description || '',
      category: meal.category || 'lunch',
      price: meal.price ?? '',
      reheat_time: meal.reheat_time || '',
      image_url: meal.image_url || '',
      allergens: meal.allergens || [],
      is_halal: meal.is_halal === true,
      is_available: meal.is_available !== false,
      calories: meal.nutrition?.calories ?? '',
      protein: meal.nutrition?.protein ?? '',
      carbs: meal.nutrition?.carbs ?? '',
      fat: meal.nutrition?.fat ?? ''
    });
  }, [meal]);

  if (!meal || !form) return null;

  const set = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));
  const toggleAllergen = (value) =>
    set('allergens', form.allergens.includes(value) ? form.allergens.filter((a) => a !== value) : [...form.allergens, value]);

  const calories = Number(form.calories);
  const expected = macroCalories({ protein: Number(form.protein), carbs: Number(form.carbs), fat: Number(form.fat) });
  const caloriesOff = calories > 0 && expected > 0 && Math.abs(calories - expected) / expected > 0.15;

  const handleSave = async () => {
    setSaving(true);
    try {
      const protein = Number(form.protein);
      const tags = (meal.dietary_tags || []).filter((tag) => tag !== 'high-protein');
      if (protein >= HIGH_PROTEIN_GRAMS) tags.push('high-protein');
      await base44.entities.Meal.update(meal.id, {
        name: form.name,
        description: form.description,
        category: form.category,
        price: Number(form.price),
        reheat_time: form.reheat_time,
        image_url: form.image_url,
        allergens: form.allergens,
        is_halal: form.is_halal,
        is_available: form.is_available,
        dietary_tags: tags,
        nutrition: { ...meal.nutrition, calories, protein, carbs: Number(form.carbs), fat: Number(form.fat) }
      });
      toast.success('Meal saved');
      onSaved();
      onClose();
    } catch (error) {
      toast.error('The meal could not be saved. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit meal</DialogTitle>
        </DialogHeader>

        <div className="space-y-5">
          <div>
            <Label>Photo</Label>
            <div className="mt-2">
              <MealImageUpload value={form.image_url} name={form.name} onChange={(url) => set('image_url', url)} />
            </div>
          </div>

          <div>
            <Label htmlFor="meal-name">Name</Label>
            <Input id="meal-name" value={form.name} onChange={(e) => set('name', e.target.value)} />
          </div>
          <div>
            <Label htmlFor="meal-description">Description</Label>
            <Textarea id="meal-description" rows={3} value={form.description} onChange={(e) => set('description', e.target.value)} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <Label>Category</Label>
              <Select value={form.category} onValueChange={(value) => set('category', value)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((category) => (
                    <SelectItem key={category} value={category} className="capitalize">{category}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="meal-price">Price (incl. GST)</Label>
              <Input id="meal-price" type="number" step="0.01" value={form.price} onChange={(e) => set('price', e.target.value)} />
            </div>
            <div>
              <Label htmlFor="meal-reheat">Reheat time</Label>
              <Input id="meal-reheat" placeholder="2–3 min" value={form.reheat_time} onChange={(e) => set('reheat_time', e.target.value)} />
            </div>
          </div>

          <div>
            <Label>Nutrition per serving</Label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-2">
              {MACROS.map((field) => (
                <div key={field}>
                  <Label htmlFor={`meal-${field}`} className="text-xs text-gray-500 capitalize">
                    {field} {field === 'calories' ? '(kcal)' : '(g)'}
                  </Label>
                  <Input id={`meal-${field}`} type="number" value={form[field]} onChange={(e) => set(field, e.target.value)} />
                </div>
              ))}
            </div>
            {caloriesOff && (
              <div className="mt-3 flex gap-2 p-3 bg-orange-50 border border-orange-200 rounded-lg text-sm text-orange-800">
                <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <span>
                  Calories ({calories}) differ by more than 15% from the macros: protein×4 + carbs×4 + fat×9 = {Math.round(expected)} kcal.
                </span>
              </div>
            )}
            <p className="mt-2 text-xs text-gray-500">
              The "high protein" tag is automatic for meals with {HIGH_PROTEIN_GRAMS} g protein or more.
            </p>
          </div>

          <div>
            <Label>Allergens this meal contains</Label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-2">
              {ALLERGENS.map((allergen) => (
                <label key={allergen.value} className="flex items-center gap-2 text-sm min-h-[32px]">
                  <Checkbox checked={form.allergens.includes(allergen.value)} onCheckedChange={() => toggleAllergen(allergen.value)} />
                  {allergen.label}
                </label>
              ))}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4">
            <label className="flex items-center gap-3 text-sm">
              <Switch checked={form.is_halal} onCheckedChange={(checked) => set('is_halal', checked)} />
              Halal
            </label>
            <label className="flex items-center gap-3 text-sm">
              <Switch checked={form.is_available} onCheckedChange={(checked) => set('is_available', checked)} />
              Available to order
            </label>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={saving}>Cancel</Button>
          <Button className="bg-green-600 hover:bg-green-700 text-white" onClick={handleSave} disabled={saving || !form.name}>
            {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            Save meal
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}