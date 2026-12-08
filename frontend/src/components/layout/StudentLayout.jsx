import React, { useState } from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../hooks/useTheme';
import { HijriDateWidget } from '../widgets/HijriDateWidget';
import NotificationDropdown from '../ui/NotificationDropdown';
import BottomNav from './BottomNav';
import {
  Menu, X, Home, User, CalendarCheck, ClipboardList, DollarSign,
  BookOpen, Bell, Image, Calendar, FileText, LogOut, Moon, Sun,
  ChevronLeft, ChevronRight, Wallet
} from 'lucide-react';

const studentLinks = [
  { to: '/', icon: Home, label: 'Dashboard', end: true },
  { to: '/profile', icon: User, label: 'Profile' },
  { to: '/attendance', icon: CalendarCheck, label: 'Attendance' },
  { to: '/results', icon: ClipboardList, label: 'Results' },
  { to: '/fees', icon: DollarSign, label: 'Fees' },
  { to: '/wallet', icon: Wallet, label: 'Wallet' },
  { to: '/library', icon: BookOpen, label: 'Library' },
  { to: '/assignments', icon: FileText, label: 'Assignments' },
  { to: '/notices', icon: Bell, label: 'Notices' },
  { to: '/events', icon: Calendar, label: 'Events' },
  { to: '/gallery', icon: Image, label: 'Gallery' },
];

export default function StudentLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const { user, logout } = useAuth();
  const { darkMode, toggleDarkMode } = useTheme();

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
      isActive
        ? 'bg-[#0d6b4f]/15 text-[#0d6b4f] dark:text-[#1a8a70] border border-[#0d6b4f]/20'
        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-800 dark:hover:text-slate-200'
    }`;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0a1628]">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col fixed left-0 top-0 h-full bg-white dark:bg-[#0a1628] border-r border-slate-200 dark:border-slate-800 z-30 transition-all duration-300 ${
          collapsed ? 'w-[72px]' : 'w-64'
        }`}
      >
        {/* Logo */}
        <div className="flex items-center justify-between px-4 py-5 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#0d6b4f] flex items-center justify-center text-white font-bold text-sm shrink-0">
              AK
            </div>
            {!collapsed && (
              <div className="overflow-hidden">
                <p className="text-sm font-bold text-slate-800 dark:text-slate-100 leading-tight">AKMM</p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight">Student Portal</p>
              </div>
            )}
          </div>
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {studentLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={linkClass}
              title={collapsed ? link.label : undefined}
            >
              <link.icon className="w-5 h-5 shrink-0" />
              {!collapsed && <span className="truncate">{link.label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        {!collapsed && (
          <div className="px-4 py-4 border-t border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2 px-2">
              <div className="w-8 h-8 rounded-xl bg-[#0d6b4f]/20 flex items-center justify-center text-[#0d6b4f] dark:text-[#1a8a70] font-bold text-sm shrink-0">
                {user?.first_name?.[0] || user?.username?.[0] || 'U'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">{user?.first_name || user?.username}</p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 capitalize">{user?.role}</p>
              </div>
              <button onClick={logout} className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors">
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
        {collapsed && (
          <div className="px-4 py-4 border-t border-slate-200 dark:border-slate-800 flex justify-center">
            <button onClick={logout} className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        )}
      </aside>

      {/* Mobile Header */}
      <header className="sticky top-0 z-30 bg-white/80 dark:bg-[#0a1628]/80 backdrop-blur-xl border-b border-slate-200 dark:border-slate-800 lg:hidden">
        <div className="flex items-center justify-between px-4 h-14">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="p-2 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="w-7 h-7 rounded-lg bg-[#0d6b4f] flex items-center justify-center text-white font-bold text-xs">AK</div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={toggleDarkMode} className="p-2 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800">
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button onClick={logout} className="p-2 rounded-xl text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

{/* Desktop Navbar */}
      <header className={`hidden lg:flex sticky top-0 z-20 bg-white/80 dark:bg-[#0a1628]/80 backdrop-blur-xl border-b border-slate-200 dark:border-slate-800 transition-all duration-300 ${collapsed ? 'lg:ml-[72px]' : 'lg:ml-64'}`}>
        <div className="flex items-center justify-between px-6 h-16 w-full">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#0d6b4f] flex items-center justify-center text-white font-bold text-sm">AK</div>
              <div>
                <p className="text-sm font-bold text-slate-800 dark:text-slate-100 leading-tight">AKMM Islamic College</p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400">Student Portal</p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <HijriDateWidget />
            <NotificationDropdown />
            <button onClick={toggleDarkMode} className="p-2 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800">
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button onClick={logout} className="p-2 rounded-xl text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Sidebar */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/50 z-40"
            onClick={() => setMobileOpen(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {mobileOpen && (
          <motion.aside
            initial={{ x: -300 }}
            animate={{ x: 0 }}
            exit={{ x: -300 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed left-0 top-0 h-full w-72 bg-white dark:bg-[#0a1628] border-r border-slate-200 dark:border-slate-800 z-50 shadow-2xl lg:hidden"
          >
            <div className="flex flex-col h-full">
              <div className="flex items-center justify-between px-4 py-5 border-b border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#0d6b4f] flex items-center justify-center text-white font-bold text-sm">AK</div>
                  <div>
                    <p className="text-sm font-bold text-slate-800 dark:text-slate-100">AKMM College</p>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400">Student Portal</p>
                  </div>
                </div>
                <button onClick={() => setMobileOpen(false)} className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
                {studentLinks.map((link) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    end={link.end}
                    onClick={() => setMobileOpen(false)}
                    className={linkClass}
                  >
                    <link.icon className="w-5 h-5 shrink-0" />
                    {link.label}
                  </NavLink>
                ))}
              </nav>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className={`p-4 lg:p-6 pb-20 lg:pb-6 transition-all duration-300 ${collapsed ? 'lg:ml-[72px]' : 'lg:ml-64'}`}>
        <Outlet />
      </main>

      <BottomNav />
    </div>
  );
}

