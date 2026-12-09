import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { UtensilsCrossed, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { createPageUrl } from '@/utils';

export default function PageNotFound() {
  // Tell crawlers this is a real 404
  useEffect(() => {
    const meta = document.createElement('meta');
    meta.name = 'prerender-status-code';
    meta.content = '404';
    document.head.appendChild(meta);
    return () => meta.remove();
  }, []);

  return (
    <div className="flex items-center justify-center px-4 py-20">
      <div className="max-w-md w-full text-center">
        <p className="text-7xl font-bold text-green-600">404</p>
        <h1 className="mt-4 text-2xl font-bold text-gray-900">We couldn't find that page</h1>
        <p className="mt-3 text-gray-600">
          The page may have moved or the link is out of date. Your next meal is still just a tap away.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
          <Link to={createPageUrl('Meals')}>
            <Button size="lg" className="w-full bg-green-600 hover:bg-green-700 text-white">
              <UtensilsCrossed className="w-5 h-5 mr-2" />
              Browse Meals
            </Button>
          </Link>
          <Link to={createPageUrl('Subscriptions')}>
            <Button size="lg" variant="outline" className="w-full">
              <Calendar className="w-5 h-5 mr-2" />
              View Subscriptions
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}