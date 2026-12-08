import React from 'react';
import { COURSES } from '../../utils/constants';
import { GraduationCap } from 'lucide-react';

export default function ClassFilter({ value, onChange, className = '' }) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div className="p-2.5 rounded-xl bg-[#0d6b4f]/10 text-[#0d6b4f] dark:text-[#1a8a70]">
        <GraduationCap className="w-4 h-4" />
      </div>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full max-w-xs px-3.5 py-2.5 bg-white dark:bg-[#111f38] border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-[#0d6b4f]"
      >
        <option value="">All Courses</option>
        {COURSES.map((course) => (
          <option key={course} value={course}>{course}</option>
        ))}
      </select>
    </div>
  );
}
