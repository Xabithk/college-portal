import React, { useState, useEffect } from 'react';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Skeleton } from '../../components/ui/Skeleton';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { walletAPI } from '../../api/endpoints';
import { Wallet as WalletIcon, ArrowDownCircle, ArrowUpCircle, Plus, Loader, Bell, History, Send } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Wallet() {
  const [wallet, setWallet] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [withdrawals, setWithdrawals] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [withdrawModal, setWithdrawModal] = useState(false);
  const [withdrawForm, setWithdrawForm] = useState({ amount: '', reason: '' });
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [walletRes, histRes, wdRes, notifRes] = await Promise.all([
        walletAPI.getWallet(),
        walletAPI.getHistory(),
        walletAPI.getWithdrawals(),
        walletAPI.getNotifications(),
      ]);
      const walletList = Array.isArray(walletRes.data) ? walletRes.data : [];
      setWallet(walletList[0] || null);
      setTransactions(Array.isArray(histRes.data) ? histRes.data : []);
      setWithdrawals(Array.isArray(wdRes.data) ? wdRes.data : []);
      setNotifications(Array.isArray(notifRes.data) ? notifRes.data : []);
    } catch (err) {
      toast.error('Failed to load wallet data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleWithdraw = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await walletAPI.createWithdrawal({
        amount: parseFloat(withdrawForm.amount),
        reason: withdrawForm.reason,
      });
      toast.success('Withdrawal request submitted');
      setWithdrawModal(false);
      setWithdrawForm({ amount: '', reason: '' });
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to submit withdrawal request');
    } finally {
      setSubmitting(false);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await walletAPI.markAllNotificationsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
      toast.success('All notifications marked as read');
    } catch (err) {
      toast.error('Failed to mark notifications as read');
    }
  };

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

  const typeVariant = (type) => (type === 'Cr' ? 'success' : 'danger');
  const typeLabel = (type) => (type === 'Cr' ? 'Credit' : 'Debit');
  const statusVariant = { Pending: 'warning', Approved: 'success', Rejected: 'danger', Paid: 'success', Failed: 'danger' };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">My Wallet</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Manage your balance and transactions</p>
        </div>
        <Button onClick={() => setWithdrawModal(true)} disabled={!wallet || parseFloat(wallet.balance) <= 0}>
          <Send className="w-4 h-4 mr-2" /> Request Withdrawal
        </Button>
      </div>

      {/* Balance and stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="!p-5">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-xl bg-[#0d6b4f]/15 text-[#0d6b4f] dark:text-[#1a8a70]">
              <WalletIcon className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400 uppercase font-semibold">Balance</p>
              <p className="text-2xl font-bold text-slate-800 dark:text-slate-100">₹{wallet ? wallet.balance : '0.00'}</p>
              <p className="text-xs text-slate-400 capitalize">{wallet?.status || 'active'}</p>
            </div>
          </div>
        </Card>
        <Card className="!p-5">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-600">
              <ArrowDownCircle className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400 uppercase font-semibold">Total Credits</p>
              <p className="text-2xl font-bold text-emerald-600 mt-1">₹{wallet?.total_credits || '0.00'}</p>
            </div>
          </div>
        </Card>
        <Card className="!p-5">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-xl bg-red-500/10 text-red-500">
              <ArrowUpCircle className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400 uppercase font-semibold">Total Debits</p>
              <p className="text-2xl font-bold text-red-500 mt-1">₹{wallet?.total_debits || '0.00'}</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Notifications */}
      {notifications.length > 0 && (
        <Card
          title="Notifications"
          subtitle="Wallet updates"
          action={
            <button onClick={handleMarkAllRead} className="text-xs font-medium text-[#0d6b4f] dark:text-[#1a8a70] hover:underline">
              Mark all read
            </button>
          }
        >
          <div className="space-y-2">
            {notifications.slice(0, 5).map((n) => (
              <div key={n.id} className={`flex items-start gap-3 p-3 rounded-xl ${n.is_read ? 'bg-slate-50 dark:bg-slate-800/50' : 'bg-[#0d6b4f]/5 dark:bg-[#0d6b4f]/10 border border-[#0d6b4f]/20'}`}>
                <Bell className={`w-4 h-4 shrink-0 mt-0.5 ${n.is_read ? 'text-slate-400' : 'text-[#0d6b4f]'}`} />
                <div>
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{n.title}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{n.message}</p>
                  <p className="text-[10px] text-slate-400 mt-1">{new Date(n.created_at).toLocaleString()}</p>
                </div>
                {!n.is_read && <Badge variant="success">New</Badge>}
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Transaction History */}
      <Card title="Transaction History" subtitle={`${transactions.length} transactions`}>
        {transactions.length === 0 ? (
          <div className="text-center py-12">
            <History className="w-12 h-12 mx-auto text-slate-300 dark:text-slate-600 mb-3" />
            <p className="text-sm text-slate-500 dark:text-slate-400">No transactions yet</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-left">
                  <th className="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">Type</th>
                  <th className="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">Description</th>
                  <th className="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">Category</th>
                  <th className="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">Amount</th>
                  <th className="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">Balance</th>
                  <th className="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">Status</th>
                  <th className="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {transactions.slice(0, 10).map((tx) => (
                  <tr key={tx.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-3">
                      <Badge variant={typeVariant(tx.transaction_type)}>{typeLabel(tx.transaction_type)}</Badge>
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{tx.description}</td>
                    <td className="px-4 py-3 text-slate-500">{tx.category}</td>
                    <td className={`px-4 py-3 font-semibold ${tx.transaction_type === 'Cr' ? 'text-emerald-600' : 'text-red-500'}`}>
                      {tx.transaction_type === 'Cr' ? '+' : '-'}₹{tx.amount}
                    </td>
                    <td className="px-4 py-3 text-slate-500">₹{tx.balance_after}</td>
                    <td className="px-4 py-3">
                      <Badge variant={statusVariant[tx.status] || 'info'}>{tx.status}</Badge>
                    </td>
                    <td className="px-4 py-3 text-slate-500">{new Date(tx.created_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Withdrawal Requests */}
      <Card title="Withdrawal Requests" subtitle={`${withdrawals.length} request${withdrawals.length === 1 ? '' : 's'}`}>
        {withdrawals.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-sm text-slate-500 dark:text-slate-400">No withdrawal requests</p>
          </div>
        ) : (
          <div className="space-y-3">
            {withdrawals.slice(0, 5).map((wd) => (
              <div key={wd.id} className="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                <div>
                  <p className="font-semibold text-slate-800 dark:text-slate-100">₹{wd.amount}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{wd.reason}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{new Date(wd.created_at).toLocaleDateString()}</p>
                </div>
                <Badge variant={statusVariant[wd.status] || 'info'}>{wd.status}</Badge>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Withdraw Modal */}
      <Modal isOpen={withdrawModal} onClose={() => setWithdrawModal(false)} title="Request Withdrawal" maxWidth="max-w-md">
        <form onSubmit={handleWithdraw} className="space-y-4">
          <Input label="Amount (₹)" name="amount" type="number" min="0" step="0.01" value={withdrawForm.amount} onChange={(e) => setWithdrawForm({ ...withdrawForm, amount: e.target.value })} required placeholder="Enter amount" />
          <Input label="Reason" name="reason" value={withdrawForm.reason} onChange={(e) => setWithdrawForm({ ...withdrawForm, reason: e.target.value })} required placeholder="Reason for withdrawal" />
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setWithdrawModal(false)}>Cancel</Button>
            <Button type="submit" loading={submitting}>Submit Request</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
