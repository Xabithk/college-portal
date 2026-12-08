import React, { useState, useEffect } from 'react';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Skeleton } from '../../components/ui/Skeleton';
import { attendanceAPI } from '../../api/endpoints';
import { CalendarCheck } from 'lucide-react';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement } from 'chart.js';
import { Doughnut, Bar } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

export default function Attendance() {
  const [attendance, setAttendance] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [attRes, anRes] = await Promise.all([attendanceAPI.getAll(), attendanceAPI.getAnalytics()]);
        setAttendance(Array.isArray(attRes.data) ? attRes.data : []);
        setAnalytics(anRes.data || null);
      } catch (err) {
        console.error('Failed to load attendance', err);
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
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-80" />
          <Skeleton className="h-80" />
        </div>
      </div>
    );
  }

  const statusVariant = { P: 'success', A: 'danger', L: 'warning', H: 'info' };
  const statusLabel = { P: 'Present', A: 'Absent', L: 'Late', H: 'Half Day' };

  const doughnutData = {
    labels: ['Present', 'Absent', 'Late'],
    datasets: [
      {
        data: [
          analytics?.present || 0,
          analytics?.absent || 0,
          analytics?.late || 0,
        ],
        backgroundColor: ['#0d6b4f', '#ef4444', '#c9a227'],
        borderWidth: 0,
      },
    ],
  };

  const subjectData = {
    labels: analytics?.subject_breakdown?.map((s) => s.subject) || [],
    datasets: [
      {
        label: 'Attendance %',
        data: analytics?.subject_breakdown?.map((s) => s.percentage) || [],
        backgroundColor: '#0d6b4f',
        borderRadius: 8,
      },
    ],
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">My Attendance</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Track your class attendance</p>
      </div>

      {/* Overview */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="!p-4">
          <p className="text-xs font-semibold text-slate-500 uppercase">Total Days</p>
          <p className="text-2xl font-bold text-slate-800 dark:text-slate-100 mt-1">{analytics?.total_classes || 0}</p>
        </Card>
        <Card className="!p-4">
          <p className="text-xs font-semibold text-emerald-600 uppercase">Present</p>
          <p className="text-2xl font-bold text-emerald-600 mt-1">{analytics?.present || 0}</p>
        </Card>
        <Card className="!p-4">
          <p className="text-xs font-semibold text-red-500 uppercase">Absent</p>
          <p className="text-2xl font-bold text-red-500 mt-1">{analytics?.absent || 0}</p>
        </Card>
        <Card className="!p-4">
          <p className="text-xs font-semibold text-[#0d6b4f] uppercase">Percentage</p>
          <p className="text-2xl font-bold text-[#0d6b4f] dark:text-[#1a8a70] mt-1">{analytics?.percentage || 100}%</p>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Attendance Distribution">
          <div className="flex items-center justify-center h-64">
            <Doughnut
              data={doughnutData}
              options={{
                cutout: '70%',
                plugins: { legend: { position: 'bottom', labels: { usePointStyle: true, padding: 16 } } },
              }}
            />
          </div>
        </Card>
        <Card title="Subject-wise Attendance">
          <div className="h-64">
            <Bar
              data={subjectData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                  y: { beginAtZero: true, max: 100, grid: { color: 'rgba(0,0,0,0.05)' } },
                  x: { grid: { display: false } },
                },
              }}
            />
          </div>
        </Card>
      </div>

      {/* Attendance Records */}
      <Card title="Attendance Records" subtitle="Recent class attendance">
        {attendance.length === 0 ? (
          <div className="text-center py-12">
            <CalendarCheck className="w-12 h-12 mx-auto text-slate-300 dark:text-slate-600 mb-3" />
            <p className="text-sm text-slate-500 dark:text-slate-400">No attendance records yet</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-left">
                  <th className="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">Subject</th>
                  <th className="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">Date</th>
                  <th className="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {attendance.map((rec) => (
                  <tr key={rec.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{rec.subject}</td>
                    <td className="px-4 py-3 text-slate-500">{rec.date}</td>
                    <td className="px-4 py-3">
                      <Badge variant={statusVariant[rec.status] || 'info'}>{statusLabel[rec.status] || rec.status}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}

