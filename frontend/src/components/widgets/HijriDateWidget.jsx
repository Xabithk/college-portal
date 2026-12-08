import React, { useState, useEffect } from 'react';
import { Calendar, Moon } from 'lucide-react';
import { getHijriDate } from '../../utils/dateUtils';

export const HijriDateWidget = () => {
  const [hijri, setHijri] = useState(null);

  useEffect(() => {
    setHijri(getHijriDate(new Date()));
  }, []);

  if (!hijri) return null;

  return (
    <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-950/20 dark:bg-emerald-950/40 border border-[#0d6b4f]/30 text-[#0d6b4f] dark:text-[#1a8a70] text-xs font-semibold">
      <Moon className="w-3.5 h-3.5 text-[#c9a227]" />
      <span>{hijri.formatted}</span>
    </div>
  );
};
