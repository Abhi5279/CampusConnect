import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { Bell, Shield, Award, LogOut, User, PlusCircle, CheckCircle2, AlertTriangle } from 'lucide-react';
import StatusBadge from './StatusBadge';

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!user) return;
    const fetchUnread = async () => {
      try {
        const res = await api.get('/notifications');
        if (res.data.success) {
          setUnreadCount(res.data.unreadCount || 0);
        }
      } catch (err) {
        // silent fail
      }
    };
    fetchUnread();
    const interval = setInterval(fetchUnread, 30000);
    return () => clearInterval(interval);
  }, [user]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-[#E8E4EC] shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#6D1A36] to-[#4A1025] flex items-center justify-center text-white font-extrabold text-xl shadow-md group-hover:scale-105 transition-transform">
            CC
          </div>
          <div>
            <span className="font-heading font-extrabold text-xl tracking-tight bg-gradient-to-r from-[#6D1A36] via-[#4A1025] to-[#7C3AED] bg-clip-text text-transparent">
              CampusConnect
            </span>
            <span className="block text-[10px] text-[#6B6470] font-medium tracking-wider uppercase">
              Peer Assistance & Item Handoff
            </span>
          </div>
        </Link>

        {/* User Quick Actions */}
        {user && (
          <div className="flex items-center gap-4">
            {/* Student Points & Reliability */}
            {!isAdmin && (
              <div className="hidden md:flex items-center gap-3">
                {/* Campus Points */}
                <div className="flex items-center gap-1.5 bg-[#EDE9FE] text-[#7C3AED] px-3 py-1.5 rounded-full text-xs font-semibold border border-[#7C3AED]/20">
                  <Award className="w-4 h-4 text-[#7C3AED]" />
                  <span>{user.campusPoints || 0} Points</span>
                </div>

                {/* Reliability Score */}
                <div className="flex items-center gap-1.5 bg-emerald-50 text-emerald-700 px-3 py-1.5 rounded-full text-xs font-semibold border border-emerald-200">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>{user.reliabilityScore}% Reliability</span>
                </div>
              </div>
            )}

            {/* Admin Badge */}
            {isAdmin && (
              <span className="flex items-center gap-1 bg-[#6D1A36] text-white px-3 py-1 rounded-full text-xs font-bold shadow-sm">
                <Shield className="w-3.5 h-3.5" />
                ADMIN
              </span>
            )}

            {/* Student Approval Warning Badge */}
            {!isAdmin && user.status === 'PENDING_APPROVAL' && (
              <span className="flex items-center gap-1 bg-amber-100 text-amber-800 px-2.5 py-1 rounded-full text-xs font-semibold border border-amber-300">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                Pending Admin Approval
              </span>
            )}

            {/* Create Request CTA Button */}
            {!isAdmin && user.status === 'APPROVED' && (
              <Link
                to="/requests/create"
                className="hidden sm:flex items-center gap-2 bg-gradient-to-r from-[#6D1A36] to-[#4A1025] hover:from-[#8D2447] hover:to-[#6D1A36] text-white px-4 py-2 rounded-xl text-xs font-bold shadow-sm hover:shadow-md transition-all active:scale-95"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Create Request</span>
              </Link>
            )}

            {/* Notifications Bell */}
            <Link
              to="/notifications"
              className="relative p-2 rounded-xl text-[#6B6470] hover:text-[#6D1A36] hover:bg-[#FAF9FB] transition-colors"
              title="Notifications"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-[#E11D48] text-white text-[10px] font-bold flex items-center justify-center shadow-sm animate-pulse">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </Link>

            {/* User Profile Menu */}
            <div className="flex items-center gap-3 border-l border-[#E8E4EC] pl-4">
              <Link to="/profile" className="flex items-center gap-2 group">
                <div className="w-8 h-8 rounded-full bg-[#EDE9FE] text-[#7C3AED] flex items-center justify-center font-bold text-sm border border-[#7C3AED]/30 group-hover:ring-2 ring-[#7C3AED]/50 transition-all">
                  {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                </div>
                <span className="hidden lg:block text-xs font-semibold text-[#1F1720] group-hover:text-[#6D1A36]">
                  {user.name}
                </span>
              </Link>

              <button
                onClick={handleLogout}
                className="p-2 rounded-xl text-[#6B6470] hover:text-[#E11D48] hover:bg-rose-50 transition-colors"
                title="Logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar;
