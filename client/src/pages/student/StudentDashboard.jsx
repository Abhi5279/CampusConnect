import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import RequestCard from '../../components/requests/RequestCard';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { Award, CheckCircle2, PlusCircle, ListFilter, AlertTriangle, ShieldCheck, ArrowRight, Sparkles, Activity } from 'lucide-react';

const StudentDashboard = () => {
  const { user, isApproved } = useAuth();
  const [recentRequests, setRecentRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const res = await api.get('/requests');
        if (res.data.success) {
          setRecentRequests(res.data.requests.slice(0, 6));
        }
      } catch (err) {
        console.error('Failed to load dashboard:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  return (
    <div className="space-y-6">
      {/* Top Welcome Header */}
      <div className="glass-card p-6 border border-[#E8E4EC] bg-gradient-to-r from-white via-[#FAF9FB] to-[#EDE9FE]/30 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-heading text-xl md:text-2xl font-extrabold text-[#6D1A36]">
              Hello, {user?.name || 'Student'}!
            </h1>
            <StatusBadge status={user?.status} />
          </div>
          <p className="text-xs text-[#6B6470] mt-1">
            {user?.department} • {user?.year} • Reg No: {user?.registerNumber}
          </p>
        </div>

        {isApproved && (
          <Link
            to="/requests/create"
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#6D1A36] to-[#4A1025] hover:from-[#8D2447] hover:to-[#6D1A36] text-white text-xs font-bold shadow-md hover:shadow-lg transition-all flex items-center gap-2 active:scale-95"
          >
            <Sparkles className="w-4 h-4 text-[#EDE9FE]" />
            <span>Create New Request (AI / Form)</span>
          </Link>
        )}
      </div>

      {/* Account Pending Approval Banner */}
      {!isApproved && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 text-amber-900 flex items-start gap-3 shadow-sm">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <h4 className="font-heading text-sm font-bold">Account Approval Pending</h4>
            <p className="text-xs text-amber-800 mt-0.5 leading-relaxed">
              Your student registration is awaiting validation by Campus Administration. You can explore public requests, but creating or accepting requests is gated until approval.
            </p>
          </div>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Campus Points */}
        <div className="glass-card p-5 border border-[#E8E4EC] flex items-center gap-4">
          <div className="p-3 rounded-2xl bg-[#EDE9FE] text-[#7C3AED]">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-bold text-[#6B6470] uppercase tracking-wider block">
              Campus Points
            </span>
            <span className="font-heading text-xl font-extrabold text-[#6D1A36]">
              {user?.campusPoints || 0}
            </span>
          </div>
        </div>

        {/* Reliability Score */}
        <div className="glass-card p-5 border border-[#E8E4EC] flex items-center gap-4">
          <div className="p-3 rounded-2xl bg-emerald-100 text-emerald-700">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-bold text-[#6B6470] uppercase tracking-wider block">
              Reliability Score
            </span>
            <span className="font-heading text-xl font-extrabold text-emerald-700">
              {user?.reliabilityScore || 100}%
            </span>
          </div>
        </div>

        {/* Requests Created */}
        <div className="glass-card p-5 border border-[#E8E4EC] flex items-center gap-4">
          <div className="p-3 rounded-2xl bg-[#FAF9FB] text-[#6D1A36] border border-[#E8E4EC]">
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-bold text-[#6B6470] uppercase tracking-wider block">
              Completed Helps
            </span>
            <span className="font-heading text-xl font-extrabold text-[#1F1720]">
              {user?.completedRequests || 0}
            </span>
          </div>
        </div>

        {/* Successful Handoffs */}
        <div className="glass-card p-5 border border-[#E8E4EC] flex items-center gap-4">
          <div className="p-3 rounded-2xl bg-teal-50 text-teal-700">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-bold text-[#6B6470] uppercase tracking-wider block">
              Successful Handoffs
            </span>
            <span className="font-heading text-xl font-extrabold text-teal-700">
              {user?.successfulHandoffs || 0}
            </span>
          </div>
        </div>
      </div>

      {/* Available Assistance Requests Feed */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-heading text-base font-bold text-[#6D1A36]">
              Active Campus Assistance Feed
            </h2>
            <p className="text-xs text-[#6B6470]">
              Explore requests posted by fellow students on campus.
            </p>
          </div>

          <Link
            to="/requests"
            className="text-xs font-bold text-[#7C3AED] hover:text-[#6D28D9] flex items-center gap-1"
          >
            <span>View All Board</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <LoadingSpinner text="Fetching open campus requests..." />
        ) : recentRequests.length === 0 ? (
          <div className="glass-card p-8 text-center text-xs text-[#6B6470]">
            No active open requests found at the moment. Be the first to create one!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {recentRequests.map((req) => (
              <RequestCard key={req._id || req.id} request={req} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentDashboard;
