import React, { useState, useEffect } from 'react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Skeleton } from '../../components/ui/Skeleton';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { noticesAPI } from '../../api/endpoints';
import { useNotifications } from '../../context/NotificationContext';
import { Plus, Trash2, Pencil, Bell, Pin, PinOff } from 'lucide-react';
import { formatDate } from '../../utils/dateUtils';
import toast from 'react-hot-toast';

export default function Notices() {
  const { refresh } = useNotifications();
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: '',
    content: '',
    category: 'General',
    is_pinned: false,
  });

  const fetchNotices = async () => {
    setLoading(true);
    try {
      const res = await noticesAPI.getAll();
      setNotices(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      toast.error('Failed to load notices');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotices();
  }, []);

  const openAdd = () => {
    setEditing(null);
    setForm({ title: '', content: '', category: 'General', is_pinned: false });
    setModalOpen(true);
  };

  const openEdit = (notice) => {
    setEditing(notice);
    setForm({
      title: notice.title,
      content: notice.content,
      category: notice.category,
      is_pinned: notice.is_pinned,
    });
    setModalOpen(true);
  };

const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await noticesAPI.update(editing.id, form);
        toast.success('Notice updated');
      } else {
        await noticesAPI.create(form);
        toast.success('Notice created');
      }
      setModalOpen(false);
      fetchNotices();
      refresh();
    } catch (err) {
      toast.error('Failed to save notice');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await noticesAPI.delete(id);
      toast.success('Notice deleted');
      fetchNotices();
      refresh();
    } catch (err) {
      toast.error('Failed to delete notice');
    }
  };

  const togglePin = async (notice) => {
    try {
      await noticesAPI.update(notice.id, { is_pinned: !notice.is_pinned });
      toast.success(notice.is_pinned ? 'Notice unpinned' : 'Notice pinned');
      fetchNotices();
      refresh();
    } catch (err) {
      toast.error('Failed to update notice');
    }
  };

  const categoryVariant = {
    Academic: 'info',
    Exam: 'warning',
    Event: 'gold',
    General: 'success',
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Notices</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Manage announcement board</p>
        </div>
        <Button onClick={openAdd}>
          <Plus className="w-4 h-4 mr-2" /> Add Notice
        </Button>
      </div>

      <Card>
        {loading ? (
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-20 w-full" />)}
          </div>
        ) : notices.length === 0 ? (
          <div className="text-center py-12">
            <Bell className="w-12 h-12 mx-auto text-slate-300 dark:text-slate-600 mb-3" />
            <p className="text-sm text-slate-500 dark:text-slate-400">No notices published</p>
          </div>
        ) : (
          <div className="space-y-3">
            {notices.map((notice) => (
              <div
                key={notice.id}
                className={`p-5 rounded-2xl border transition-shadow hover:shadow-md ${
                  notice.is_pinned
                    ? 'bg-amber-50/50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900'
                    : 'bg-white dark:bg-[#111f38] border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      {notice.is_pinned && (
                        <span className="text-[#c9a227]">
                          <Pin className="w-4 h-4" />
                        </span>
                      )}
                      <h3 className="font-semibold text-slate-800 dark:text-slate-100">{notice.title}</h3>
                      <Badge variant={categoryVariant[notice.category] || 'info'}>{notice.category}</Badge>
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">{notice.content}</p>
                    <div className="flex items-center gap-3 mt-3 text-xs text-slate-400">
                      <span>Posted: {formatDate(notice.created_at)}</span>
                      {notice.created_by_details && <span>by {notice.created_by_details.username || notice.created_by_details.first_name}</span>}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => togglePin(notice)}
                      className={`p-2 rounded-lg transition-colors ${
                        notice.is_pinned
                          ? 'text-[#c9a227] hover:bg-amber-100 dark:hover:bg-amber-950/30'
                          : 'text-slate-400 hover:text-[#c9a227] hover:bg-amber-50 dark:hover:bg-amber-950/30'
                      }`}
                      title={notice.is_pinned ? 'Unpin' : 'Pin'}
                    >
                      {notice.is_pinned ? <PinOff className="w-4 h-4" /> : <Pin className="w-4 h-4" />}
                    </button>
                    <button onClick={() => openEdit(notice)} className="p-2 rounded-lg text-slate-400 hover:text-[#0d6b4f] hover:bg-emerald-50 dark:hover:bg-emerald-950/30">
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button onClick={() => handleDelete(notice.id)} className="p-2 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Add/Edit Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Notice' : 'Add Notice'} maxWidth="max-w-xl">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Title" name="title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Category</label>
            <select name="category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full px-3.5 py-2.5 bg-white dark:bg-[#111f38] border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-[#0d6b4f]">
              {['Academic', 'Exam', 'Event', 'General'].map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Content</label>
            <textarea
              name="content"
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              required
              rows="4"
              className="w-full px-3.5 py-2.5 bg-white dark:bg-[#111f38] border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-[#0d6b4f] resize-none"
              placeholder="Write the notice content..."
            />
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.is_pinned}
              onChange={(e) => setForm({ ...form, is_pinned: e.target.checked })}
              className="w-4 h-4 rounded border-slate-300 text-[#0d6b4f] focus:ring-[#0d6b4f]"
            />
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Pin this notice</span>
          </label>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" loading={saving}>{editing ? 'Update' : 'Publish'} Notice</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

