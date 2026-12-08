import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Skeleton } from '../../components/ui/Skeleton';
import { HadithWidget } from '../../components/widgets/HadithWidget';
import { studentsAPI, facultyAPI, attendanceAPI, feesAPI, noticesAPI, eventsAPI } from '../../api/endpoints';
import { Users, GraduationCap, CalendarCheck, DollarSign, TrendingUp, TrendingDown, Bell, Calendar } from 'lucide-react';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, PointElement, LineElement } from 'chart.js';
import { Doughnut, Line } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, PointElement, LineElement);

const StatCard = ({ title, value, icon: Icon, color, trend, trendLabel }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="bg-white dark:bg-[#111f38] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all duration-200"
  >
    <div className="flex items-start justify-between">
      <div className="space-y-2">
        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{title}</p>
        <p className="text-3xl font-bold text-slate-800 dark:text-slate-100">{value}</p>
        {trend !== undefined && (
          <div className="flex items-center gap-1 text-xs font-medium">
            {trend >= 0 ? (
              <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
            ) : (
              <TrendingDown className="w-3.5 h-3.5 text-red-500" />
            )}
            <span className={trend >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}>
              {Math.abs(trend)}% {trend >= 0 ? 'up' : 'down'}
            </span>
            <span className="text-slate-400 ml-1">{trendLabel}</span>
          </div>
        )}
      </div>
      <div className={`p-3 rounded-xl ${color}`}>
        <Icon className="w-6 h-6 text-white" />
      </div>
    </div>
  </motion.div>
);

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notices, setNotices] = useState([]);
  const [events, setEvents] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [studentsRes, facultyRes, attendanceRes, feesRes, noticesRes, eventsRes] = await Promise.all([
          studentsAPI.getAll(),
          facultyAPI.getAll(),
          attendanceAPI.getAll(),
          feesAPI.getAll(),
          noticesAPI.getAll({ pinned: 'true' }),
          eventsAPI.getAll({ upcoming: 'true' }),
        ]);
        setStats({
          students: studentsRes.data?.length || studentsRes.data?.count || 0,
          faculty: facultyRes.data?.length || facultyRes.data?.count || 0,
          attendance: attendanceRes.data?.length || attendanceRes.data?.count || 0,
          fees: feesRes.data?.length || feesRes.data?.count || 0,
        });
        setNotices(Array.isArray(noticesRes.data) ? noticesRes.data.slice(0, 3) : []);
        setEvents(Array.isArray(eventsRes.data) ? eventsRes.data.slice(0, 3) : []);
      } catch (err) {
        console.error('Dashboard fetch error', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-32" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-80" />
          <Skeleton className="h-80" />
        </div>
      </div>
    );
  }

  const attendanceChartData = {
    labels: ['Present', 'Absent', 'Late'],
    datasets: [
      {
        data: stats ? [Math.floor(stats.attendance * 0.75), Math.floor(stats.attendance * 0.15), Math.floor(stats.attendance * 0.1)] : [0, 0, 0],
        backgroundColor: ['#0d6b4f', '#ef4444', '#c9a227'],
        borderWidth: 0,
      },
    ],
  };

  const weeklyData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        label: 'Attendance',
        data: [42, 38, 45, 40, 36, 28, 0],
        backgroundColor: '#0d6b4f20',
        borderColor: '#0d6b4f',
        borderWidth: 2,
        fill: true,
        tension: 0.4,
      },
    ],
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Admin Dashboard</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Welcome to AKMM Islamic College Management Portal</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Students" value={stats?.students || 0} icon={Users} color="bg-[#0d6b4f]" trend={12} trendLabel="vs last month" />
        <StatCard title="Faculty Members" value={stats?.faculty || 0} icon={GraduationCap} color="bg-[#1a8a70]" trend={5} trendLabel="vs last month" />
        <StatCard title="Attendance Records" value={stats?.attendance || 0} icon={CalendarCheck} color="bg-[#c9a227]" trend={8} trendLabel="vs last month" />
        <StatCard title="Fee Records" value={stats?.fees || 0} icon={DollarSign} color="bg-emerald-600" trend={-3} trendLabel="vs last month" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Attendance Overview" subtitle="Current distribution">
          <div className="flex items-center justify-center h-64">
            <Doughnut
              data={attendanceChartData}
              options={{
                cutout: '70%',
                plugins: { legend: { position: 'bottom', labels: { usePointStyle: true, padding: 16 } } },
              }}
            />
          </div>
        </Card>

        <Card title="Weekly Attendance Trend" subtitle="Current week">
          <div className="h-64">
            <Line
              data={weeklyData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: { y: { beginAtZero: true, grid: { color: 'rgba(0,0,0,0.05)' } }, x: { grid: { display: false } } },
              }}
            />
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card title="Pinned Notices" subtitle="Latest announcements" className="lg:col-span-2">
          {notices.length === 0 ? (
            <p className="text-sm text-slate-500 text-center py-8">No pinned notices</p>
          ) : (
            <div className="space-y-3">
              {notices.map((notice, idx) => (
                <div key={notice.id || idx} className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                  <Bell className="w-5 h-5 text-[#c9a227] shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{notice.title}</p>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2">{notice.content}</p>
                    <Badge variant="gold" className="mt-2">{notice.category}</Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <div className="space-y-4">
          <HadithWidget />
          <Card title="Upcoming Events" subtitle="Next 3 events" className="!p-4">
            {events.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-4">No upcoming events</p>
            ) : (
              <div className="space-y-2">
                {events.map((evt, idx) => (
                  <div key={evt.id || idx} className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                    <Calendar className="w-3.5 h-3.5 text-[#0d6b4f] shrink-0" />
                    <span className="flex-1 truncate">{evt.title}</span>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}

