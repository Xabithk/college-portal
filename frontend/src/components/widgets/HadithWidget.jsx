import React, { useState, useEffect } from 'react';
import { HADITHS } from '../../utils/constants';
import { BookOpen, RefreshCw } from 'lucide-react';

export const HadithWidget = () => {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % HADITHS.length);
    }, 12000);
    return () => clearInterval(interval);
  }, []);

  const hadith = HADITHS[index];

  return (
    <div className="relative bg-amber-500/5 dark:bg-[#111f38] border border-[#c9a227]/30 rounded-2xl p-5 shadow-sm overflow-hidden">
      <div className="absolute top-0 right-0 w-32 h-32 bg-[#c9a227]/5 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none"></div>

      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2 text-[#c9a227]">
          <BookOpen className="w-4 h-4" />
          <span className="text-xs font-bold uppercase tracking-wider">Hadith of the Day</span>
        </div>
        <button
          onClick={() => setIndex((prev) => (prev + 1) % HADITHS.length)}
          className="text-xs text-slate-400 hover:text-[#c9a227] transition-colors p-1 rounded-md"
          title="Next Hadith"
        >
          <RefreshCw className="w-3.5 h-3.5" />
        </button>
      </div>

      <p className="text-sm italic font-serif text-slate-800 dark:text-slate-200 leading-relaxed">
        "{hadith.quote}"
      </p>
      <p className="text-xs font-semibold text-[#0d6b4f] dark:text-[#1a8a70] mt-3 text-right">
        — {hadith.source}
      </p>
    </div>
  );
};
