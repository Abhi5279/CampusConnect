import React from 'react';
import { useAuth } from '../../context/AuthContext';
import StatusBadge from '../../components/common/StatusBadge';
import { User, Award, CheckCircle2, ShieldCheck, AlertOctagon, Mail, BookOpen, Hash } from 'lucide-react';

const ProfilePage = () => {
  const { user } = useAuth();

  if (!user) return null;

  const totalEvaluated = (user.completedRequests || 0) + (user.disputeCount || 0);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-[#6D1A36]">
          Student Identity & Reputation Profile
        </h1>
        <p className="text-xs text-[#6B6470]">
          Verified campus identity parameters and computed reliability score.
        </p>
      </div>

      {/* Profile Header Card */}
      <div className="glass-card p-6 border border-[#E8E4EC] bg-gradient-to-r from-white via-[#FAF9FB] to-[#EDE9FE]/30 flex flex-col sm:flex-row items-center gap-6">
        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#6D1A36] to-[#4A1025] text-white flex items-center justify-center font-extrabold text-3xl shadow-lg border-2 border-[#7C3AED]/30">
          {user.name ? user.name.charAt(0).toUpperCase() : 'S'}
        </div>

        <div className="space-y-1 text-center sm:text-left flex-1">
          <div className="flex items-center justify-center sm:justify-start gap-3">
            <h2 className="font-heading text-xl font-extrabold text-[#1F1720]">
              {user.name}
            </h2>
            <StatusBadge status={user.status} />
          </div>
          <p className="text-xs text-[#6B6470] flex items-center justify-center sm:justify-start gap-1">
            <Mail className="w-3.5 h-3.5 text-[#7C3AED]" />
            <span>{user.email}</span>
          </p>
          <div className="flex items-center justify-center sm:justify-start gap-3 text-xs text-[#6B6470] pt-1">
            <span className="flex items-center gap-1">
              <Hash className="w-3.5 h-3.5 text-[#6D1A36]" /> {user.registerNumber}
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <BookOpen className="w-3.5 h-3.5 text-[#6D1A36]" /> {user.department} ({user.year})
            </span>
          </div>
        </div>

        {/* Reliability Score Meter */}
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-center min-w-[140px]">
          <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider block">
            Reliability Score
          </span>
          <span className="font-heading text-3xl font-extrabold text-emerald-700">
            {user.reliabilityScore}%
          </span>
          <span className="text-[10px] text-emerald-600 block mt-0.5">
            Formula: completed / total
          </span>
        </div>
      </div>

      {/* Detailed Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        <div className="glass-card p-5 border border-[#E8E4EC] text-center space-y-1">
          <Award className="w-6 h-6 text-[#7C3AED] mx-auto" />
          <span className="text-[11px] font-bold text-[#6B6470] uppercase block">Campus Points</span>
          <span className="font-heading text-2xl font-extrabold text-[#6D1A36]">{user.campusPoints || 0}</span>
        </div>

        <div className="glass-card p-5 border border-[#E8E4EC] text-center space-y-1">
          <CheckCircle2 className="w-6 h-6 text-emerald-600 mx-auto" />
          <span className="text-[11px] font-bold text-[#6B6470] uppercase block">Completed Helps</span>
          <span className="font-heading text-2xl font-extrabold text-[#1F1720]">{user.completedRequests || 0}</span>
        </div>

        <div className="glass-card p-5 border border-[#E8E4EC] text-center space-y-1">
          <ShieldCheck className="w-6 h-6 text-teal-600 mx-auto" />
          <span className="text-[11px] font-bold text-[#6B6470] uppercase block">Successful Handoffs</span>
          <span className="font-heading text-2xl font-extrabold text-teal-700">{user.successfulHandoffs || 0}</span>
        </div>

        <div className="glass-card p-5 border border-[#E8E4EC] text-center space-y-1">
          <AlertOctagon className="w-6 h-6 text-rose-600 mx-auto" />
          <span className="text-[11px] font-bold text-[#6B6470] uppercase block">Disputes Filed</span>
          <span className="font-heading text-2xl font-extrabold text-rose-700">{user.disputeCount || 0}</span>
        </div>
      </div>

      {/* Evaluation Breakdown card */}
      <div className="glass-card p-6 border border-[#E8E4EC] space-y-3">
        <h3 className="font-heading text-sm font-bold text-[#6D1A36] uppercase tracking-wider">
          Reputation Formula & Campus Verification
        </h3>
        <p className="text-xs text-[#6B6470] leading-relaxed">
          Your reliability score is dynamically calculated as:
        </p>
        <div className="p-3 bg-[#FAF9FB] rounded-xl border border-[#E8E4EC] font-mono text-xs text-[#6D1A36]">
          Reliability = Completed Requests ({user.completedRequests || 0}) / Total Evaluated ({totalEvaluated}) × 100 = <strong>{user.reliabilityScore}%</strong>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
