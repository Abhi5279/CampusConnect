import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { Users, Ban, CheckCircle2 } from 'lucide-react';

const StudentManagementPage = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/students');
      if (res.data.success) {
        setStudents(res.data.students);
      }
    } catch (err) {
      console.error('Failed to load students:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleApproveStudent = async (id) => {
    try {
      await api.patch(`/admin/registrations/${id}/approve`);
      fetchStudents();
    } catch (err) {
      console.error('Failed to approve student:', err);
    }
  };

  const handleToggleSuspend = async (id) => {
    try {
      await api.patch(`/admin/students/${id}/suspend`);
      fetchStudents();
    } catch (err) {
      console.error('Failed to suspend:', err);
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-[#6D1A36]">
          Student Directory & Access Controls
        </h1>
        <p className="text-xs text-[#6B6470]">
          Manage registered students, view reliability metrics, and approve or manage account access.
        </p>
      </div>

      {loading ? (
        <LoadingSpinner text="Loading student directory..." />
      ) : (
        <div className="glass-card overflow-hidden border border-[#E8E4EC]">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAF9FB] border-b border-[#E8E4EC] text-[#6D1A36] uppercase font-bold text-[10px]">
              <tr>
                <th className="p-4">Student</th>
                <th className="p-4">Reg Number</th>
                <th className="p-4">Status</th>
                <th className="p-4">Campus Points</th>
                <th className="p-4">Reliability</th>
                <th className="p-4 text-right">Access Controls</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E4EC]">
              {students.map((s) => (
                <tr key={s._id || s.id} className="hover:bg-[#FAF9FB]">
                  <td className="p-4 font-bold text-[#1F1720]">
                    <div>{s.name}</div>
                    <div className="text-[10px] text-[#6B6470] font-normal">{s.email}</div>
                  </td>
                  <td className="p-4 font-mono">{s.registerNumber}</td>
                  <td className="p-4"><StatusBadge status={s.status} /></td>
                  <td className="p-4 font-bold text-[#6D1A36]">{s.campusPoints || 0} pts</td>
                  <td className="p-4 font-bold text-emerald-700">{s.reliabilityScore}%</td>
                  <td className="p-4 text-right">
                    {s.status === 'REJECTED' || s.status === 'PENDING_APPROVAL' ? (
                      <button
                        onClick={() => handleApproveStudent(s._id || s.id)}
                        className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs inline-flex items-center gap-1 shadow-sm"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Approve Account</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => handleToggleSuspend(s._id || s.id)}
                        className={`px-3 py-1 rounded-lg font-bold text-xs inline-flex items-center gap-1 border ${s.status === 'SUSPENDED'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                          : 'bg-rose-50 text-rose-700 border-rose-200'
                          }`}
                      >
                        {s.status === 'SUSPENDED' ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Reactivate Account</span>
                          </>
                        ) : (
                          <>
                            <Ban className="w-3.5 h-3.5 text-rose-600" />
                            <span>Suspend Account</span>
                          </>
                        )}
                      </button>
                    )}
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

export default StudentManagementPage;
