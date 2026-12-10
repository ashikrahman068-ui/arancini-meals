const SITE = 'Arancini Meals';

export const DEFAULT_DESCRIPTION =
  "Chef-prepared, halal-friendly meal prep delivered across Sydney's Inner West. High-protein plans for fat loss, bulking and staying lean, from $14.99 a meal.";

const PAGE_META = {
  '/': { title: `${SITE} | Healthy Meal Prep Delivery, Sydney Inner West`, description: DEFAULT_DESCRIPTION },
  '/meals': { title: `Our Meals | ${SITE}`, description: 'Browse chef-prepared meals with full nutrition, allergen and heating information. Order for delivery or free pickup in Marrickville.' },
  '/subscriptions': { title: `Meal Plans: Fat Burners, Bulking Up and Stay Lean | ${SITE}`, description: 'Weekly, bi-weekly and monthly meal plans for fat loss, muscle building and staying lean. Halal, vegan and gluten-free options available.' },
  '/about': { title: `About Us | ${SITE}`, description: 'Arancini Meals prepares fresh meal prep in our Marrickville kitchen and delivers across Sydney\'s Inner West.' },
  '/contact': { title: `Contact Us | ${SITE}`, description: 'Get in touch with Arancini Meals about orders, plans, delivery or pickup from 377 Enmore Road, Marrickville.' },
  '/deliveryareas': { title: `Delivery Areas, Days and Fees | ${SITE}`, description: 'Check if we deliver to your suburb in Sydney\'s Inner West, plus delivery times, fees, the weekly order cutoff and free pickup.' },
  '/blog': { title: `Blog: Nutrition, Recipes and Healthy Living | ${SITE}`, description: 'Nutrition tips, recipes and healthy living advice from the Arancini Meals kitchen.' },
  '/help': { title: `Help Centre | ${SITE}`, description: 'Answers to common questions about Arancini Meals plans, delivery, pickup, referrals and payments.' },
  '/mealplanner': { title: `Meal Planner | ${SITE}`, description: 'Build a weekly meal plan around your calorie target, goals and dietary preferences.' },
  '/cart': { title: `Your Cart | ${SITE}`, description: 'Review your meals and choose delivery or free pickup at checkout.' },
  '/termsofservice': { title: `Terms of Service | ${SITE}`, description: 'The terms that apply to Arancini Meals orders, subscriptions, delivery and pickup.' },
  '/privacypolicy': { title: `Privacy Policy | ${SITE}`, description: 'How Arancini Meals collects, uses and protects your personal information.' }
};
PAGE_META['/home'] = PAGE_META['/'];

function setTag(selector, attribute, key, content) {
  let tag = document.head.querySelector(selector);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attribute, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

export function setPageMeta({ title, description, image }) {
  document.title = title;
  setTag('meta[name="description"]', 'name', 'description', description);
  setTag('meta[property="og:title"]', 'property', 'og:title', title);
  setTag('meta[property="og:description"]', 'property', 'og:description', description);
  setTag('meta[property="og:url"]', 'property', 'og:url', window.location.origin + window.location.pathname);
  setTag('meta[name="twitter:title"]', 'name', 'twitter:title', title);
  setTag('meta[name="twitter:description"]', 'name', 'twitter:description', description);
  if (image) {
    setTag('meta[property="og:image"]', 'property', 'og:image', image);
    setTag('meta[name="twitter:image"]', 'name', 'twitter:image', image);
  }
}

// Sets the title and description for a page. Meal and blog post pages set their own.
export function applyRouteMeta(pathname) {
  const path = pathname.toLowerCase().replace(/\/+$/, '') || '/';
  if (path.startsWith('/meals/') || path === '/blogpost') return;
  setPageMeta(PAGE_META[path] || { title: SITE, description: DEFAULT_DESCRIPTION });
}