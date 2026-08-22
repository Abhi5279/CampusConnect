import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { Bell, CheckCircle2, AlertTriangle, Info, Check } from 'lucide-react';

const NotificationsPage = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/notifications');
      if (res.data.success) {
        setNotifications(res.data.notifications);
      }
    } catch (err) {
      console.error('Failed to fetch notifications:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleMarkAsRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      fetchNotifications();
    } catch (err) {
      console.error('Failed to mark read:', err);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-[#6D1A36]">
          Notifications Center
        </h1>
        <p className="text-xs text-[#6B6470]">
          Stay updated on helper acceptances, chat messages, OTP receipts, and account approvals.
        </p>
      </div>

      {loading ? (
        <LoadingSpinner text="Fetching notifications..." />
      ) : notifications.length === 0 ? (
        <div className="glass-card p-12 text-center text-xs text-[#6B6470] space-y-2">
          <Bell className="w-10 h-10 text-[#7C3AED] mx-auto opacity-50" />
          <p className="font-bold text-sm text-[#1F1720]">No Notifications Yet</p>
          <p>You will receive notifications here when there is activity on your requests.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
            <div
              key={n._id || n.id}
              className={`glass-card p-4 border transition-all flex items-start justify-between gap-4 ${
                n.read ? 'border-[#E8E4EC] bg-white opacity-80' : 'border-[#7C3AED]/30 bg-gradient-to-r from-[#EDE9FE]/40 to-white shadow-sm'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className={`p-2 rounded-xl shrink-0 mt-0.5 ${
                  n.type === 'SUCCESS' || n.type === 'ACCOUNT_APPROVED' ? 'bg-emerald-100 text-emerald-700' :
                  n.type === 'ACCEPTANCE' ? 'bg-[#EDE9FE] text-[#7C3AED]' : 'bg-amber-100 text-amber-700'
                }`}>
                  <Bell className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-xs text-[#1F1720] flex items-center gap-2">
                    <span>{n.title}</span>
                    {!n.read && (
                      <span className="w-2 h-2 rounded-full bg-[#E11D48]" />
                    )}
                  </h4>
                  <p className="text-xs text-[#6B6470] mt-1 leading-relaxed">{n.message}</p>
                  <span className="text-[10px] text-[#6B6470] mt-1 block">
                    {new Date(n.createdAt).toLocaleString()}
                  </span>
                </div>
              </div>

              {!n.read && (
                <button
                  onClick={() => handleMarkAsRead(n._id || n.id)}
                  className="px-2.5 py-1 rounded-lg bg-white border border-[#E8E4EC] hover:bg-[#EDE9FE] text-[11px] font-semibold text-[#7C3AED] shrink-0"
                >
                  Mark Read
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default NotificationsPage;
