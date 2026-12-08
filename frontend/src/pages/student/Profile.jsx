import React, { useState } from 'react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { useAuth } from '../../hooks/useAuth';
import { authAPI } from '../../api/endpoints';
import { QRCodeCanvas } from 'qrcode.react';
import { Save, Download, User, Mail, Phone, MapPin, Calendar, Users, BookOpen, Eye, EyeOff } from 'lucide-react';
import { generateIDCardPDF } from '../../utils/pdfExport';
import { getHijriDate } from '../../utils/dateUtils';
import toast from 'react-hot-toast';

export default function Profile() {
  const { user, refreshUser } = useAuth();
  const [saving, setSaving] = useState(false);
  const [showBatch, setShowBatch] = useState(true);
  const [form, setForm] = useState({
    first_name: user?.first_name || '',
    last_name: user?.last_name || '',
    email: user?.email || '',
    phone: user?.phone || '',
  });

  const sp = user?.student_profile;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await authAPI.updateProfile({
        first_name: form.first_name,
        last_name: form.last_name,
        email: form.email,
        phone: form.phone,
      });
      await refreshUser();
      toast.success('Profile updated successfully');
    } catch (err) {
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

const idCardData = JSON.stringify({
    name: `${user?.first_name} ${user?.last_name}`,
    roll_no: sp?.roll_no,
    department: sp?.course || sp?.department,
    semester: sp?.semester,
    batch: sp?.batch,
    college: 'AKMM Islamic College',
  });

const hijri = getHijriDate();

// Capture the QR code canvas and pass it to the ID card PDF generator
  const handleDownloadIDCard = () => {
    try {
      // QRCodeCanvas renders a <canvas> by default; fall back to any img/svg if needed
      let qrDataUrl = null;
      const qrCanvas = document.querySelector('#student-id-card canvas');
      if (qrCanvas) {
        try {
          qrDataUrl = qrCanvas.toDataURL('image/png');
        } catch (e) {
          qrDataUrl = null;
        }
      }
const studentData = {
        full_name: `${user?.first_name} ${user?.last_name}`,
        roll_no: sp?.roll_no,
        department: sp?.course || sp?.department,
        semester: sp?.semester,
        batch: sp?.batch,
      };
      generateIDCardPDF(studentData, qrDataUrl);
      toast.success('ID Card downloaded successfully');
    } catch (err) {
      console.error('Failed to download ID card', err);
      toast.error('Failed to download ID card. Please try again.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">My Profile</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Manage your personal information</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Personal Info Form */}
        <Card title="Personal Information" subtitle="Update your contact details">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[#0d6b4f] to-[#1a8a70] flex items-center justify-center text-white text-2xl font-bold shadow-lg">
                {user?.first_name?.[0] || user?.username?.[0] || 'U'}
              </div>
              <div>
                <p className="font-bold text-lg text-slate-800 dark:text-slate-100">{user?.first_name} {user?.last_name}</p>
                <p className="text-sm text-slate-500">@{user?.username}</p>
                <Badge variant="success" className="mt-1 capitalize">{user?.role}</Badge>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Input label="First Name" name="first_name" value={form.first_name} onChange={(e) => setForm({ ...form, first_name: e.target.value })} />
              <Input label="Last Name" name="last_name" value={form.last_name} onChange={(e) => setForm({ ...form, last_name: e.target.value })} />
            </div>
            <Input label="Email" name="email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <Input label="Phone" name="phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            <Button type="submit" loading={saving}>
              <Save className="w-4 h-4 mr-2" /> Save Changes
            </Button>
          </form>
        </Card>

        {/* Student ID Card */}
        <div className="space-y-4">
          <Card title="Student ID Card" subtitle="Official college identification">
            <div
              id="student-id-card"
              className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0d6b4f] to-[#0a1628] text-white p-6 border border-[#c9a227]/30"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-[#c9a227]/10 rounded-full blur-2xl -mr-8 -mt-8 pointer-events-none" />
              <div className="relative z-10">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-bold text-lg">AKMM Islamic College</p>
                    <p className="text-xs text-emerald-200">Student Identity Card</p>
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-[#c9a227]/20 border border-[#c9a227]/40 flex items-center justify-center text-[#c9a227] font-bold">
                    AK
                  </div>
                </div>

                <div className="flex items-center gap-4 mt-6">
                  <div className="w-16 h-16 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center text-2xl font-bold">
                    {user?.first_name?.[0] || 'U'}
                  </div>
                  <div>
                    <p className="font-semibold">{user?.first_name} {user?.last_name}</p>
                    <p className="text-xs text-emerald-200 mt-0.5">{sp?.roll_no}</p>
<p className="text-xs text-emerald-200/80 mt-0.5">{sp?.course || sp?.department}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 mt-6 text-xs">
                  <div className="space-y-1">
                    <p className="text-emerald-300/70 uppercase tracking-wider">Semester</p>
                    <p className="font-semibold">{sp?.semester}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-emerald-300/70 uppercase tracking-wider">
                      Batch
                      <button
                        onClick={() => setShowBatch(!showBatch)}
                        className="ml-1.5 inline-flex text-emerald-300/60 hover:text-emerald-300 transition-colors"
                        title={showBatch ? 'Hide batch' : 'Show batch'}
                      >
                        {showBatch ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                      </button>
                    </p>
                    {showBatch && <p className="font-semibold">{sp?.batch}</p>}
                    {!showBatch && <p className="font-semibold text-emerald-300/40 italic">Hidden</p>}
                  </div>
                  <div className="space-y-1">
                    <p className="text-emerald-300/70 uppercase tracking-wider">Academic Year</p>
                    <p className="font-semibold">2026-2027</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-emerald-300/70 uppercase tracking-wider">Hijri Date</p>
                    <p className="font-semibold">{hijri.formatted}</p>
                  </div>
                </div>

                <div className="flex items-end justify-between mt-6">
                  <div>
                    <p className="text-[10px] text-emerald-300/60 uppercase tracking-wider">Signature</p>
                    <div className="w-32 border-t border-emerald-300/30 mt-2" />
                  </div>
                  <div className="bg-white p-2 rounded-xl">
                    <QRCodeCanvas value={idCardData} size={80} />
                  </div>
                </div>
              </div>
            </div>

<div className="flex gap-3 mt-4">
              <Button
                variant="outline"
                className="flex-1"
                onClick={handleDownloadIDCard}
              >
                <Download className="w-4 h-4 mr-2" /> Download ID Card
              </Button>
            </div>
          </Card>

          {/* Academic Details */}
          <Card title="Academic Details">
            <div className="space-y-3">
              <div className="flex items-center gap-3 text-sm">
                <Users className="w-4 h-4 text-[#0d6b4f]" />
                <span className="text-slate-500 dark:text-slate-400 w-28">Guardian:</span>
                <span className="font-medium text-slate-700 dark:text-slate-200">{sp?.guardian_name || 'N/A'}</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Phone className="w-4 h-4 text-[#0d6b4f]" />
                <span className="text-slate-500 dark:text-slate-400 w-28">Guardian Phone:</span>
                <span className="font-medium text-slate-700 dark:text-slate-200">{sp?.guardian_phone || 'N/A'}</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <MapPin className="w-4 h-4 text-[#0d6b4f]" />
                <span className="text-slate-500 dark:text-slate-400 w-28">Address:</span>
                <span className="font-medium text-slate-700 dark:text-slate-200">{sp?.address || 'N/A'}</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Calendar className="w-4 h-4 text-[#0d6b4f]" />
                <span className="text-slate-500 dark:text-slate-400 w-28">Date of Birth:</span>
                <span className="font-medium text-slate-700 dark:text-slate-200">{sp?.dob || 'N/A'}</span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

