import React, { useState, useEffect } from 'react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Skeleton } from '../../components/ui/Skeleton';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import ClassFilter from '../../components/ui/ClassFilter';
import { feesAPI, studentsAPI } from '../../api/endpoints';
import { Plus, Trash2, Pencil, DollarSign, Download, CalendarPlus } from 'lucide-react';
import { generateSimpleReceiptPDF } from '../../utils/pdfExport';
import { exportToCSV } from '../../utils/excelExport';
import toast from 'react-hot-toast';

export default function Fees() {
  const [fees, setFees] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [department, setDepartment] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    student: '',
    title: 'Semester Fee',
    amount: '',
    paid_amount: '',
    due_date: '',
  });

  const fetchData = async (dept = department) => {
    setLoading(true);
    try {
      const params = dept ? { course: dept } : {};
      const [feeRes, studRes] = await Promise.all([feesAPI.getAll(params), studentsAPI.getAll(params)]);
      setFees(Array.isArray(feeRes.data) ? feeRes.data : []);
      setStudents(Array.isArray(studRes.data) ? studRes.data : []);
    } catch (err) {
      toast.error('Failed to load fees');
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
    setForm({
      student: '',
      title: 'Semester Fee',
      amount: '',
      paid_amount: '',
      due_date: '',
    });
    setModalOpen(true);
  };

  const openEdit = (fee) => {
    setEditing(fee);
    setForm({
      student: fee.student,
      title: fee.title,
      amount: fee.amount,
      paid_amount: fee.paid_amount,
      due_date: fee.due_date,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        student: parseInt(form.student),
        title: form.title,
        amount: parseFloat(form.amount),
        paid_amount: parseFloat(form.paid_amount || 0),
        due_date: form.due_date,
      };
      if (editing) {
        await feesAPI.update(editing.id, payload);
        toast.success('Fee record updated');
      } else {
        await feesAPI.create(payload);
        toast.success('Fee record added');
      }
      setModalOpen(false);
      fetchData();
    } catch (err) {
      toast.error('Failed to save fee record');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await feesAPI.delete(id);
      toast.success('Fee record deleted');
      fetchData();
    } catch (err) {
      toast.error('Failed to delete fee record');
    }
  };

  const handleExportExcel = () => {
    if (fees.length === 0) {
      toast.error('No fee records to export');
      return;
    }
    exportToCSV(
      `Fees_${new Date().toISOString().split('T')[0]}.csv`,
      ['Student Name', 'Roll No', 'Fee Title', 'Amount', 'Paid', 'Due', 'Due Date', 'Status', 'Receipt No'],
      fees.map((fee) => [
        fee.student_details?.full_name || `#${fee.student}`,
        fee.student_details?.roll_no || '',
        fee.title || '',
        fee.amount ?? '',
        fee.paid_amount ?? '',
        fee.due_amount ?? '',
        fee.due_date || '',
        fee.status || '',
        fee.receipt_no || '',
      ])
    );
    toast.success('Fees exported to Excel');
  };

  const handleGenerateMonthlyFees = async () => {
    setSaving(true);
    try {
      const res = await feesAPI.generateMonthlyFees();
      toast.success(res.data?.message || 'Monthly fees generated');
      fetchData();
    } catch (err) {
      toast.error('Failed to generate monthly fees');
    } finally {
      setSaving(false);
    }
  };

  const statusVariant = {
    Paid: 'success',
    Pending: 'warning',
    Partial: 'info',
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Fees</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Manage student fees & payments</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={handleExportExcel} disabled={fees.length === 0}>
            <Download className="w-4 h-4 mr-2" /> Download Excel
          </Button>
          <Button variant="gold" onClick={handleGenerateMonthlyFees} loading={saving}>
            <CalendarPlus className="w-4 h-4 mr-2" /> Generate Monthly Fees
          </Button>
          <Button onClick={openAdd}>
            <Plus className="w-4 h-4 mr-2" /> Add Fee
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
        ) : fees.length === 0 ? (
          <div className="text-center py-12">
            <DollarSign className="w-12 h-12 mx-auto text-slate-300 dark:text-slate-600 mb-3" />
            <p className="text-sm text-slate-500 dark:text-slate-400">No fee records found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-left">
                  <th className="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">Student</th>
                  <th className="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">Fee Title</th>
                  <th className="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">Amount</th>
                  <th className="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">Paid</th>
                  <th className="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">Due Date</th>
                  <th className="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">Status</th>
                  <th className="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">Receipt</th>
                  <th className="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {fees.map((fee) => (
                  <tr key={fee.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-800 dark:text-slate-100">{fee.student_details?.full_name || `#${fee.student}`}</p>
                      <p className="text-xs text-slate-500">{fee.student_details?.roll_no || ''}</p>
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{fee.title}</td>
                    <td className="px-4 py-3 font-semibold text-slate-800 dark:text-slate-100">₹{fee.amount}</td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">₹{fee.paid_amount}</td>
                    <td className="px-4 py-3 text-slate-500">{fee.due_date}</td>
                    <td className="px-4 py-3">
                      <Badge variant={statusVariant[fee.status] || 'info'}>{fee.status}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => generateSimpleReceiptPDF(fee, fee.student_details)}
                        className="text-xs font-medium text-[#0d6b4f] dark:text-[#1a8a70] hover:underline inline-flex items-center gap-1"
                      >
                        <Download className="w-3.5 h-3.5" /> Receipt
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <button onClick={() => openEdit(fee)} className="p-2 rounded-lg text-slate-400 hover:text-[#0d6b4f] hover:bg-emerald-50 dark:hover:bg-emerald-950/30">
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleDelete(fee.id)} className="p-2 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30">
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
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Fee' : 'Add Fee'} maxWidth="max-w-xl">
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
          <Input label="Fee Title" name="title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Total Amount (₹)" name="amount" type="number" min="0" step="0.01" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required />
            <Input label="Paid Amount (₹)" name="paid_amount" type="number" min="0" step="0.01" value={form.paid_amount} onChange={(e) => setForm({ ...form, paid_amount: e.target.value })} />
          </div>
          <Input label="Due Date" name="due_date" type="date" value={form.due_date} onChange={(e) => setForm({ ...form, due_date: e.target.value })} required />
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" loading={saving}>{editing ? 'Update' : 'Save'} Fee</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
