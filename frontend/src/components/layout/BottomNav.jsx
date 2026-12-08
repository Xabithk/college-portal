import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { LayoutDashboard, Users, GraduationCap, CalendarCheck, ClipboardList, DollarSign, BookOpen, Bell, FileText, Image, Calendar, Settings, User, Home, Wallet } from 'lucide-react';

const adminLinks = [
  { to: '/admin', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/admin/students', icon: Users, label: 'Students' },
  { to: '/admin/attendance', icon: CalendarCheck, label: 'Attendance' },
  { to: '/admin/fees', icon: DollarSign, label: 'Fees' },
  { to: '/admin/wallet', icon: Wallet, label: 'Wallet' },
];

const studentLinks = [
  { to: '/', icon: Home, label: 'Home', end: true },
  { to: '/attendance', icon: CalendarCheck, label: 'Attendance' },
  { to: '/results', icon: ClipboardList, label: 'Results' },
  { to: '/fees', icon: DollarSign, label: 'Fees' },
  { to: '/wallet', icon: Wallet, label: 'Wallet' },
];

export default function BottomNav() {
  const { user } = useAuth();
  const links = user?.is_staff ? adminLinks : studentLinks;

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white dark:bg-[#0a1628] border-t border-slate-200 dark:border-slate-800 safe-area-bottom">
      <div className="flex items-center justify-around px-2 py-1">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 px-3 py-2 rounded-xl transition-colors ${
                isActive
                  ? 'text-[#0d6b4f] dark:text-[#1a8a70]'
                  : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300'
              }`
            }
          >
            <link.icon className="w-5 h-5" />
            <span className="text-[10px] font-medium">{link.label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
