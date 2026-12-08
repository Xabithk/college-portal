import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Skeleton } from '../../components/ui/Skeleton';
import { HadithWidget } from '../../components/widgets/HadithWidget';
import { PrayerTimesWidget } from '../../components/widgets/PrayerTimesWidget';
import { useAuth } from '../../hooks/useAuth';
import { attendanceAPI, resultsAPI, feesAPI, noticesAPI, assignmentsAPI } from '../../api/endpoints';
import { CalendarCheck, ClipboardList, DollarSign, FileText, Bell, ArrowRight, GraduationCap, Wallet } from 'lucide-react';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [attRes, resRes, feeRes, noticeRes, assignRes] = await Promise.all([
          attendanceAPI.getAnalytics(),
          resultsAPI.getCGPA(),
          feesAPI.getAll(),
          noticesAPI.getAll({ pinned: 'true' }),
          assignmentsAPI.getAll(),
        ]);
        setData({
          attendance: attRes.data,
          cgpa: resRes.data,
          fees: Array.isArray(feeRes.data) ? feeRes.data : [],
          notices: Array.isArray(noticeRes.data) ? noticeRes.data.slice(0, 3) : [],
          assignments: Array.isArray(assignRes.data) ? assignRes.data.slice(0, 3) : [],
        });
      } catch (err) {
        console.error('Failed to load dashboard data', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-24" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-32" />)}
        </div>
        <Skeleton className="h-48" />
      </div>
    );
  }

  const studentProfile = user?.student_profile;
  const pendingFees = data?.fees?.filter((f) => f.status !== 'Paid') || [];

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0d6b4f] to-[#0a1628] text-white p-6 sm:p-8"
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#c9a227]/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none" />
        <div className="relative z-10">
          <p className="text-sm text-emerald-300 font-medium">Assalamu Alaikum 👋</p>
          <h1 className="text-2xl sm:text-3xl font-bold mt-2">
            {user?.first_name} {user?.last_name}
          </h1>
          <div className="flex flex-wrap items-center gap-3 mt-3">
            <Badge variant="gold">{studentProfile?.roll_no}</Badge>
<Badge variant="info">{studentProfile?.course}</Badge>
            <Badge variant="success">Semester {studentProfile?.semester}</Badge>
          </div>
          <p className="text-xs text-emerald-200/80 mt-3">{studentProfile?.batch}</p>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="!p-5">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-xl bg-[#0d6b4f]/15 text-[#0d6b4f] dark:text-[#1a8a70]">
              <CalendarCheck className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400 uppercase font-semibold">Attendance</p>
              <p className="text-2xl font-bold text-slate-800 dark:text-slate-100">{data?.attendance?.percentage || 100}%</p>
              <p className="text-xs text-slate-400">{data?.attendance?.present || 0} present / {data?.attendance?.total_classes || 0} classes</p>
            </div>
          </div>
        </Card>
        <Card className="!p-5">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-xl bg-[#c9a227]/15 text-[#c9a227]">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400 uppercase font-semibold">CGPA</p>
              <p className="text-2xl font-bold text-slate-800 dark:text-slate-100">{data?.cgpa?.cgpa || '0.00'}</p>
              <p className="text-xs text-slate-400">{data?.cgpa?.total_subjects || 0} subjects</p>
            </div>
          </div>
        </Card>
        <Card className="!p-5">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-xl bg-red-500/10 text-red-500">
              <DollarSign className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400 uppercase font-semibold">Pending Fees</p>
              <p className="text-2xl font-bold text-slate-800 dark:text-slate-100">{pendingFees.length}</p>
              <p className="text-xs text-slate-400">
                {pendingFees.length > 0 ? 'Payment needed' : 'All settled'}
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {[
          { to: '/attendance', icon: CalendarCheck, label: 'Attendance', color: 'from-emerald-500 to-teal-600' },
          { to: '/results', icon: ClipboardList, label: 'Results', color: 'from-amber-500 to-yellow-600' },
          { to: '/fees', icon: DollarSign, label: 'Fees', color: 'from-rose-500 to-red-600' },
{ to: '/library', icon: FileText, label: 'Library', color: 'from-blue-500 to-indigo-600' },
          { to: '/wallet', icon: Wallet, label: 'Wallet', color: 'from-emerald-600 to-teal-700' },
          { to: '/assignments', icon: ClipboardList, label: 'Assignments', color: 'from-purple-500 to-violet-600' },
        ].map((link, idx) => (
          <Link
            key={link.to}
            to={link.to}
            className="group p-4 rounded-2xl bg-white dark:bg-[#111f38] border border-slate-200 dark:border-slate-800 hover:shadow-md transition-all"
          >
            <div className={`p-3 rounded-xl bg-gradient-to-br ${link.color} w-fit text-white mb-3 group-hover:scale-110 transition-transform`}>
              <link.icon className="w-5 h-5" />
            </div>
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">{link.label}</p>
          </Link>
        ))}
      </div>

      {/* Notices & Assignments */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Pinned Notices" subtitle="Latest announcements" action={
          <Link to="/notices" className="text-xs font-medium text-[#0d6b4f] dark:text-[#1a8a70] hover:underline inline-flex items-center gap-1">
            View all <ArrowRight className="w-3 h-3" />
          </Link>
        }>
          {data?.notices?.length === 0 ? (
            <p className="text-sm text-slate-500 text-center py-8">No notices</p>
          ) : (
            <div className="space-y-3">
              {data?.notices?.map((notice) => (
                <div key={notice.id} className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                  <Bell className="w-4 h-4 text-[#c9a227] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{notice.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">{notice.content}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <div className="space-y-4">
          <HadithWidget />
          <PrayerTimesWidget />
        </div>
      </div>
    </div>
  );
}

