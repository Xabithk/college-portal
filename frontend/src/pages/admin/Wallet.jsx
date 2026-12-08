import React, { useState, useEffect } from 'react';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Skeleton } from '../../components/ui/Skeleton';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { walletAPI, studentsAPI } from '../../api/endpoints';
import { Wallet as WalletIcon, Plus, Search, ArrowDownCircle, ArrowUpCircle, Snowflake, Flame, Check, X, Download, User } from 'lucide-react';
import { exportToCSV } from '../../utils/excelExport';
import toast from 'react-hot-toast';

export default function Wallet() {
  const [wallets, setWallets] = useState([]);
  const [students, setStudents] = useState([]);
  const [withdrawals, setWithdrawals] = useState([]);
  const [scholarships, setScholarships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedStudent, setSelectedStudent] = useState('');
  const [txModal, setTxModal] = useState(null);
  const [txForm, setTxForm] = useState({ amount: '', description: '', category: 'Other' });
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [walletRes, studRes, wdRes, schRes] = await Promise.all([
        walletAPI.getWallet(),
        studentsAPI.getAll(),
        walletAPI.getWithdrawals(),
        walletAPI.getScholarships(),
      ]);
      setWallets(Array.isArray(walletRes.data) ? walletRes.data : []);
      setStudents(Array.isArray(studRes.data) ? studRes.data : []);
      setWithdrawals(Array.isArray(wdRes.data) ? wdRes.data : []);
      setScholarships(Array.isArray(schRes.data) ? schRes.data : []);
    } catch (err) {
      toast.error('Failed to load wallet data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openTx = (wallet, type) => {
    setTxModal({ wallet, type });
    setTxForm({ amount: '', description: type === 'credit' ? 'Admin Credit' : 'Admin Debit', category: 'Other' });
  };

  const handleTx = async (e) => {
    e.preventDefault();
    if (!txModal) return;
    setSubmitting(true);
    try {
      const payload = {
        amount: parseFloat(txForm.amount),
        description: txForm.description,
        category: txForm.category,
      };
      if (txModal.type === 'credit') {
        await walletAPI.credit(txModal.wallet.id, payload);
        toast.success('Amount credited');
      } else {
        await walletAPI.debit(txModal.wallet.id, payload);
        toast.success('Amount debited');
      }
      setTxModal(null);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to process transaction');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleFreeze = async (wallet) => {
    try {
      if (wallet.status === 'active') {
        await walletAPI.freeze(wallet.id);
        toast.success('Wallet frozen');
      } else {
        await walletAPI.unfreeze(wallet.id);
        toast.success('Wallet unfrozen');
      }
      fetchData();
    } catch (err) {
      toast.error('Failed to update wallet status');
    }
  };

  const handleWithdrawalAction = async (wd, action) => {
    try {
      if (action === 'approve') {
        await walletAPI.approveWithdrawal(wd.id);
        toast.success('Withdrawal approved');
      } else {
        await walletAPI.rejectWithdrawal(wd.id, { admin_note: 'Rejected by admin' });
        toast.success('Withdrawal rejected');
      }
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to process withdrawal');
    }
  };

  const handleScholarshipAction = async (sch, action) => {
    try {
      if (action === 'approve') {
        await walletAPI.approveScholarship(sch.id);
        toast.success('Scholarship approved');
      } else {
        await walletAPI.rejectScholarship(sch.id);
        toast.success('Scholarship rejected');
      }
      fetchData();
    } catch (err) {
      toast.error('Failed to process scholarship');
    }
  };

const selectedWallet = wallets.find((w) => String(w.id) === String(selectedStudent));
  const selectedStudentId = selectedWallet?.student ? String(selectedWallet.student) : null;

  // Filter by selected student (if any) + search text
  const displayedWallets = wallets.filter((w) => {
    if (selectedStudentId && String(w.student) !== selectedStudentId) return false;
    const q = search.toLowerCase();
    return !q || w.student_name?.toLowerCase().includes(q) || w.roll_no?.toLowerCase().includes(q);
  });

  // Filter withdrawals & scholarships by the selected student
  const displayedWithdrawals = selectedStudentId
    ? withdrawals.filter((wd) => String(wd.wallet) === String(selectedStudent) || wd.roll_no === selectedWallet?.roll_no)
    : withdrawals;

  const displayedScholarships = selectedStudentId
    ? scholarships.filter((sch) => String(sch.wallet) === String(selectedStudent) || sch.roll_no === selectedWallet?.roll_no)
    : scholarships;

  const handleExportExcel = () => {
    if (displayedWallets.length === 0) {
      toast.error('No wallets to export');
      return;
    }
    exportToCSV(
      `Wallet_${new Date().toISOString().split('T')[0]}.csv`,
      ['Student Name', 'Roll No', 'Department', 'Balance', 'Total Credits', 'Total Debits', 'Status'],
      displayedWallets.map((w) => [
        w.student_name || '',
        w.roll_no || '',
        w.department || '',
        w.balance ?? '',
        w.total_credits ?? '',
        w.total_debits ?? '',
        w.status || '',
      ])
    );
    toast.success('Wallets exported to Excel');
  };

  const statusVariant = { Pending: 'warning', Approved: 'success', Rejected: 'danger', active: 'success', frozen: 'warning', closed: 'danger' };

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-28" />)}
        </div>
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
<div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Wallet Management</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Manage student wallets, credits, debits and requests</p>
        </div>
<Button variant="outline" onClick={handleExportExcel} disabled={displayedWallets.length === 0}>
          <Download className="w-4 h-4 mr-2" /> Download Excel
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
              Select Student Wallet
            </label>
            <select
              value={selectedStudent}
              onChange={(e) => setSelectedStudent(e.target.value)}
              className="w-full max-w-md px-3.5 py-2.5 bg-white dark:bg-[#111f38] border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-[#0d6b4f]"
            >
              <option value="">All wallets</option>
              {wallets.map((w) => (
                <option key={w.id} value={w.id}>{w.student_name} ({w.roll_no})</option>
              ))}
            </select>
          </div>
          {selectedWallet && (
            <div className="text-right">
              <p className="text-xs text-slate-500 uppercase font-semibold">Balance</p>
              <p className="text-lg font-bold text-[#0d6b4f] dark:text-[#1a8a70]">₹{selectedWallet.balance}</p>
            </div>
          )}
        </div>
      </Card>

{/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="!p-5">
          <p className="text-xs font-semibold text-slate-500 uppercase">Total Wallets</p>
          <p className="text-2xl font-bold text-slate-800 dark:text-slate-100 mt-1">{displayedWallets.length}</p>
        </Card>
        <Card className="!p-5">
          <p className="text-xs font-semibold text-amber-500 uppercase">Pending Withdrawals</p>
          <p className="text-2xl font-bold text-amber-500 mt-1">{displayedWithdrawals.filter((w) => w.status === 'Pending').length}</p>
        </Card>
        <Card className="!p-5">
          <p className="text-xs font-semibold text-[#0d6b4f] uppercase">Pending Scholarships</p>
          <p className="text-2xl font-bold text-[#0d6b4f] dark:text-[#1a8a70] mt-1">{displayedScholarships.filter((s) => s.status === 'Pending').length}</p>
        </Card>
      </div>

      {/* Search */}
      <div className="flex gap-3">
        <div className="flex-1 max-w-md">
          <Input placeholder="Search by name or roll no..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>

{/* Wallets Table */}
      <Card title="Student Wallets" subtitle={`${displayedWallets.length} wallets`}>
        {displayedWallets.length === 0 ? (
          <div className="text-center py-12">
            <WalletIcon className="w-12 h-12 mx-auto text-slate-300 dark:text-slate-600 mb-3" />
            <p className="text-sm text-slate-500 dark:text-slate-400">No wallets found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-left">
                  <th className="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">Student</th>
                  <th className="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">Balance</th>
                  <th className="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">Credits</th>
                  <th className="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">Debits</th>
                  <th className="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">Status</th>
                  <th className="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {displayedWallets.map((w) => (
                  <tr key={w.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-800 dark:text-slate-100">{w.student_name}</p>
                      <p className="text-xs text-slate-500">{w.roll_no}</p>
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-800 dark:text-slate-100">₹{w.balance}</td>
                    <td className="px-4 py-3 text-emerald-600">₹{w.total_credits}</td>
                    <td className="px-4 py-3 text-red-500">₹{w.total_debits}</td>
                    <td className="px-4 py-3">
                      <Badge variant={statusVariant[w.status] || 'info'} className="capitalize">{w.status}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <button onClick={() => openTx(w, 'credit')} className="p-2 rounded-lg text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/30" title="Credit">
                          <ArrowDownCircle className="w-4 h-4" />
                        </button>
                        <button onClick={() => openTx(w, 'debit')} className="p-2 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30" title="Debit">
                          <ArrowUpCircle className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleToggleFreeze(w)} className="p-2 rounded-lg text-slate-400 hover:text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-950/30" title={w.status === 'active' ? 'Freeze' : 'Unfreeze'}>
                          {w.status === 'active' ? <Snowflake className="w-4 h-4" /> : <Flame className="w-4 h-4" />}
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

{/* Withdrawal Requests */}
      <Card title="Withdrawal Requests" subtitle={`${displayedWithdrawals.length} total`}>
        {displayedWithdrawals.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-sm text-slate-500 dark:text-slate-400">No withdrawal requests</p>
          </div>
        ) : (
          <div className="space-y-3">
            {displayedWithdrawals.map((wd) => (
              <div key={wd.id} className="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                <div>
                  <p className="font-semibold text-slate-800 dark:text-slate-100">{wd.student_name} - ₹{wd.amount}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{wd.reason}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{new Date(wd.created_at).toLocaleDateString()}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={statusVariant[wd.status] || 'info'}>{wd.status}</Badge>
                  {wd.status === 'Pending' && (
                    <>
                      <button onClick={() => handleWithdrawalAction(wd, 'approve')} className="p-2 rounded-lg text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/30" title="Approve">
                        <Check className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleWithdrawalAction(wd, 'reject')} className="p-2 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30" title="Reject">
                        <X className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

{/* Scholarships */}
      <Card title="Scholarships" subtitle={`${displayedScholarships.length} total`}>
        {displayedScholarships.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-sm text-slate-500 dark:text-slate-400">No scholarships</p>
          </div>
        ) : (
          <div className="space-y-3">
            {displayedScholarships.map((sch) => (
              <div key={sch.id} className="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                <div>
                  <p className="font-semibold text-slate-800 dark:text-slate-100">{sch.student_name} - {sch.title}</p>
                  <p className="text-xs text-slate-500 mt-0.5">₹{sch.amount}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={statusVariant[sch.status] || 'info'}>{sch.status}</Badge>
                  {sch.status === 'Pending' && (
                    <>
                      <button onClick={() => handleScholarshipAction(sch, 'approve')} className="p-2 rounded-lg text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/30" title="Approve">
                        <Check className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleScholarshipAction(sch, 'reject')} className="p-2 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30" title="Reject">
                        <X className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Transaction Modal */}
      <Modal
        isOpen={!!txModal}
        onClose={() => setTxModal(null)}
        title={txModal?.type === 'credit' ? 'Credit Amount' : 'Debit Amount'}
        maxWidth="max-w-md"
      >
        {txModal && (
          <form onSubmit={handleTx} className="space-y-4">
            <p className="text-sm text-slate-500">Student: <strong className="text-slate-700 dark:text-slate-200">{txModal.wallet.student_name}</strong> · Balance: ₹{txModal.wallet.balance}</p>
            <Input label="Amount (₹)" name="amount" type="number" min="0" step="0.01" value={txForm.amount} onChange={(e) => setTxForm({ ...txForm, amount: e.target.value })} required placeholder="Enter amount" />
            <Input label="Description" name="description" value={txForm.description} onChange={(e) => setTxForm({ ...txForm, description: e.target.value })} required />
            <Input label="Category" name="category" value={txForm.category} onChange={(e) => setTxForm({ ...txForm, category: e.target.value })} />
            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="secondary" onClick={() => setTxModal(null)}>Cancel</Button>
              <Button type="submit" loading={submitting}>{txModal.type === 'credit' ? 'Credit' : 'Debit'}</Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
