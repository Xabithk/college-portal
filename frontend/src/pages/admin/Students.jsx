import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Skeleton } from '../../components/ui/Skeleton';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import ClassFilter from '../../components/ui/ClassFilter';
import { studentsAPI } from '../../api/endpoints';
import { Plus, Search, Pencil, Trash2, Users, Mail, Phone, Download } from 'lucide-react';
import { exportToCSV } from '../../utils/excelExport';
import toast from 'react-hot-toast';

export default function Students() {
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('');
  const [deleteModal, setDeleteModal] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchStudents = async (params = {}) => {
    setLoading(true);
    try {
      const res = await studentsAPI.getAll(params);
      setStudents(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      toast.error('Failed to load students');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

const handleDepartmentChange = (val) => {
    setDepartment(val);
    fetchStudents({ search, course: val });
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchStudents({ search, course: department });
  };

  const handleExportExcel = () => {
    if (students.length === 0) {
      toast.error('No students to export');
      return;
    }
    exportToCSV(
      `Students_${new Date().toISOString().split('T')[0]}.csv`,
['Student Name', 'Roll No', 'Email', 'Phone', 'Course', 'Semester', 'Batch', 'DOB', 'Address', 'Guardian', 'Guardian Phone'],
      students.map((s) => [
        s.full_name || '',
        s.roll_no || '',
        s.email || '',
        s.phone || '',
        s.course || s.department || '',
        s.semester || '',
        s.batch || '',
        s.dob || '',
        s.address || '',
        s.guardian_name || '',
        s.guardian_phone || '',
      ])
    );
    toast.success('Students exported to Excel');
  };

  const handleDelete = async () => {
    if (!deleteModal) return;
    setDeleting(true);
    try {
      await studentsAPI.delete(deleteModal.id);
      toast.success('Student deleted successfully');
      setDeleteModal(null);
      fetchStudents();
    } catch (err) {
      toast.error('Failed to delete student');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Students</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Manage student records</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={handleExportExcel} disabled={students.length === 0}>
            <Download className="w-4 h-4 mr-2" /> Download Excel
          </Button>
          <Button onClick={() => navigate('/admin/students/add')}>
            <Plus className="w-4 h-4 mr-2" /> Add Student
          </Button>
        </div>
      </div>

{/* Search */}
      <form onSubmit={handleSearch} className="flex flex-wrap gap-3 items-center">
        <div className="flex-1 max-w-md">
          <Input
            placeholder="Search by name, roll no..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <ClassFilter value={department} onChange={handleDepartmentChange} />
        <Button type="submit" variant="secondary">
          <Search className="w-4 h-4 mr-2" /> Search
        </Button>
      </form>

      {/* Table */}
      <Card>
        {loading ? (
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} className="h-14 w-full" />
            ))}
          </div>
        ) : students.length === 0 ? (
          <div className="text-center py-12">
            <Users className="w-12 h-12 mx-auto text-slate-300 dark:text-slate-600 mb-3" />
            <p className="text-sm text-slate-500 dark:text-slate-400">No students found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-left">
                  <th className="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">Student</th>
                  <th className="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">Roll No</th>
<th className="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">Course</th>
                  <th className="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">Semester</th>
                  <th className="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">Batch</th>
                  <th className="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {students.map((student) => (
                  <tr key={student.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-[#0d6b4f]/15 flex items-center justify-center text-[#0d6b4f] dark:text-[#1a8a70] font-bold text-sm">
                          {student.full_name?.[0] || 'S'}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-800 dark:text-slate-100">{student.full_name}</p>
                          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                            <Mail className="w-3 h-3" />
                            {student.email}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-600 dark:text-slate-300">{student.roll_no}</td>
                    <td className="px-4 py-3">
<Badge variant="info">{student.course || student.department}</Badge>
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">Sem {student.semester}</td>
                    <td className="px-4 py-3 text-slate-500 dark:text-slate-400">{student.batch}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => navigate(`/admin/students/${student.id}/edit`)}
                          className="p-2 rounded-lg text-slate-400 hover:text-[#0d6b4f] hover:bg-emerald-50 dark:hover:bg-emerald-950/30 transition-colors"
                          title="Edit"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeleteModal(student)}
                          className="p-2 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                          title="Delete"
                        >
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

      {/* Delete Modal */}
      <Modal
        isOpen={!!deleteModal}
        onClose={() => setDeleteModal(null)}
        title="Delete Student"
        maxWidth="max-w-md"
      >
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Are you sure you want to delete <strong>{deleteModal?.full_name}</strong> ({deleteModal?.roll_no})? This action cannot be undone.
        </p>
        <div className="flex gap-3 justify-end mt-6">
          <Button variant="secondary" onClick={() => setDeleteModal(null)}>Cancel</Button>
          <Button variant="danger" onClick={handleDelete} loading={deleting}>Delete</Button>
        </div>
      </Modal>
    </div>
  );
}

