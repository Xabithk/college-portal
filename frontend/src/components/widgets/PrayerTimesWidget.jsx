import React from 'react';
import { PRAYER_TIMES } from '../../utils/constants';
import { Clock } from 'lucide-react';

export const PrayerTimesWidget = () => {
  return (
    <div className="bg-gradient-to-br from-[#0d6b4f] to-[#0a1628] rounded-2xl p-5 text-white shadow-lg border border-[#c9a227]/30">
      <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-4">
        <div className="flex items-center gap-2">
          <Clock className="w-5 h-5 text-[#c9a227]" />
          <h3 className="font-bold text-sm tracking-wide">Prayer Timetable</h3>
        </div>
        <span className="text-xs text-[#c9a227] bg-[#c9a227]/10 px-2 py-0.5 rounded-full border border-[#c9a227]/20">Makkah Time</span>
      </div>

      <div className="grid grid-cols-5 gap-2 text-center">
        {PRAYER_TIMES.map((prayer) => (
          <div key={prayer.name} className="bg-white/5 hover:bg-white/10 rounded-xl p-2 transition-colors border border-white/5">
            <span className="block text-[10px] text-emerald-200 uppercase font-medium">{prayer.name}</span>
            <span className="block text-xs font-bold mt-1 text-amber-200">{prayer.time}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
