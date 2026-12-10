import React from 'react';
import { cn } from '@/lib/utils';

const LOGO_URL = 'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/74c11fd48_IMG_5236.png';

// Shows the meal's own photo, or a neutral branded placeholder until one is uploaded.
export default function MealImage({ src, alt, className }) {
  if (src) return <img src={src} alt={alt} className={className} />;

  return (
    <div
      role="img"
      aria-label={`${alt}: photo coming soon`}
      className={cn('flex items-center justify-center bg-green-50 overflow-hidden', className)}
    >
      <img src={LOGO_URL} alt="" className="h-2/3 max-h-28 object-contain opacity-70" />
    </div>
  );
}