import React, { useState, useEffect } from 'react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Skeleton } from '../../components/ui/Skeleton';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { facultyAPI } from '../../api/endpoints';
import { Plus, Pencil, Trash2, GraduationCap, Mail, Phone, Award, Eye, EyeOff, Copy, KeyRound, UserCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Faculty() {
  const [faculty, setFaculty] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [saving, setSaving] = useState(false);
  const [showCreds, setShowCreds] = useState({}); // per-member credential visibility
  const [form, setForm] = useState({
    username: '',
    email: '',
    first_name: '',
    last_name: '',
    password: '',
    phone: '',
    department: 'Higher Secondary 1',
    designation: 'Assistant Professor',
    qualification: '',
    joining_date: '',
  });

  const copyText = (text, label) => {
    if (!text) return;
    navigator.clipboard?.writeText(text).then(() => toast.success(`${label} copied`)).catch(() => {});
  };

  const fetchFaculty = async () => {
    setLoading(true);
    try {
      const res = await facultyAPI.getAll();
      setFaculty(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      toast.error('Failed to load faculty');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFaculty();
  }, []);

  const openAdd = () => {
    setEditing(null);
    setForm({
      username: '', email: '', first_name: '', last_name: '', password: '', phone: '',
      department: 'Higher Secondary 1', designation: 'Assistant Professor', qualification: '', joining_date: '',
    });
    setModalOpen(true);
  };

  const openEdit = (member) => {
    setEditing(member);
    setForm({
      username: member.user_details?.username || '',
      email: member.user_details?.email || '',
      first_name: member.user_details?.first_name || '',
      last_name: member.user_details?.last_name || '',
      password: '',
      phone: member.user_details?.phone || '',
      department: member.department || 'Higher Secondary 1',
      designation: member.designation || 'Assistant Professor',
      qualification: member.qualification || '',
      joining_date: member.joining_date || '',
    });
    setModalOpen(true);
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        username: form.username,
        email: form.email,
        first_name: form.first_name,
        last_name: form.last_name,
        phone: form.phone,
        department: form.department,
        designation: form.designation,
        qualification: form.qualification,
        joining_date: form.joining_date || null,
      };
      if (editing) {
        await facultyAPI.update(editing.id, payload);
        toast.success('Faculty updated successfully');
      } else {
        await facultyAPI.create({ ...payload, password: form.password || 'faculty123' });
        toast.success('Faculty added successfully');
      }
      setModalOpen(false);
      fetchFaculty();
    } catch (err) {
      toast.error('Failed to save faculty');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    try {
      await facultyAPI.delete(deleting.id);
      toast.success('Faculty deleted');
      setDeleting(null);
      fetchFaculty();
    } catch (err) {
      toast.error('Failed to delete faculty');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Faculty</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Manage faculty members</p>
        </div>
        <Button onClick={openAdd}>
          <Plus className="w-4 h-4 mr-2" /> Add Faculty
        </Button>
      </div>

      <Card>
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-48" />)}
          </div>
        ) : faculty.length === 0 ? (
          <div className="text-center py-12">
            <GraduationCap className="w-12 h-12 mx-auto text-slate-300 dark:text-slate-600 mb-3" />
            <p className="text-sm text-slate-500 dark:text-slate-400">No faculty members found</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {faculty.map((member) => (
              <div key={member.id} className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111f38] hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-[#0d6b4f]/15 flex items-center justify-center text-[#0d6b4f] dark:text-[#1a8a70] font-bold text-lg">
                      {member.full_name?.[0] || 'F'}
                    </div>
                    <div>
                      <p className="font-semibold text-slate-800 dark:text-slate-100">{member.full_name}</p>
                      <p className="text-xs text-slate-500">{member.designation}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button onClick={() => openEdit(member)} className="p-2 rounded-lg text-slate-400 hover:text-[#0d6b4f] hover:bg-emerald-50 dark:hover:bg-emerald-950/30">
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button onClick={() => setDeleting(member)} className="p-2 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="mt-4 space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                    <Award className="w-4 h-4 text-[#c9a227]" />
                    <span>{member.department}</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                    <Mail className="w-4 h-4" />
                    <span className="truncate">{member.email}</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                    <Phone className="w-4 h-4" />
                    <span>{member.phone || 'N/A'}</span>
                  </div>
                </div>

                {/* Login Credentials (admin only) */}
                {member.login_username && (
                  <div className="mt-4 p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-[#c9a227]/30 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#c9a227]">
                        <KeyRound className="w-3.5 h-3.5" /> Portal Login
                      </span>
                      <button
                        onClick={() => setShowCreds((prev) => ({ ...prev, [member.id]: !prev[member.id] }))}
                        className="p-1 rounded-md text-[#c9a227] hover:bg-[#c9a227]/10 transition-colors"
                        title={showCreds[member.id] ? 'Hide credentials' : 'Show credentials'}
                      >
                        {showCreds[member.id] ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                    {showCreds[member.id] && (
                      <div className="space-y-1.5 text-xs">
                        <div className="flex items-center justify-between gap-2 bg-white/60 dark:bg-[#0a1628]/60 rounded-lg px-2.5 py-1.5">
                          <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300 truncate">
                            <UserCircle2 className="w-3.5 h-3.5 shrink-0 text-[#0d6b4f]" /> {member.login_username}
                          </span>
                          <button onClick={() => copyText(member.login_username, 'Username')} className="text-slate-400 hover:text-[#0d6b4f] transition-colors shrink-0">
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div className="flex items-center justify-between gap-2 bg-white/60 dark:bg-[#0a1628]/60 rounded-lg px-2.5 py-1.5">
                          <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300 font-mono truncate">
                            <KeyRound className="w-3.5 h-3.5 shrink-0 text-[#c9a227]" /> {member.login_password || '••••••'}
                          </span>
                          <button onClick={() => copyText(member.login_password, 'Password')} className="text-slate-400 hover:text-[#0d6b4f] transition-colors shrink-0">
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
                  <Badge variant="success">{member.qualification || 'Qualification N/A'}</Badge>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Add/Edit Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Faculty' : 'Add Faculty'} maxWidth="max-w-2xl">
        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input label="First Name" name="first_name" value={form.first_name} onChange={handleChange} required />
          <Input label="Last Name" name="last_name" value={form.last_name} onChange={handleChange} required />
          <Input label="Username" name="username" value={form.username} onChange={handleChange} required />
          <Input label="Email" name="email" type="email" value={form.email} onChange={handleChange} required />
          {!editing && (
            <Input label="Password" name="password" type="password" value={form.password} onChange={handleChange} placeholder="Default: faculty123" />
          )}
          <Input label="Phone" name="phone" value={form.phone} onChange={handleChange} />
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Department</label>
            <select name="department" value={form.department} onChange={handleChange} className="w-full px-3.5 py-2.5 bg-white dark:bg-[#111f38] border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-[#0d6b4f]">
{['Higher Secondary 1', 'Higher Secondary 2', 'Degree 1', 'Degree 2', 'Degree 3'].map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Designation</label>
            <select name="designation" value={form.designation} onChange={handleChange} className="w-full px-3.5 py-2.5 bg-white dark:bg-[#111f38] border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-[#0d6b4f]">
              {['Professor', 'Associate Professor', 'Assistant Professor', 'Lecturer', 'Head of Department'].map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>
          <Input label="Qualification" name="qualification" value={form.qualification} onChange={handleChange} />
          <Input label="Joining Date" name="joining_date" type="date" value={form.joining_date} onChange={handleChange} />
          <div className="sm:col-span-2 flex justify-end gap-3 mt-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" loading={saving}>{editing ? 'Update' : 'Add'} Faculty</Button>
          </div>
        </form>
      </Modal>

      {/* Delete Modal */}
      <Modal isOpen={!!deleting} onClose={() => setDeleting(null)} title="Delete Faculty" maxWidth="max-w-md">
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Are you sure you want to delete <strong>{deleting?.full_name}</strong>?
        </p>
        <div className="flex justify-end gap-3 mt-6">
          <Button variant="secondary" onClick={() => setDeleting(null)}>Cancel</Button>
          <Button variant="danger" onClick={handleDelete}>Delete</Button>
        </div>
      </Modal>
    </div>
  );
}

