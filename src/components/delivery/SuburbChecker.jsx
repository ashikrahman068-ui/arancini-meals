import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { CheckCircle2, XCircle } from 'lucide-react';
import { SUBURBS } from '@/lib/delivery';

export default function SuburbChecker() {
  const [query, setQuery] = useState('');
  const term = query.trim().toLowerCase();
  const matches = term.length < 3
    ? []
    : SUBURBS.filter((s) => s.postcode === term || s.name.toLowerCase().includes(term));

  return (
    <div className="p-6 bg-white border border-gray-200 rounded-xl shadow-sm mb-10">
      <label htmlFor="suburb-check" className="block text-xl font-semibold text-gray-900 mb-3">
        Do we deliver to you?
      </label>
      <Input
        id="suburb-check"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Enter your suburb or postcode"
        className="min-h-[44px]"
      />
      {term.length >= 3 && (
        <p className="mt-3 flex items-start gap-2 text-sm" role="status">
          {matches.length > 0 ? (
            <>
              <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0" />
              <span className="text-gray-800">
                Yes, we deliver to {matches.map((s) => `${s.name} ${s.postcode}`).join(', ')}.
              </span>
            </>
          ) : (
            <>
              <XCircle className="w-5 h-5 text-orange-500 shrink-0" />
              <span className="text-gray-800">
                We don't deliver there yet. You can still order for free pickup from 377 Enmore Road, Marrickville.
              </span>
            </>
          )}
        </p>
      )}
    </div>
  );
}