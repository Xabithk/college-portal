import React, { useState, useEffect } from 'react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Skeleton } from '../../components/ui/Skeleton';
import { settingsAPI } from '../../api/endpoints';
import { Save, Building2, Mail, Phone, MapPin, Calendar, Tag } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Settings() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    college_name: '',
    tagline: '',
    email: '',
    phone: '',
    address: '',
    academic_year: '',
  });

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await settingsAPI.get();
        setForm({
          college_name: res.data.college_name || '',
          tagline: res.data.tagline || '',
          email: res.data.email || '',
          phone: res.data.phone || '',
          address: res.data.address || '',
          academic_year: res.data.academic_year || '',
        });
      } catch (err) {
        toast.error('Failed to load settings');
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await settingsAPI.update(form);
      toast.success('Settings saved successfully');
    } catch (err) {
      toast.error('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">College Settings</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Manage college-wide information</p>
      </div>

      <form onSubmit={handleSubmit} className="max-w-2xl space-y-6">
        <Card title="College Information" subtitle="These details appear across the portal">
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <Building2 className="w-5 h-5 text-[#0d6b4f] mt-2.5 shrink-0" />
              <Input label="College Name" name="college_name" value={form.college_name} onChange={handleChange} required />
            </div>
            <div className="flex items-start gap-3">
              <Tag className="w-5 h-5 text-[#0d6b4f] mt-2.5 shrink-0" />
              <Input label="Tagline" name="tagline" value={form.tagline} onChange={handleChange} />
            </div>
          </div>
        </Card>

        <Card title="Contact Information" subtitle="How students can reach the college">
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-[#0d6b4f] mt-2.5 shrink-0" />
              <Input label="Email" name="email" type="email" value={form.email} onChange={handleChange} required />
            </div>
            <div className="flex items-start gap-3">
              <Phone className="w-5 h-5 text-[#0d6b4f] mt-2.5 shrink-0" />
              <Input label="Phone" name="phone" value={form.phone} onChange={handleChange} required />
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-[#0d6b4f] mt-2.5 shrink-0" />
              <div className="flex-1">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Address</label>
                <textarea
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  rows="2"
                  className="w-full px-3.5 py-2.5 bg-white dark:bg-[#111f38] border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-[#0d6b4f] resize-none"
                />
              </div>
            </div>
          </div>
        </Card>

        <Card title="Academic Settings">
          <div className="flex items-start gap-3">
            <Calendar className="w-5 h-5 text-[#0d6b4f] mt-2.5 shrink-0" />
            <Input label="Academic Year" name="academic_year" value={form.academic_year} onChange={handleChange} placeholder="2026-2027" />
          </div>
        </Card>

        <div className="flex justify-end">
          <Button type="submit" loading={saving}>
            <Save className="w-4 h-4 mr-2" /> Save Settings
          </Button>
        </div>
      </form>
    </div>
  );
}

