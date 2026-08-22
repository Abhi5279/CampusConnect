import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { ShieldCheck, UserCheck, Users, AlertOctagon, Activity, ArrowRight } from 'lucide-react';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    pendingRegistrations: 0,
    totalStudents: 0,
    openDisputes: 0,
    auditLogs: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAdminStats = async () => {
      try {
        const [regRes, stuRes, disRes, logRes] = await Promise.all([
          api.get('/admin/registrations'),
          api.get('/admin/students'),
          api.get('/admin/disputes'),
          api.get('/admin/audit-logs'),
        ]);

        setStats({
          pendingRegistrations: regRes.data.count || 0,
          totalStudents: stuRes.data.count || 0,
          openDisputes: disRes.data.count || 0,
          auditLogs: logRes.data.count || 0,
        });
      } catch (err) {
        console.error('Failed to load admin stats:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAdminStats();
  }, []);

  if (loading) return <LoadingSpinner text="Loading admin overview metrics..." />;

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="glass-card p-6 border border-[#6D1A36]/30 bg-gradient-to-r from-[#6D1A36] via-[#4A1025] to-[#7C3AED] text-white">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-white/10 rounded-2xl backdrop-blur-md">
            <ShieldCheck className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="font-heading text-2xl font-extrabold">
              Campus Administration Portal
            </h1>
            <p className="text-xs text-white/80 mt-0.5">
              Verify student registrations, resolve peer disputes, emergency force-cancel requests, and audit system logs.
            </p>
          </div>
        </div>
      </div>

      {/* Overview Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Pending Registrations */}
        <Link
          to="/admin/registrations"
          className="glass-card p-5 border border-[#E8E4EC] glass-card-hover block space-y-3"
        >
          <div className="flex items-center justify-between">
            <div className="p-3 rounded-2xl bg-amber-100 text-amber-800">
              <UserCheck className="w-6 h-6" />
            </div>
            <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded uppercase">
              Action Required
            </span>
          </div>
          <div>
            <span className="text-xs font-bold text-[#6B6470] uppercase tracking-wider block">
              Pending Registrations
            </span>
            <span className="font-heading text-3xl font-extrabold text-[#6D1A36]">
              {stats.pendingRegistrations}
            </span>
          </div>
        </Link>

        {/* Total Registered Students */}
        <Link
          to="/admin/students"
          className="glass-card p-5 border border-[#E8E4EC] glass-card-hover block space-y-3"
        >
          <div className="flex items-center justify-between">
            <div className="p-3 rounded-2xl bg-[#EDE9FE] text-[#7C3AED]">
              <Users className="w-6 h-6" />
            </div>
          </div>
          <div>
            <span className="text-xs font-bold text-[#6B6470] uppercase tracking-wider block">
              Registered Students
            </span>
            <span className="font-heading text-3xl font-extrabold text-[#1F1720]">
              {stats.totalStudents}
            </span>
          </div>
        </Link>

        {/* Open Disputes */}
        <Link
          to="/admin/disputes"
          className="glass-card p-5 border border-[#E8E4EC] glass-card-hover block space-y-3"
        >
          <div className="flex items-center justify-between">
            <div className="p-3 rounded-2xl bg-rose-100 text-rose-800">
              <AlertOctagon className="w-6 h-6" />
            </div>
          </div>
          <div>
            <span className="text-xs font-bold text-[#6B6470] uppercase tracking-wider block">
              Reported Disputes
            </span>
            <span className="font-heading text-3xl font-extrabold text-rose-700">
              {stats.openDisputes}
            </span>
          </div>
        </Link>

        {/* Audit Logs */}
        <Link
          to="/admin/audit-logs"
          className="glass-card p-5 border border-[#E8E4EC] glass-card-hover block space-y-3"
        >
          <div className="flex items-center justify-between">
            <div className="p-3 rounded-2xl bg-emerald-100 text-emerald-800">
              <Activity className="w-6 h-6" />
            </div>
          </div>
          <div>
            <span className="text-xs font-bold text-[#6B6470] uppercase tracking-wider block">
              Recent Audit Logs
            </span>
            <span className="font-heading text-3xl font-extrabold text-emerald-700">
              {stats.auditLogs}
            </span>
          </div>
        </Link>
      </div>

      {/* Admin Action Shortcuts */}
      <div className="glass-card p-6 border border-[#E8E4EC] space-y-4">
        <h3 className="font-heading text-sm font-bold text-[#6D1A36] uppercase tracking-wider">
          Quick Management Tasks
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <Link
            to="/admin/registrations"
            className="p-4 rounded-xl bg-[#FAF9FB] hover:bg-[#EDE9FE]/50 border border-[#E8E4EC] flex items-center justify-between font-bold text-[#6D1A36] transition-colors"
          >
            <span>Review Pending Students</span>
            <ArrowRight className="w-4 h-4" />
          </Link>

          <Link
            to="/admin/disputes"
            className="p-4 rounded-xl bg-[#FAF9FB] hover:bg-[#EDE9FE]/50 border border-[#E8E4EC] flex items-center justify-between font-bold text-[#6D1A36] transition-colors"
          >
            <span>Adjudicate Disputes</span>
            <ArrowRight className="w-4 h-4" />
          </Link>

          <Link
            to="/admin/requests"
            className="p-4 rounded-xl bg-[#FAF9FB] hover:bg-[#EDE9FE]/50 border border-[#E8E4EC] flex items-center justify-between font-bold text-[#6D1A36] transition-colors"
          >
            <span>All Requests & Force Cancel</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
