import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

const DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
const SLOTS = ['breakfast', 'lunch', 'dinner'];

const daySchema = {
    type: "object",
    properties: Object.fromEntries(SLOTS.map((slot) => [
        slot,
        { type: "string", description: `The ID of the ${slot} meal from the available meals list.` }
    ])),
    required: SLOTS
};

// Builds a 7-day meal plan for the signed-in user from the app's own meal catalog.
export default async function(req) {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
        if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

        const prefs = await req.json().catch(() => ({}));
        const goal = String(prefs.fitness_goal || '').slice(0, 100);
        const restrictions = (Array.isArray(prefs.dietary_restrictions) ? prefs.dietary_restrictions : [])
            .slice(0, 20)
            .map((r) => String(r).slice(0, 50));
        const calories = Number(prefs.target_calories);
        if (!goal || !Number.isFinite(calories) || calories < 800 || calories > 6000) {
            return Response.json({ error: 'Invalid meal plan preferences' }, { status: 400 });
        }

        const meals = await base44.asServiceRole.entities.Meal.filter({});
        const mealContext = meals
            .filter((m) => m.is_available !== false)
            .map((m) => ({ id: m.id, category: m.category, calories: m.nutrition?.calories, dietary_tags: m.dietary_tags }));

        const prompt = `
      You are an expert nutritionist creating a 7-day meal plan. Your primary goal is to adhere strictly to the user's preferences and the available meals.

      Client's Goal: ${goal}
      Client's Dietary Needs: ${restrictions.join(', ') || 'None'}
      Target Daily Calories: Approximately ${calories} calories.
      Meals per day: 3 (breakfast, lunch, dinner).

      CRITICAL INSTRUCTIONS:
      1.  You MUST ONLY use the exact meal 'id' from the "Available Meals" list provided below.
      2.  Do NOT invent, create, or hallucinate any meal IDs. If a suitable meal is not found, it is better to leave a slot empty (use null) than to invent an ID.
      3.  Ensure the meal's 'category' perfectly matches the meal slot (e.g., 'breakfast' category for the breakfast slot).
      4.  Strictly respect the client's dietary needs by checking the 'dietary_tags'.
      5.  Aim to get as close as possible to the target daily calories.

      Available Meals (JSON format, use only the 'id' field for your response):
      ${JSON.stringify(mealContext, null, 2)}

      FINAL VALIDATION: Before providing the JSON output, double-check that every single meal ID you have chosen is present in the "Available Meals" list above. An invalid ID will cause the system to fail.

      Your output MUST be a valid JSON object following the specified schema. Do not include any text, notes, or explanations outside of the JSON object.
    `;

        const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
            prompt,
            response_json_schema: {
                type: "object",
                properties: Object.fromEntries(DAYS.map((day) => [day, daySchema])),
                required: DAYS
            }
        });

        // Keep only meal IDs that really exist
        const validIds = new Set(meals.map((m) => m.id));
        const plan = {};
        for (const day of DAYS) {
            plan[day] = {};
            for (const slot of SLOTS) {
                const mealId = result?.[day]?.[slot];
                plan[day][slot] = validIds.has(mealId) ? mealId : null;
            }
        }

        return Response.json({ plan });
    } catch (error) {
        console.error('Meal plan generation error:', error);
        return Response.json({ error: 'Failed to generate meal plan' }, { status: 500 });
    }
}