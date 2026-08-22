import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { UserCheck, Check, X, AlertTriangle } from 'lucide-react';

const PendingRegistrationsPage = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionMsg, setActionMsg] = useState('');

  const fetchPending = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/registrations');
      if (res.data.success) {
        setStudents(res.data.students);
      }
    } catch (err) {
      console.error('Failed to load pending registrations:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPending();
  }, []);

  const handleApprove = async (id, name) => {
    try {
      const res = await api.patch(`/admin/registrations/${id}/approve`);
      if (res.data.success) {
        setActionMsg(`Approved student ${name}`);
        fetchPending();
      }
    } catch (err) {
      console.error('Failed to approve:', err);
    }
  };

  const handleReject = async (id, name) => {
    try {
      const res = await api.patch(`/admin/registrations/${id}/reject`);
      if (res.data.success) {
        setActionMsg(`Rejected student ${name}`);
        fetchPending();
      }
    } catch (err) {
      console.error('Failed to reject:', err);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-[#6D1A36]">
          Pending Student Registrations
        </h1>
        <p className="text-xs text-[#6B6470]">
          Review student credentials and grant platform access.
        </p>
      </div>

      {actionMsg && (
        <div className="p-3 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs">
          {actionMsg}
        </div>
      )}

      {loading ? (
        <LoadingSpinner text="Fetching pending registration requests..." />
      ) : students.length === 0 ? (
        <div className="glass-card p-12 text-center text-xs text-[#6B6470] space-y-2">
          <UserCheck className="w-10 h-10 text-emerald-600 mx-auto opacity-50" />
          <p className="font-bold text-sm text-[#1F1720]">No Pending Registrations</p>
          <p>All student registration requests have been processed.</p>
        </div>
      ) : (
        <div className="glass-card overflow-hidden border border-[#E8E4EC]">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAF9FB] border-b border-[#E8E4EC] text-[#6D1A36] uppercase font-bold text-[10px]">
              <tr>
                <th className="p-4">Student Name</th>
                <th className="p-4">Email</th>
                <th className="p-4">Reg Number</th>
                <th className="p-4">Dept & Year</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E4EC]">
              {students.map((s) => (
                <tr key={s._id || s.id} className="hover:bg-[#FAF9FB]">
                  <td className="p-4 font-bold text-[#1F1720]">{s.name}</td>
                  <td className="p-4 text-[#6B6470]">{s.email}</td>
                  <td className="p-4 font-mono font-semibold">{s.registerNumber}</td>
                  <td className="p-4 text-[#6B6470]">{s.department} ({s.year})</td>
                  <td className="p-4 text-right space-x-2">
                    <button
                      onClick={() => handleApprove(s._id || s.id, s.name)}
                      className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs inline-flex items-center gap-1 shadow-sm"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Approve</span>
                    </button>

                    <button
                      onClick={() => handleReject(s._id || s.id, s.name)}
                      className="px-3 py-1 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 font-bold text-xs inline-flex items-center gap-1 border border-rose-200"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Reject</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default PendingRegistrationsPage;
