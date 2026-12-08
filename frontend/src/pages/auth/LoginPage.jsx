import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../hooks/useTheme';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Moon, Sun, Eye, EyeOff, UserCheck, GraduationCap, BookOpen } from 'lucide-react';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const navigate = useNavigate();
  const { login, register } = useAuth();
  const { darkMode, toggleDarkMode } = useTheme();
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    email: '',
    first_name: '',
    last_name: '',
    role: 'student',
    phone: '',
    secret_code: '',
    department: 'Islamic Studies',
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isLogin) {
        const userData = await login(formData.username, formData.password);
        toast.success(`Welcome back, ${userData.first_name || formData.username}!`);
        navigate(userData.is_staff ? '/admin' : '/');
      } else {
        await register(formData);
        toast.success('Registration successful! Please login.');
        setIsLogin(true);
        setFormData({ ...formData, password: '', secret_code: '' });
      }
    } catch (err) {
      const msg = err.response?.data?.detail || err.response?.data?.password?.[0] || err.response?.data?.secret_code || err.response?.data?.username?.[0] || 'Something went wrong';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-university-pattern flex items-center justify-center p-4 relative overflow-hidden">
      {/* Animated geometric overlay */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-0 w-64 h-64 bg-[#16453e]/20 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-[#d8ab42]/15 rounded-full blur-3xl translate-x-1/3 translate-y-1/3" />
        <div className="absolute top-1/2 left-1/2 w-48 h-48 bg-[#09213b]/20 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md relative z-10"
      >
        {/* Theme Toggle */}
        <div className="absolute -top-12 right-0">
          <button
            onClick={toggleDarkMode}
            className="p-2 rounded-xl bg-white/10 dark:bg-black/20 backdrop-blur-sm text-white/70 hover:text-white transition-colors border border-white/10"
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>

        {/* Glass Card */}
        <div className="glass-panel rounded-3xl p-8 sm:p-10">
          {/* Logo & Title */}
          <div className="text-center mb-8">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
              className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-[#09213b] to-[#16453e] flex items-center justify-center shadow-lg shadow-[#09213b]/30"
            >
              <GraduationCap className="w-8 h-8 text-white" />
            </motion.div>
            <h1 className="text-2xl font-bold text-white mb-1">AKMM</h1>
            <p className="text-sm text-amber-200/90 font-medium">Academic Management Portal</p>
            <p className="text-xs text-slate-400 mt-2">Student & Staff Login</p>
          </div>

          {/* Tabs */}
          <div className="flex bg-white/5 rounded-xl p-1 mb-6 border border-white/10">
            <button
              onClick={() => setIsLogin(true)}
              className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-medium transition-all duration-200 ${
                isLogin
                  ? 'bg-[#0d6b4f] text-white shadow-lg shadow-[#0d6b4f]/30'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <UserCheck className="w-4 h-4 inline mr-1.5" />
              Sign In
            </button>
            <button
              onClick={() => setIsLogin(false)}
              className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-medium transition-all duration-200 ${
                !isLogin
                  ? 'bg-[#0d6b4f] text-white shadow-lg shadow-[#0d6b4f]/30'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <GraduationCap className="w-4 h-4 inline mr-1.5" />
              Register
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <AnimatePresence mode="wait">
              {isLogin ? (
                <motion.div
                  key="login"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="space-y-4"
                >
                  <Input
                    label="Username"
                    name="username"
                    value={formData.username}
                    onChange={handleChange}
                    placeholder="Enter your username"
                    required
                    className="bg-white/10 border-white/20 text-white placeholder-slate-400 focus:ring-[#0d6b4f]"
                  />
                  <div className="relative">
                    <Input
                      label="Password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Enter your password"
                      required
                      className="bg-white/10 border-white/20 text-white placeholder-slate-400 focus:ring-[#0d6b4f]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-[38px] text-slate-400 hover:text-slate-200"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  <Button type="submit" variant="primary" className="w-full" loading={loading}>
                    Sign In
                  </Button>
                </motion.div>
              ) : (
                <motion.div
                  key="register"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-4"
                >
                  <div className="grid grid-cols-2 gap-3">
                    <Input
                      label="First Name"
                      name="first_name"
                      value={formData.first_name}
                      onChange={handleChange}
                      placeholder="First name"
                      className="bg-white/10 border-white/20 text-white placeholder-slate-400 focus:ring-[#0d6b4f]"
                    />
                    <Input
                      label="Last Name"
                      name="last_name"
                      value={formData.last_name}
                      onChange={handleChange}
                      placeholder="Last name"
                      className="bg-white/10 border-white/20 text-white placeholder-slate-400 focus:ring-[#0d6b4f]"
                    />
                  </div>
                  <Input
                    label="Username"
                    name="username"
                    value={formData.username}
                    onChange={handleChange}
                    placeholder="Choose a username"
                    required
                    className="bg-white/10 border-white/20 text-white placeholder-slate-400 focus:ring-[#0d6b4f]"
                  />
                  <Input
                    label="Email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="your@email.com"
                    required
                    className="bg-white/10 border-white/20 text-white placeholder-slate-400 focus:ring-[#0d6b4f]"
                  />
                  <div className="relative">
                    <Input
                      label="Password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Minimum 6 characters"
                      required
                      className="bg-white/10 border-white/20 text-white placeholder-slate-400 focus:ring-[#0d6b4f]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-[38px] text-slate-400 hover:text-slate-200"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  <Input
                    label="Phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="+1 555-1234"
                    className="bg-white/10 border-white/20 text-white placeholder-slate-400 focus:ring-[#0d6b4f]"
                  />
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">Role</label>
                    <select
                      name="role"
                      value={formData.role}
                      onChange={handleChange}
                      className="w-full px-3.5 py-2.5 bg-white/10 border border-white/20 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0d6b4f] focus:border-transparent transition-all duration-200"
                    >
                      <option value="student" className="bg-slate-800">Student</option>
                      <option value="admin" className="bg-slate-800">Admin</option>
                    </select>
                  </div>
                  {formData.role === 'admin' && (
                    <Input
                      label="Admin Secret Code"
                      name="secret_code"
                      type="password"
                      value={formData.secret_code}
                      onChange={handleChange}
                      placeholder="Enter the admin secret code"
                      className="bg-white/10 border-[#c9a227]/50 text-white placeholder-slate-400 focus:ring-[#c9a227]"
                    />
                  )}
                  {formData.role === 'student' && (
                    <>
                      <Input
                        label="Department"
                        name="department"
                        value={formData.department}
                        onChange={handleChange}
                        placeholder="e.g. Islamic Studies"
                        className="bg-white/10 border-white/20 text-white placeholder-slate-400 focus:ring-[#0d6b4f]"
                      />
                      <Input
                        label="Roll No. (optional)"
                        name="roll_no"
                        value={formData.roll_no || ''}
                        onChange={handleChange}
                        placeholder="Auto-generated if empty"
                        className="bg-white/10 border-white/20 text-white placeholder-slate-400 focus:ring-[#0d6b4f]"
                      />
                    </>
                  )}
                  <Button type="submit" variant="gold" className="w-full" loading={loading}>
                    Create Account
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>
          </form>

          {/* Footer */}
          <p className="text-center mt-6 text-xs text-slate-500">
            AKMM — Academic Excellence & Digital Learning
          </p>
        </div>
      </motion.div>
    </div>
  );
}
