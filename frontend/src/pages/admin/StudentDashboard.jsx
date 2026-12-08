import React, { useState, useEffect } from 'react';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Skeleton } from '../../components/ui/Skeleton';
import { studentsAPI, attendanceAPI, resultsAPI, feesAPI, assignmentsAPI, libraryAPI } from '../../api/endpoints';
import { Download, CalendarCheck, GraduationCap, DollarSign, BookOpen, FileText, ChevronDown, User } from 'lucide-react';
import { exportElementToPDF } from '../../utils/pdfExport';
import toast from 'react-hot-toast';

export default function StudentDashboard() {
  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState('');
  const [studentData, setStudentData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dataLoading, setDataLoading] = useState(false);

  // Fetch students list
  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const res = await studentsAPI.getAll();
        setStudents(Array.isArray(res.data) ? res.data : []);
        if (res.data?.length > 0) {
          setSelectedStudent(String(res.data[0].id));
        }
      } catch (err) {
        toast.error('Failed to load students');
      } finally {
        setLoading(false);
      }
    };
    fetchStudents();
  }, []);

  // Fetch selected student's data
  useEffect(() => {
    if (!selectedStudent) return;
    const fetchStudentData = async () => {
      setDataLoading(true);
      try {
        const student = students.find((s) => String(s.id) === String(selectedStudent));
        const [attRes, cgpaRes, feeRes, assignRes, borrowRes] = await Promise.all([
          attendanceAPI.getAnalytics({ student: selectedStudent }),
          resultsAPI.getCGPA({ student: selectedStudent }),
          feesAPI.getAll({ student: selectedStudent }),
          assignmentsAPI.getAll(),
          libraryAPI.getBorrows({ student: selectedStudent }),
        ]);
        setStudentData({
          student,
          attendance: attRes.data,
          cgpa: cgpaRes.data,
          fees: Array.isArray(feeRes.data) ? feeRes.data : [],
          assignments: Array.isArray(assignRes.data) ? assignRes.data : [],
          borrows: Array.isArray(borrowRes.data) ? borrowRes.data : [],
        });
      } catch (err) {
        toast.error('Failed to load student data');
      } finally {
        setDataLoading(false);
      }
    };
    fetchStudentData();
  }, [selectedStudent, students]);

  const handleExportPDF = () => {
    if (!studentData?.student) return;
    const name = studentData.student.full_name || 'Student';
    exportElementToPDF('student-dashboard-slip', `${name}_Dashboard.pdf`);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-24" />
        <div className="grid grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-28" />)}
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  const studentName = studentData?.student?.full_name || 'Student';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Student Dashboard</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">View any student's complete academic overview</p>
        </div>
        <Button variant="outline" onClick={handleExportPDF} disabled={!studentData}>
          <Download className="w-4 h-4 mr-2" /> Export PDF
        </Button>
      </div>

      {/* Student Selector */}
      <Card>
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-[#0d6b4f]/10 text-[#0d6b4f] dark:text-[#1a8a70]">
            <User className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">
              Select Student
            </label>
            <select
              value={selectedStudent}
              onChange={(e) => setSelectedStudent(e.target.value)}
              className="w-full max-w-md px-3.5 py-2.5 bg-white dark:bg-[#111f38] border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-[#0d6b4f]"
            >
              {students.map((s) => (
                <option key={s.id} value={s.id}>{s.full_name} ({s.roll_no})</option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      {dataLoading ? (
        <div className="space-y-6">
          <div className="grid grid-cols-3 gap-4">
            {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-28" />)}
          </div>
          <Skeleton className="h-96" />
        </div>
      ) : studentData ? (
        <div id="student-dashboard-slip" className="space-y-6">
          {/* Student Info Banner */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0d6b4f] to-[#0a1628] text-white p-6">
            <div className="absolute top-0 right-0 w-64 h-64 bg-[#c9a227]/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none" />
            <div className="relative z-10 flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center text-2xl font-bold">
                {studentData.student?.full_name?.[0] || 'S'}
              </div>
              <div className="flex-1">
                <h2 className="text-xl font-bold">{studentName}</h2>
                <div className="flex flex-wrap gap-2 mt-2">
                  <Badge variant="gold">{studentData.student?.roll_no}</Badge>
<Badge variant="info">{studentData.student?.course}</Badge>
                  <Badge variant="success">Semester {studentData.student?.semester}</Badge>
                  <Badge variant="gold">{studentData.student?.batch}</Badge>
                </div>
                <p className="text-xs text-emerald-200/80 mt-2">{studentData.student?.email}</p>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Card className="!p-5">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-[#0d6b4f]/15 text-[#0d6b4f] dark:text-[#1a8a70]">
                  <CalendarCheck className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 uppercase font-semibold">Attendance</p>
                  <p className="text-2xl font-bold text-slate-800 dark:text-slate-100">{studentData.attendance?.percentage || 100}%</p>
                  <p className="text-xs text-slate-400">{studentData.attendance?.present || 0} present / {studentData.attendance?.total_classes || 0} classes</p>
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
                  <p className="text-2xl font-bold text-slate-800 dark:text-slate-100">{studentData.cgpa?.cgpa || '0.00'}</p>
                  <p className="text-xs text-slate-400">{studentData.cgpa?.total_subjects || 0} subjects</p>
                </div>
              </div>
            </Card>
            <Card className="!p-5">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-red-500/10 text-red-500">
                  <DollarSign className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 uppercase font-semibold">Fee Dues</p>
                  <p className="text-2xl font-bold text-slate-800 dark:text-slate-100">
                    ₹{studentData.fees.reduce((sum, f) => sum + parseFloat(f.due_amount || 0), 0).toFixed(2)}
                  </p>
                  <p className="text-xs text-slate-400">
                    {studentData.fees.filter((f) => f.status !== 'Paid').length} pending
                  </p>
                </div>
              </div>
            </Card>
          </div>

          {/* Fees */}
          <Card title="Recent Fees" subtitle="Latest fee records">
            {studentData.fees.length === 0 ? (
              <p className="text-sm text-slate-500 text-center py-6">No fee records</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-left">
                      <th className="px-4 py-2 font-semibold text-slate-500 text-xs uppercase tracking-wider">Title</th>
                      <th className="px-4 py-2 font-semibold text-slate-500 text-xs uppercase tracking-wider">Amount</th>
                      <th className="px-4 py-2 font-semibold text-slate-500 text-xs uppercase tracking-wider">Paid</th>
                      <th className="px-4 py-2 font-semibold text-slate-500 text-xs uppercase tracking-wider">Status</th>
                      <th className="px-4 py-2 font-semibold text-slate-500 text-xs uppercase tracking-wider">Due</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {studentData.fees.slice(0, 5).map((fee) => (
                      <tr key={fee.id}>
                        <td className="px-4 py-2.5 text-slate-700 dark:text-slate-200">{fee.title}</td>
                        <td className="px-4 py-2.5 font-semibold">₹{fee.amount}</td>
                        <td className="px-4 py-2.5">₹{fee.paid_amount}</td>
                        <td className="px-4 py-2.5">
                          <Badge variant={fee.status === 'Paid' ? 'success' : fee.status === 'Partial' ? 'info' : 'warning'}>{fee.status}</Badge>
                        </td>
                        <td className="px-4 py-2.5 text-slate-500">{fee.due_date}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>

          {/* Assignments & Borrows */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card title="Assignments" subtitle="Upcoming deadlines">
              {studentData.assignments.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-6">No assignments</p>
              ) : (
                <div className="space-y-2">
                  {studentData.assignments.slice(0, 4).map((a) => (
                    <div key={a.id} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                      <FileText className="w-4 h-4 text-[#0d6b4f] shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-slate-700 dark:text-slate-200 truncate">{a.title}</p>
                        <p className="text-xs text-slate-500">{a.subject} · Due {a.due_date}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
            <Card title="Library Borrows" subtitle="Currently borrowed books">
              {studentData.borrows.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-6">No books borrowed</p>
              ) : (
                <div className="space-y-2">
                  {studentData.borrows.slice(0, 4).map((b) => (
                    <div key={b.id} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                      <BookOpen className="w-4 h-4 text-[#c9a227] shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-slate-700 dark:text-slate-200 truncate">{b.book_details?.title || 'Book'}</p>
                        <p className="text-xs text-slate-500">Due {b.due_date} · {b.status}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        </div>
      ) : (
        <Card>
          <p className="text-center py-8 text-sm text-slate-500">Select a student to view their dashboard</p>
        </Card>
      )}
    </div>
  );
}

