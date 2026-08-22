import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { ShieldCheck, XCircle, Eye } from 'lucide-react';
import { Link } from 'react-router-dom';

const AdminRequestsPage = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAllRequests = async () => {
    setLoading(true);
    try {
      const res = await api.get('/requests');
      if (res.data.success) {
        setRequests(res.data.requests);
      }
    } catch (err) {
      console.error('Failed to load requests:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllRequests();
  }, []);

  const handleForceCancel = async (id) => {
    const reason = window.prompt('Provide administrative reason for force cancelling this request:');
    if (!reason) return;

    try {
      const res = await api.patch(`/admin/requests/${id}/force-cancel`, { reason });
      if (res.data.success) {
        fetchAllRequests();
      }
    } catch (err) {
      console.error('Failed to force cancel:', err);
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-[#6D1A36]">
          All Assistance Requests & Emergency Control
        </h1>
        <p className="text-xs text-[#6B6470]">
          Administrative oversight of all platform requests with emergency force cancel intervention.
        </p>
      </div>

      {loading ? (
        <LoadingSpinner text="Fetching request logs..." />
      ) : (
        <div className="glass-card overflow-hidden border border-[#E8E4EC]">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAF9FB] border-b border-[#E8E4EC] text-[#6D1A36] uppercase font-bold text-[10px]">
              <tr>
                <th className="p-4">Item & Category</th>
                <th className="p-4">Requester</th>
                <th className="p-4">Pickup Zone</th>
                <th className="p-4">Status</th>
                <th className="p-4">Source</th>
                <th className="p-4 text-right">Admin Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E4EC]">
              {requests.map((r) => (
                <tr key={r._id || r.id} className="hover:bg-[#FAF9FB]">
                  <td className="p-4 font-bold text-[#1F1720]">
                    <div>{r.shortDescription}</div>
                    <div className="text-[10px] text-[#6B6470] font-normal">{r.itemCategory} • ₹{r.reward || 0}</div>
                  </td>
                  <td className="p-4 text-[#6B6470]">{r.requester?.name || 'Student'}</td>
                  <td className="p-4 text-[#1F1720]">{r.pickupZone}</td>
                  <td className="p-4"><StatusBadge status={r.status} /></td>
                  <td className="p-4 font-mono text-[10px]">{r.source}</td>
                  <td className="p-4 text-right space-x-2">
                    <Link
                      to={`/requests/${r._id || r.id}`}
                      className="px-2.5 py-1 rounded-lg bg-[#FAF9FB] border border-[#E8E4EC] font-semibold text-xs inline-flex items-center gap-1"
                    >
                      <Eye className="w-3.5 h-3.5 text-[#7C3AED]" />
                      <span>View</span>
                    </Link>

                    {r.status !== 'CANCELLED' && r.status !== 'COMPLETED' && (
                      <button
                        onClick={() => handleForceCancel(r._id || r.id)}
                        className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 font-bold text-xs inline-flex items-center gap-1 border border-rose-200"
                      >
                        <XCircle className="w-3.5 h-3.5 text-rose-600" />
                        <span>Force Cancel</span>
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

export default AdminRequestsPage;
