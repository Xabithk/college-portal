import React, { useState, useEffect } from 'react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Skeleton } from '../../components/ui/Skeleton';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import ClassFilter from '../../components/ui/ClassFilter';
import { attendanceAPI, studentsAPI } from '../../api/endpoints';
import { Plus, CalendarCheck, Trash2, BarChart3, Users, CheckCheck, Download, Pencil } from 'lucide-react';
import { exportToCSV } from '../../utils/excelExport';
import toast from 'react-hot-toast';

export default function Attendance() {
  const [attendance, setAttendance] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [department, setDepartment] = useState('');
  const [analytics, setAnalytics] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    student: '',
    subject: 'General Class',
    date: new Date().toISOString().split('T')[0],
    status: 'P',
  });

  const fetchData = async (dept = department) => {
    setLoading(true);
    try {
      const params = dept ? { course: dept } : {};
      const [attRes, studRes, anRes] = await Promise.all([
        attendanceAPI.getAll(params),
        studentsAPI.getAll(params),
        attendanceAPI.getAnalytics(params),
      ]);
      setAttendance(Array.isArray(attRes.data) ? attRes.data : []);
      setStudents(Array.isArray(studRes.data) ? studRes.data : []);
      setAnalytics(anRes.data || null);
    } catch (err) {
      toast.error('Failed to load attendance');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDepartmentChange = (val) => {
    setDepartment(val);
    fetchData(val);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const data = {
        student: parseInt(form.student),
        subject: form.subject,
        date: form.date,
        status: form.status,
      };
      if (editingRecord) {
        await attendanceAPI.update(editingRecord.id, data);
        toast.success('Attendance updated');
      } else {
        await attendanceAPI.create(data);
        toast.success('Attendance recorded');
      }
      setModalOpen(false);
      setEditingRecord(null);
      setForm({ student: '', subject: 'General Class', date: new Date().toISOString().split('T')[0], status: 'P' });
      fetchData();
    } catch (err) {
      toast.error('Failed to record attendance');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await attendanceAPI.delete(id);
      toast.success('Record deleted');
      fetchData();
    } catch (err) {
      toast.error('Failed to delete record');
    }
  };

  const handleEdit = (record) => {
    setEditingRecord(record);
    setForm({ student: String(record.student), subject: record.subject, date: record.date, status: record.status });
    setModalOpen(true);
  };

  const handleExportExcel = () => {
    if (attendance.length === 0) {
      toast.error('No attendance records to export');
      return;
    }
    exportToCSV(
      `Attendance_${new Date().toISOString().split('T')[0]}.csv`,
      ['Student Name', 'Roll No', 'Subject', 'Date', 'Status'],
      attendance.map((rec) => [
        rec.student_details?.full_name || `#${rec.student}`,
        rec.student_details?.roll_no || '',
        rec.subject || '',
        rec.date || '',
        statusLabel[rec.status] || rec.status,
      ])
    );
    toast.success('Attendance exported to Excel');
  };

  const handleMarkAllPresent = async () => {
    setSaving(true);
    try {
      const res = await attendanceAPI.markAllPresent({
        subject: form.subject || 'General Class',
        date: form.date,
      });
      toast.success(res.data?.message || 'All students marked present');
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to mark all present');
    } finally {
      setSaving(false);
    }
  };

  const statusVariant = {
    P: 'success',
    A: 'danger',
    L: 'warning',
    H: 'info',
  };

  const statusLabel = {
    P: 'Present',
    A: 'Absent',
    L: 'Late',
    H: 'Half Day',
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Attendance</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Track student attendance</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={handleExportExcel} disabled={attendance.length === 0}>
            <Download className="w-4 h-4 mr-2" /> Download Excel
          </Button>
          <Button variant="gold" onClick={handleMarkAllPresent} loading={saving}>
            <CheckCheck className="w-4 h-4 mr-2" /> Mark All Present
          </Button>
          <Button onClick={() => setModalOpen(true)}>
            <Plus className="w-4 h-4 mr-2" /> Record Attendance
          </Button>
        </div>
      </div>

      {/* Class Filter */}
      <div className="flex flex-wrap items-center gap-3">
        <ClassFilter value={department} onChange={handleDepartmentChange} />
      </div>

      {/* Analytics Cards */}
      {analytics && (
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <Card className="!p-4">
            <p className="text-xs font-semibold text-slate-500 uppercase">Total Days</p>
            <p className="text-2xl font-bold text-slate-800 dark:text-slate-100 mt-1">{analytics.total_classes}</p>
          </Card>
          <Card className="!p-4">
            <p className="text-xs font-semibold text-emerald-600 uppercase">Present</p>
            <p className="text-2xl font-bold text-emerald-600 mt-1">{analytics.present}</p>
          </Card>
          <Card className="!p-4">
            <p className="text-xs font-semibold text-red-500 uppercase">Absent</p>
            <p className="text-2xl font-bold text-red-500 mt-1">{analytics.absent}</p>
          </Card>
          <Card className="!p-4">
            <p className="text-xs font-semibold text-amber-500 uppercase">Late</p>
            <p className="text-2xl font-bold text-amber-500 mt-1">{analytics.late}</p>
          </Card>
          <Card className="!p-4">
            <p className="text-xs font-semibold text-[#0d6b4f] uppercase">Percentage</p>
            <p className="text-2xl font-bold text-[#0d6b4f] dark:text-[#1a8a70] mt-1">{analytics.percentage}%</p>
          </Card>
        </div>
      )}

      {/* Subject Breakdown */}
      {analytics?.subject_breakdown?.length > 0 && (
        <Card title="Subject-wise Attendance" subtitle="Present percentage by subject">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {analytics.subject_breakdown.map((subj, idx) => (
              <div key={idx} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">{subj.subject}</p>
                  <BarChart3 className="w-4 h-4 text-[#0d6b4f]" />
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex-1 h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#0d6b4f] rounded-full"
                      style={{ width: `${subj.percentage}%` }}
                    />
                  </div>
                  <span className="text-sm font-bold text-slate-700 dark:text-slate-200">{subj.percentage}%</span>
                </div>
                <p className="text-xs text-slate-500 mt-1.5">{subj.present} present out of {subj.total} classes</p>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Attendance Table */}
      <Card title="Recent Attendance Records">
        {loading ? (
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
          </div>
        ) : attendance.length === 0 ? (
          <div className="text-center py-12">
            <CalendarCheck className="w-12 h-12 mx-auto text-slate-300 dark:text-slate-600 mb-3" />
            <p className="text-sm text-slate-500 dark:text-slate-400">No attendance records yet</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-left">
                  <th className="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">Student</th>
                  <th className="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">Subject</th>
                  <th className="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">Date</th>
                  <th className="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">Status</th>
                  <th className="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {attendance.map((rec) => (
                  <tr key={rec.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-800 dark:text-slate-100">{rec.student_details?.full_name || `#${rec.student}`}</p>
                      <p className="text-xs text-slate-500">{rec.student_details?.roll_no || ''}</p>
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{rec.subject}</td>
                    <td className="px-4 py-3 text-slate-500">{rec.date}</td>
                    <td className="px-4 py-3">
                      <Badge variant={statusVariant[rec.status] || 'info'}>{statusLabel[rec.status] || rec.status}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <button onClick={() => handleEdit(rec)} title="Edit attendance" className="p-2 rounded-lg text-slate-400 hover:text-[#0d6b4f] hover:bg-emerald-50 dark:hover:bg-emerald-950/30 mr-1">
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDelete(rec.id)} className="p-2 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Add Modal */}
      <Modal isOpen={modalOpen} onClose={() => { setModalOpen(false); setEditingRecord(null); }} title={editingRecord ? 'Edit Attendance' : 'Record Attendance'} maxWidth="max-w-lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Student</label>
            <select
              name="student"
              value={form.student}
              onChange={(e) => setForm({ ...form, student: e.target.value })}
              disabled={Boolean(editingRecord)}
              required
              className="w-full px-3.5 py-2.5 bg-white dark:bg-[#111f38] border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-[#0d6b4f]"
            >
              <option value="">Select student</option>
              {students.map((s) => (
                <option key={s.id} value={s.id}>{s.full_name} ({s.roll_no})</option>
              ))}
            </select>
          </div>
          <Input label="Subject" name="subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} required placeholder="e.g. Hadith Sciences" />
          <Input label="Date" name="date" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required />
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Status</label>
            <select
              name="status"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-white dark:bg-[#111f38] border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-[#0d6b4f]"
            >
              <option value="P">Present</option>
              <option value="A">Absent</option>
              <option value="L">Late</option>
              <option value="H">Half Day</option>
            </select>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" loading={saving}>Save Record</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
