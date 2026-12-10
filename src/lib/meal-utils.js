export const ALLERGENS = [
  { value: 'gluten', label: 'Gluten' },
  { value: 'wheat', label: 'Wheat' },
  { value: 'milk', label: 'Milk' },
  { value: 'egg', label: 'Egg' },
  { value: 'peanut', label: 'Peanut' },
  { value: 'tree_nuts', label: 'Tree nuts' },
  { value: 'sesame', label: 'Sesame' },
  { value: 'soy', label: 'Soy' },
  { value: 'fish', label: 'Fish' },
  { value: 'crustacean', label: 'Crustacean' },
  { value: 'mollusc', label: 'Mollusc' },
  { value: 'lupin', label: 'Lupin' }
];

export const HIGH_PROTEIN_GRAMS = 25;

export const isHighProtein = (meal) => (meal.nutrition?.protein || 0) >= HIGH_PROTEIN_GRAMS;

const hasNuts = (meal) => (meal.allergens || []).some((a) => a === 'peanut' || a === 'tree_nuts');

// Tags shown to customers: "high protein" is automatic, "nut free" never shows on a meal containing nuts.
export function getDisplayTags(meal) {
  const tags = (meal.dietary_tags || []).filter(
    (tag) => tag !== 'high-protein' && !(tag === 'nut-free' && hasNuts(meal))
  );
  return isHighProtein(meal) ? ['high-protein', ...tags] : tags;
}

export const matchesDietary = (meal, value) =>
  value === 'halal' ? meal.is_halal === true : getDisplayTags(meal).includes(value);

export const allergenText = (meal) =>
  ALLERGENS.filter((a) => meal.allergens?.includes(a.value)).map((a) => a.label).join(', ');

// "Grilled Chicken & Quinoa Bowl" becomes "grilled-chicken-quinoa-bowl" for the meal's own URL.
export const mealSlug = (meal) => meal.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const toKilojoules = (kcal) => Math.round((kcal || 0) * 4.184);

export const macroCalories = (nutrition) =>
  (nutrition?.protein || 0) * 4 + (nutrition?.carbs || 0) * 4 + (nutrition?.fat || 0) * 9;

// "2–3 min" becomes "Heat: 2–3 min"; text such as "No heating needed" is shown as written.
export const heatLabel = (reheatTime) => {
  if (!reheatTime) return null;
  return /^\d/.test(reheatTime) ? `Heat: ${reheatTime}` : reheatTime;
};