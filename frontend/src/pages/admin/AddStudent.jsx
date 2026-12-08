import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { studentsAPI } from '../../api/endpoints';
import { ArrowLeft, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import { COURSES } from '../../utils/constants';

export default function AddStudent() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = !!id;

  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    username: '',
    email: '',
    first_name: '',
    last_name: '',
    password: '',
    phone: '',
roll_no: '',
    course: 'Higher Secondary 1',
    batch: '2026-2027',
    semester: 1,
    dob: '',
    address: '',
    guardian_name: '',
    guardian_phone: '',
  });

  useEffect(() => {
    if (isEdit) {
      const loadStudent = async () => {
        try {
          const res = await studentsAPI.getById(id);
          const s = res.data;
          setForm({
            username: s.user_details?.username || '',
            email: s.user_details?.email || '',
            first_name: s.user_details?.first_name || '',
            last_name: s.user_details?.last_name || '',
            password: '',
            phone: s.user_details?.phone || '',
roll_no: s.roll_no || '',
            course: s.course || s.department || 'Higher Secondary 1',
            batch: s.batch || '2026-2027',
            semester: s.semester || 1,
            dob: s.dob || '',
            address: s.address || '',
            guardian_name: s.guardian_name || '',
            guardian_phone: s.guardian_phone || '',
          });
        } catch (err) {
          toast.error('Failed to load student');
        } finally {
          setLoading(false);
        }
      };
      loadStudent();
    }
  }, [id, isEdit]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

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
roll_no: form.roll_no,
        course: form.course,
        batch: form.batch,
        semester: parseInt(form.semester),
        dob: form.dob || null,
        address: form.address,
        guardian_name: form.guardian_name,
        guardian_phone: form.guardian_phone,
      };

      if (isEdit) {
        await studentsAPI.update(id, payload);
        toast.success('Student updated successfully');
      } else {
        await studentsAPI.create({ ...payload, password: form.password || 'student123' });
        toast.success('Student added successfully');
      }
      navigate('/admin/students');
    } catch (err) {
      const msg = err.response?.data?.detail || err.response?.data?.username?.[0] || err.response?.data?.email?.[0] || 'Failed to save student';
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-10 w-64 bg-slate-200 dark:bg-slate-800 rounded-xl animate-pulse" />
        <div className="h-96 bg-slate-200 dark:bg-slate-800 rounded-2xl animate-pulse" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate('/admin/students')}
          className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">{isEdit ? 'Edit Student' : 'Add New Student'}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{isEdit ? 'Update student information' : 'Create a new student account'}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Account Information" subtitle="Login credentials and basic info" className="lg:col-span-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <Input label="Username" name="username" value={form.username} onChange={handleChange} required />
            <Input label="Email" name="email" type="email" value={form.email} onChange={handleChange} required />
            <Input
              label={isEdit ? 'Password (leave blank to keep)' : 'Password'}
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              placeholder={isEdit ? '••••••••' : 'Min 6 characters'}
            />
            <Input label="First Name" name="first_name" value={form.first_name} onChange={handleChange} required />
            <Input label="Last Name" name="last_name" value={form.last_name} onChange={handleChange} required />
            <Input label="Phone" name="phone" value={form.phone} onChange={handleChange} placeholder="+1 555-1234" />
          </div>
        </Card>

        <Card title="Academic Details" subtitle="Program information">
          <div className="space-y-4">
            <Input label="Roll Number" name="roll_no" value={form.roll_no} onChange={handleChange} placeholder="AKMM2024001" />
            <div className="space-y-1.5">
<label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Course</label>
              <select
                name="course"
                value={form.course}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 bg-white dark:bg-[#111f38] border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-[#0d6b4f]"
              >
                {COURSES.map((course) => (
                  <option key={course} value={course}>{course}</option>
                ))}
              </select>
            </div>
            <Input label="Batch" name="batch" value={form.batch} onChange={handleChange} placeholder="2026-2027" />
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Semester</label>
              <select
                name="semester"
                value={form.semester}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 bg-white dark:bg-[#111f38] border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-[#0d6b4f]"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
                  <option key={sem} value={sem}>Semester {sem}</option>
                ))}
              </select>
            </div>
            <Input label="Date of Birth" name="dob" type="date" value={form.dob} onChange={handleChange} />
          </div>
        </Card>

        <Card title="Personal & Guardian" subtitle="Additional information">
          <div className="space-y-4">
            <Input label="Address" name="address" value={form.address} onChange={handleChange} placeholder="Home address" />
            <Input label="Guardian Name" name="guardian_name" value={form.guardian_name} onChange={handleChange} />
            <Input label="Guardian Phone" name="guardian_phone" value={form.guardian_phone} onChange={handleChange} />
          </div>
        </Card>

        <div className="lg:col-span-2 flex justify-end gap-3">
          <Button variant="secondary" onClick={() => navigate('/admin/students')}>Cancel</Button>
          <Button type="submit" loading={saving}>
            <Save className="w-4 h-4 mr-2" /> {isEdit ? 'Update Student' : 'Add Student'}
          </Button>
        </div>
      </form>
    </div>
  );
}

