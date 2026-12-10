import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { Star } from 'lucide-react';

// Shows real customer reviews. Renders nothing until there is at least one.
export default function HomeReviews() {
  const [reviews, setReviews] = useState([]);

  useEffect(() => {
    base44.entities.Review.filter({ rating: { $gte: 4 } }, '-created_date', 20).then((list) =>
      setReviews(list.filter((review) => review.comment).slice(0, 3))
    );
  }, []);

  if (reviews.length === 0) return null;

  return (
    <section className="py-20 bg-green-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-12 text-center">What Our Customers Say</h2>
        <div className="grid md:grid-cols-3 gap-8">
          {reviews.map((review) => (
            <Card key={review.id} className="border-0 shadow-lg">
              <CardContent className="p-8">
                <div className="flex mb-4" aria-label={`${review.rating} out of 5 stars`}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={star <= review.rating ? 'w-5 h-5 fill-yellow-400 text-yellow-400' : 'w-5 h-5 text-gray-300'}
                    />
                  ))}
                </div>
                <p className="text-gray-700 leading-relaxed">{review.comment}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}