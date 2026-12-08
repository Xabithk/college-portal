import React, { useState, useEffect } from 'react';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Skeleton } from '../../components/ui/Skeleton';
import { Button } from '../../components/ui/Button';
import { feesAPI } from '../../api/endpoints';
import { DollarSign, Download, Receipt } from 'lucide-react';
import { generateSimpleReceiptPDF } from '../../utils/pdfExport';
import { useAuth } from '../../hooks/useAuth';

export default function Fees() {
  const { user } = useAuth();
  const [fees, setFees] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFees = async () => {
      try {
        const res = await feesAPI.getAll();
        setFees(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        console.error('Failed to load fees', err);
      } finally {
        setLoading(false);
      }
    };
    fetchFees();
  }, []);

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

  const totalAmount = fees.reduce((sum, f) => sum + parseFloat(f.amount), 0);
  const totalPaid = fees.reduce((sum, f) => sum + parseFloat(f.paid_amount), 0);
  const totalDue = totalAmount - totalPaid;
  const pendingCount = fees.filter((f) => f.status !== 'Paid').length;

  const statusVariant = { Paid: 'success', Pending: 'warning', Partial: 'info' };

  const studentInfo = {
    full_name: `${user?.first_name} ${user?.last_name}`,
    roll_no: user?.student_profile?.roll_no,
    department: user?.student_profile?.department,
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">My Fees</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">View your fee status and download receipts</p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="!p-5">
          <p className="text-xs font-semibold text-slate-500 uppercase">Total Fees</p>
          <p className="text-2xl font-bold text-slate-800 dark:text-slate-100 mt-1">₹{totalAmount.toFixed(2)}</p>
        </Card>
        <Card className="!p-5">
          <p className="text-xs font-semibold text-emerald-600 uppercase">Amount Paid</p>
          <p className="text-2xl font-bold text-emerald-600 mt-1">₹{totalPaid.toFixed(2)}</p>
        </Card>
        <Card className="!p-5">
          <p className="text-xs font-semibold text-red-500 uppercase">Balance Due</p>
          <p className="text-2xl font-bold text-red-500 mt-1">₹{totalDue.toFixed(2)}</p>
        </Card>
      </div>

      {/* Fee Records */}
      <Card title="Fee Records" subtitle={`${pendingCount} pending payment${pendingCount === 1 ? '' : 's'}`}>
        {fees.length === 0 ? (
          <div className="text-center py-12">
            <DollarSign className="w-12 h-12 mx-auto text-slate-300 dark:text-slate-600 mb-3" />
            <p className="text-sm text-slate-500 dark:text-slate-400">No fee records found</p>
          </div>
        ) : (
          <div className="space-y-4">
            {fees.map((fee) => (
              <div key={fee.id} className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111f38] hover:shadow-md transition-shadow">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="p-3 rounded-xl bg-[#0d6b4f]/10 text-[#0d6b4f] dark:text-[#1a8a70]">
                      <Receipt className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-semibold text-slate-800 dark:text-slate-100">{fee.title}</p>
                      <p className="text-xs text-slate-500 mt-0.5">Due: {fee.due_date} · Receipt: {fee.receipt_no}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-lg font-bold text-slate-800 dark:text-slate-100">₹{fee.amount}</p>
                      <p className="text-xs text-slate-500">Paid: ₹{fee.paid_amount}</p>
                    </div>
                    <Badge variant={statusVariant[fee.status] || 'info'}>{fee.status}</Badge>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => generateSimpleReceiptPDF(fee, studentInfo)}
                      disabled={parseFloat(fee.paid_amount) <= 0}
                    >
                      <Download className="w-3.5 h-3.5 mr-1" /> Receipt
                    </Button>
                  </div>
                </div>
                {/* Payment Progress */}
                <div className="mt-4">
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="text-slate-500">Payment progress</span>
                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                      {parseFloat(fee.amount) > 0 ? Math.round((parseFloat(fee.paid_amount) / parseFloat(fee.amount)) * 100) : 0}%
                    </span>
                  </div>
                  <div className="h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${fee.status === 'Paid' ? 'bg-emerald-500' : fee.status === 'Partial' ? 'bg-[#c9a227]' : 'bg-red-500'}`}
                      style={{
                        width: `${parseFloat(fee.amount) > 0 ? Math.min(100, (parseFloat(fee.paid_amount) / parseFloat(fee.amount)) * 100) : 0}%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

