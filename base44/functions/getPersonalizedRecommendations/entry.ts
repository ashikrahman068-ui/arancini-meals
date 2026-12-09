import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

// Personalised meal suggestions for the signed-in customer, based on their own history.
export default async function(req) {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
        if (!user) return Response.json({ error: 'Unauthorized', recommendations: [] }, { status: 401 });

        const { currentMealId, context } = await req.json().catch(() => ({}));

        const [orderPage, subscriptionPage, allMeals] = await Promise.all([
            base44.entities.Order.filter({ customer_email: user.email }, { sort: '-created_date', limit: 20 }),
            base44.entities.Subscription.filter({ user_email: user.email }, { sort: '-created_date', limit: 5 }),
            base44.entities.Meal.filter({ is_available: true })
        ]);
        const orders = orderPage.items;
        const subscriptions = subscriptionPage.items;
        const currentMeal = currentMealId ? allMeals.find((meal) => meal.id === currentMealId) : null;

        const dietaryPreferences = subscriptions.flatMap((sub) => sub.meal_preferences?.dietary_preferences || []);
        const excludedIngredients = subscriptions.flatMap((sub) => sub.meal_preferences?.excluded_ingredients || []);
        const orderedMealNames = orders.flatMap((order) => order.items?.map((item) => item.meal_name) || []).slice(0, 10);

        const prompt = `You are a meal recommendation expert. Analyze the user's preferences and suggest meals.

USER PROFILE:
- Dietary preferences: ${dietaryPreferences.length > 0 ? dietaryPreferences.join(', ') : 'None specified'}
- Excluded ingredients: ${excludedIngredients.length > 0 ? excludedIngredients.join(', ') : 'None'}
- Previously ordered meals: ${orderedMealNames.length > 0 ? orderedMealNames.join(', ') : 'No history'}

${currentMeal ? `CURRENT MEAL:
- Name: ${currentMeal.name}
- Category: ${currentMeal.category}
- Cuisine: ${currentMeal.cuisine_type}
- Dietary tags: ${currentMeal.dietary_tags?.join(', ') || 'None'}
- Description: ${currentMeal.description}
` : ''}

AVAILABLE MEALS:
${allMeals.map((meal) => `- ID: ${meal.id}, Name: ${meal.name}, Category: ${meal.category}, Cuisine: ${meal.cuisine_type}, Tags: ${meal.dietary_tags?.join(', ') || 'None'}, Price: $${meal.price}`).join('\n')}

${context === 'similar' ? 'Recommend 4-6 meals similar to the current meal that match the user\'s preferences.' : 'Recommend 6-8 meals based on the user\'s order history and preferences. Focus on variety and nutritional balance.'}

Return ONLY meal IDs from the list above that best match, ordered by relevance. Consider:
1. Dietary restrictions (must respect these)
2. Cuisine preferences from history
3. Category variety
4. Similar flavor profiles ${currentMeal ? 'to the current meal' : ''}
5. Nutritional balance`;

        const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
            prompt,
            response_json_schema: {
                type: "object",
                properties: {
                    meal_ids: { type: "array", items: { type: "string" } }
                },
                required: ["meal_ids"]
            }
        });

        const mealIds = (result.meal_ids || []).filter((id) => id !== currentMealId);
        const recommendations = allMeals
            .filter((meal) => mealIds.includes(meal.id))
            .sort((a, b) => mealIds.indexOf(a.id) - mealIds.indexOf(b.id))
            .slice(0, context === 'similar' ? 6 : 8);

        return Response.json({ recommendations });
    } catch (error) {
        console.error('Recommendation error:', error);
        return Response.json({ error: 'Failed to load recommendations', recommendations: [] }, { status: 500 });
    }
}