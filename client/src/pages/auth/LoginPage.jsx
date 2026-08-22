import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { LogIn, Shield, Sparkles, Lock, Mail, AlertTriangle, ArrowRight } from 'lucide-react';

const LoginPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setIsSubmitting(true);

    try {
      const res = await login(email, password);
      if (res.success) {
        if (res.user.role === 'ADMIN') {
          navigate('/admin/dashboard');
        } else {
          navigate('/dashboard');
        }
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Invalid email or password');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Quick fill helper for demo admin
  const fillDemoAdmin = () => {
    setEmail('admin@campusconnect.edu');
    setPassword('AdminPass123!');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FAF9FB] via-[#EDE9FE]/30 to-[#FAF9FB] flex items-center justify-center p-4">
      <div className="max-w-md w-full glass-card p-8 border border-[#E8E4EC] shadow-xl space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#6D1A36] to-[#4A1025] mx-auto flex items-center justify-center text-white font-extrabold text-2xl shadow-lg">
            CC
          </div>
          <h1 className="font-heading text-2xl font-extrabold text-[#6D1A36]">
            Welcome to CampusConnect
          </h1>
          <p className="text-xs text-[#6B6470]">
            Privacy-aware campus assistance & item-handoff platform for verified students.
          </p>
        </div>

        {/* Error Alert */}
        {errorMsg && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#1F1720] uppercase mb-1">
              Campus Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#6B6470] absolute left-3.5 top-3" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@university.edu"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E8E4EC] focus:border-[#7C3AED] text-xs bg-white"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#1F1720] uppercase mb-1">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#6B6470] absolute left-3.5 top-3" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E8E4EC] focus:border-[#7C3AED] text-xs bg-white"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-[#6D1A36] to-[#4A1025] hover:from-[#8D2447] hover:to-[#6D1A36] text-white text-xs font-bold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50"
          >
            {isSubmitting ? (
              <span>Signing in...</span>
            ) : (
              <>
                <LogIn className="w-4 h-4" />
                <span>Sign In to CampusConnect</span>
              </>
            )}
          </button>
        </form>

        {/* Footer & Demo Admin shortcut */}
        <div className="pt-4 border-t border-[#E8E4EC] space-y-3 text-center">
          <p className="text-xs text-[#6B6470]">
            New verified student?{' '}
            <Link to="/register" className="font-bold text-[#7C3AED] hover:underline">
              Register Student Account
            </Link>
          </p>

          {/* Quick Demo Credentials Box */}

        </div>
      </div>
    </div>
  );
};

export default LoginPage;
