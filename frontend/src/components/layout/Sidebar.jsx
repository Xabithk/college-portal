import React from 'react';
import { NavLink } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, LayoutDashboard, Users, UserCog, GraduationCap, CalendarCheck, ClipboardList, DollarSign, BookOpen, Bell, FileText, Image, Calendar, Settings, ChevronLeft, ChevronRight, Wallet } from 'lucide-react';

const adminLinks = [
  { to: '/admin', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/admin/student-dashboard', icon: UserCog, label: 'Student Dashboard' },
  { to: '/admin/students', icon: Users, label: 'Students' },
  { to: '/admin/faculty', icon: GraduationCap, label: 'Faculty' },
  { to: '/admin/attendance', icon: CalendarCheck, label: 'Attendance' },
  { to: '/admin/results', icon: ClipboardList, label: 'Results' },
  { to: '/admin/fees', icon: DollarSign, label: 'Fees' },
  { to: '/admin/wallet', icon: Wallet, label: 'Wallet' },
  { to: '/admin/library', icon: BookOpen, label: 'Library' },
  { to: '/admin/notices', icon: Bell, label: 'Notices' },
  { to: '/admin/assignments', icon: FileText, label: 'Assignments' },
  { to: '/admin/gallery', icon: Image, label: 'Gallery' },
  { to: '/admin/events', icon: Calendar, label: 'Events' },
  { to: '/admin/settings', icon: Settings, label: 'Settings' },
];

export default function Sidebar({ collapsed, onToggle, onMobileClose, mobileOpen }) {
  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
      isActive
        ? 'bg-[#0d6b4f]/15 text-[#0d6b4f] dark:text-[#1a8a70] border border-[#0d6b4f]/20'
        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-800 dark:hover:text-slate-200'
    }`;

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center justify-between px-4 py-5 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#0d6b4f] flex items-center justify-center text-white font-bold text-sm shrink-0">
            AK
          </div>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="overflow-hidden"
            >
              <p className="text-sm font-bold text-slate-800 dark:text-slate-100 leading-tight">AKMM</p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight">College Portal</p>
            </motion.div>
          )}
        </div>
        <button
          onClick={onToggle}
          className="hidden lg:flex p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
        <button
          onClick={onMobileClose}
          className="lg:hidden p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {adminLinks.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            onClick={onMobileClose}
            className={linkClass}
          >
            <link.icon className="w-5 h-5 shrink-0" />
            {!collapsed && (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                {link.label}
              </motion.span>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      {!collapsed && (
        <div className="px-4 py-4 border-t border-slate-200 dark:border-slate-800">
          <p className="text-[10px] text-slate-400 dark:text-slate-500 text-center">AKMM Islamic College © 2025</p>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col fixed left-0 top-0 h-full bg-white dark:bg-[#0a1628] border-r border-slate-200 dark:border-slate-800 z-30 transition-all duration-300 ${
          collapsed ? 'w-[72px]' : 'w-64'
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/50 z-40 lg:hidden"
            onClick={onMobileClose}
          />
        )}
      </AnimatePresence>

      {/* Mobile Sidebar Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.aside
            initial={{ x: -300 }}
            animate={{ x: 0 }}
            exit={{ x: -300 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed left-0 top-0 h-full w-72 bg-white dark:bg-[#0a1628] border-r border-slate-200 dark:border-slate-800 z-50 lg:hidden shadow-2xl"
          >
            {sidebarContent}
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
