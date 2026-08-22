import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { UserPlus, ShieldAlert, CheckCircle2, AlertTriangle, ArrowRight } from 'lucide-react';

const RegisterPage = () => {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    registerNumber: '',
    department: 'Computer Science',
    year: '3rd Year',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successNotice, setSuccessNotice] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setIsSubmitting(true);

    try {
      const res = await register(formData);
      if (res.success) {
        setSuccessNotice(true);
        setTimeout(() => {
          navigate('/dashboard');
        }, 2000);
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Registration failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FAF9FB] via-[#EDE9FE]/30 to-[#FAF9FB] flex items-center justify-center p-4">
      <div className="max-w-lg w-full glass-card p-8 border border-[#E8E4EC] shadow-xl space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#6D1A36] to-[#4A1025] mx-auto flex items-center justify-center text-white font-extrabold text-xl shadow-md">
            CC
          </div>
          <h1 className="font-heading text-xl font-extrabold text-[#6D1A36]">
            Student Registration
          </h1>
          <p className="text-xs text-[#6B6470]">
            Verified campus identity ensures safe peer assistance and item handoffs.
          </p>
        </div>

        {/* Success Notice Banner */}
        {successNotice && (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-emerald-900">Registration Submitted Successfully!</h4>
              <p className="text-emerald-700 mt-0.5">
                Your account is currently <strong>PENDING ADMIN APPROVAL</strong>. You will be redirected to your dashboard view.
              </p>
            </div>
          </div>
        )}

        {/* Error Alert */}
        {errorMsg && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Registration Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#1F1720] uppercase mb-1">
              Full Name *
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Alex Johnson"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E4EC] focus:border-[#7C3AED] text-xs bg-white"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#1F1720] uppercase mb-1">
                Campus Email *
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="alex@college.edu"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E4EC] focus:border-[#7C3AED] text-xs bg-white"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1F1720] uppercase mb-1">
                Password *
              </label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E4EC] focus:border-[#7C3AED] text-xs bg-white"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#1F1720] uppercase mb-1">
                Register Number *
              </label>
              <input
                type="text"
                name="registerNumber"
                value={formData.registerNumber}
                onChange={handleChange}
                placeholder="21CS104"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E4EC] focus:border-[#7C3AED] text-xs bg-white"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1F1720] uppercase mb-1">
                Department
              </label>
              <select
                name="department"
                value={formData.department}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E4EC] focus:border-[#7C3AED] text-xs bg-white"
              >
                <option value="Computer Science">Computer Science</option>
                <option value="Electrical Eng">Electrical Eng</option>
                <option value="Mechanical Eng">Mechanical Eng</option>
                <option value="Business Admin">Business Admin</option>
                <option value="Sciences">Sciences</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1F1720] uppercase mb-1">
                Year
              </label>
              <select
                name="year"
                value={formData.year}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E4EC] focus:border-[#7C3AED] text-xs bg-white"
              >
                <option value="1st Year">1st Year</option>
                <option value="2nd Year">2nd Year</option>
                <option value="3rd Year">3rd Year</option>
                <option value="4th Year">4th Year</option>
                <option value="Postgraduate">Postgraduate</option>
              </select>
            </div>
          </div>

          {/* Pending Approval Notice */}
          <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-amber-800 text-xs flex items-start gap-2">
            <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <span>
              All student registrations require Campus Admin approval before login-gated actions (creating/accepting requests) are enabled.
            </span>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-[#6D1A36] to-[#4A1025] hover:from-[#8D2447] hover:to-[#6D1A36] text-white text-xs font-bold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50"
          >
            {isSubmitting ? (
              <span>Submitting Registration...</span>
            ) : (
              <>
                <UserPlus className="w-4 h-4" />
                <span>Submit Student Registration</span>
              </>
            )}
          </button>
        </form>

        <div className="pt-4 border-t border-[#E8E4EC] text-center text-xs text-[#6B6470]">
          Already registered?{' '}
          <Link to="/login" className="font-bold text-[#7C3AED] hover:underline">
            Sign In Here
          </Link>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
