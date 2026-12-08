import React, { useState, useEffect } from 'react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Skeleton } from '../../components/ui/Skeleton';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import ClassFilter from '../../components/ui/ClassFilter';
import { resultsAPI, studentsAPI } from '../../api/endpoints';
import { Plus, Trash2, Pencil, ClipboardList, Download } from 'lucide-react';
import { exportElementToPDF } from '../../utils/pdfExport';
import { exportToCSV } from '../../utils/excelExport';
import toast from 'react-hot-toast';

export default function Results() {
  const [results, setResults] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [department, setDepartment] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    student: '',
    subject: '',
    semester: 1,
    internal_marks: 0,
    external_marks: 0,
    grade: 'A',
    gpa: 4.0,
  });

  const fetchData = async (dept = department) => {
    setLoading(true);
    try {
      const params = dept ? { course: dept } : {};
      const [resRes, studRes] = await Promise.all([resultsAPI.getAll(params), studentsAPI.getAll(params)]);
      setResults(Array.isArray(resRes.data) ? resRes.data : []);
      setStudents(Array.isArray(studRes.data) ? studRes.data : []);
    } catch (err) {
      toast.error('Failed to load results');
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

  const openAdd = () => {
    setEditing(null);
    setForm({ student: '', subject: '', semester: 1, internal_marks: 0, external_marks: 0, grade: 'A', gpa: 4.0 });
    setModalOpen(true);
  };

  const openEdit = (result) => {
    setEditing(result);
    setForm({
      student: result.student,
      subject: result.subject,
      semester: result.semester,
      internal_marks: result.internal_marks,
      external_marks: result.external_marks,
      grade: result.grade,
      gpa: result.gpa,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        student: parseInt(form.student),
        subject: form.subject,
        semester: parseInt(form.semester),
        internal_marks: parseFloat(form.internal_marks),
        external_marks: parseFloat(form.external_marks),
        grade: form.grade,
        gpa: parseFloat(form.gpa),
      };
      if (editing) {
        await resultsAPI.update(editing.id, payload);
        toast.success('Result updated');
      } else {
        await resultsAPI.create(payload);
        toast.success('Result added');
      }
      setModalOpen(false);
      fetchData();
    } catch (err) {
      toast.error('Failed to save result');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await resultsAPI.delete(id);
      toast.success('Result deleted');
      fetchData();
    } catch (err) {
      toast.error('Failed to delete result');
    }
  };

  const handleExportExcel = () => {
    if (results.length === 0) {
      toast.error('No results to export');
      return;
    }
    exportToCSV(
      `Results_${new Date().toISOString().split('T')[0]}.csv`,
      ['Student Name', 'Roll No', 'Subject', 'Semester', 'Internal', 'External', 'Total', 'Grade', 'GPA'],
      results.map((r) => [
        r.student_details?.full_name || `#${r.student}`,
        r.student_details?.roll_no || '',
        r.subject || '',
        r.semester || '',
        r.internal_marks ?? '',
        r.external_marks ?? '',
        r.total_marks ?? '',
        r.grade || '',
        r.gpa ?? '',
      ])
    );
    toast.success('Results exported to Excel');
  };

  const gradeVariant = (grade) => {
    if (grade.startsWith('A')) return 'success';
    if (grade.startsWith('B')) return 'info';
    if (grade.startsWith('C')) return 'warning';
    return 'danger';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Results</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Manage student results & grades</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={handleExportExcel} disabled={results.length === 0}>
            <Download className="w-4 h-4 mr-2" /> Download Excel
          </Button>
          <Button onClick={openAdd}>
            <Plus className="w-4 h-4 mr-2" /> Add Result
          </Button>
        </div>
      </div>

      {/* Class Filter */}
      <div className="flex flex-wrap items-center gap-3">
        <ClassFilter value={department} onChange={handleDepartmentChange} />
      </div>

      <Card>
        {loading ? (
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
          </div>
        ) : results.length === 0 ? (
          <div className="text-center py-12">
            <ClipboardList className="w-12 h-12 mx-auto text-slate-300 dark:text-slate-600 mb-3" />
            <p className="text-sm text-slate-500 dark:text-slate-400">No results recorded yet</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-left">
                  <th className="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">Student</th>
                  <th className="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">Subject</th>
                  <th className="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">Sem</th>
                  <th className="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">Internal</th>
                  <th className="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">External</th>
                  <th className="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">Total</th>
                  <th className="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">Grade</th>
                  <th className="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">GPA</th>
                  <th className="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {results.map((result) => (
                  <tr key={result.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-800 dark:text-slate-100">{result.student_details?.full_name || `#${result.student}`}</p>
                      <p className="text-xs text-slate-500">{result.student_details?.roll_no || ''}</p>
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{result.subject}</td>
                    <td className="px-4 py-3 text-slate-500">{result.semester}</td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{result.internal_marks}</td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{result.external_marks}</td>
                    <td className="px-4 py-3 font-semibold text-slate-800 dark:text-slate-100">{result.total_marks}</td>
                    <td className="px-4 py-3">
                      <Badge variant={gradeVariant(result.grade)}>{result.grade}</Badge>
                    </td>
                    <td className="px-4 py-3 font-semibold text-[#0d6b4f] dark:text-[#1a8a70]">{result.gpa}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <button onClick={() => openEdit(result)} className="p-2 rounded-lg text-slate-400 hover:text-[#0d6b4f] hover:bg-emerald-50 dark:hover:bg-emerald-950/30">
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleDelete(result.id)} className="p-2 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Add/Edit Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Result' : 'Add Result'} maxWidth="max-w-xl">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Student</label>
            <select
              name="student"
              value={form.student}
              onChange={(e) => setForm({ ...form, student: e.target.value })}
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
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Semester</label>
              <select name="semester" value={form.semester} onChange={(e) => setForm({ ...form, semester: e.target.value })} className="w-full px-3.5 py-2.5 bg-white dark:bg-[#111f38] border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-[#0d6b4f]">
                {[1,2,3,4,5,6,7,8].map((s) => <option key={s} value={s}>Semester {s}</option>)}
              </select>
            </div>
            <Input label="Grade" name="grade" value={form.grade} onChange={(e) => setForm({ ...form, grade: e.target.value })} required />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <Input label="Internal Marks" name="internal_marks" type="number" min="0" max="50" value={form.internal_marks} onChange={(e) => setForm({ ...form, internal_marks: e.target.value })} required />
            <Input label="External Marks" name="external_marks" type="number" min="0" max="100" value={form.external_marks} onChange={(e) => setForm({ ...form, external_marks: e.target.value })} required />
            <Input label="GPA (0-4)" name="gpa" type="number" step="0.01" min="0" max="4" value={form.gpa} onChange={(e) => setForm({ ...form, gpa: e.target.value })} required />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" loading={saving}>{editing ? 'Update' : 'Save'} Result</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
