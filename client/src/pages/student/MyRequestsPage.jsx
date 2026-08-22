import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import OtpVerificationModal from '../../components/requests/OtpVerificationModal';
import { FileText, KeyRound, Edit, Trash2, XCircle, Eye, AlertCircle, ArrowRight } from 'lucide-react';

const MyRequestsPage = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOtpRequest, setSelectedOtpRequest] = useState(null);
  const [actionError, setActionError] = useState('');

  const fetchMyRequests = async () => {
    setLoading(true);
    try {
      const res = await api.get('/requests/my');
      if (res.data.success) {
        setRequests(res.data.requests);
      }
    } catch (err) {
      console.error('Failed to load my requests:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyRequests();
  }, []);

  // Delete Request (OPEN only)
  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to permanently delete this request?')) return;
    try {
      const res = await api.delete(`/requests/${id}`);
      if (res.data.success) {
        fetchMyRequests();
      }
    } catch (err) {
      setActionError(err.response?.data?.message || 'Failed to delete request');
    }
  };

  // Cancel Request (OPEN or ACCEPTED)
  const handleCancel = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this request? Assigned helper will be notified.')) return;
    try {
      const res = await api.post(`/requests/${id}/cancel`);
      if (res.data.success) {
        fetchMyRequests();
      }
    } catch (err) {
      setActionError(err.response?.data?.message || 'Failed to cancel request');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-[#6D1A36]">
            My Created Requests
          </h1>
          <p className="text-xs text-[#6B6470]">
            Track status, view handoff verification OTPs, and edit or cancel your requests.
          </p>
        </div>

        <Link
          to="/requests/create"
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#6D1A36] to-[#4A1025] text-white text-xs font-bold shadow-sm"
        >
          + Create Request
        </Link>
      </div>

      {actionError && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{actionError}</span>
        </div>
      )}

      {loading ? (
        <LoadingSpinner text="Fetching your requests..." />
      ) : requests.length === 0 ? (
        <div className="glass-card p-12 text-center text-xs text-[#6B6470] space-y-3">
          <FileText className="w-10 h-10 text-[#7C3AED] mx-auto opacity-50" />
          <p className="font-bold text-sm text-[#1F1720]">No Created Requests Yet</p>
          <p>You haven't posted any assistance requests. Create one whenever you need help on campus!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {requests.map((req) => {
            const reqId = req._id || req.id;
            const isOpen = req.status === 'OPEN';
            const isAccepted = req.status === 'ACCEPTED' || req.status === 'IN_PROGRESS';
            const isCanCancel = isOpen || isAccepted;

            return (
              <div key={reqId} className="glass-card p-5 border border-[#E8E4EC] space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E8E4EC] pb-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    <StatusBadge status={req.status} />
                    <StatusBadge status={req.urgency} />
                    <span className="text-xs font-bold text-[#6D1A36]">
                      {req.itemCategory} • {req.itemType}
                    </span>
                  </div>

                  <span className="text-xs font-bold text-[#7C3AED] bg-[#EDE9FE] px-2.5 py-1 rounded-full border border-[#7C3AED]/20">
                    Source: {req.source}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  <div>
                    <span className="text-[10px] text-[#6B6470] font-bold uppercase block">Title</span>
                    <span className="font-semibold text-[#1F1720]">{req.shortDescription}</span>
                  </div>

                  <div>
                    <span className="text-[10px] text-[#6B6470] font-bold uppercase block">Pickup Location</span>
                    <span className="font-semibold text-[#1F1720]">{req.pickupZone}</span>
                    <span className="text-[10px] text-[#7C3AED] block truncate">
                      Exact: {req.privateInformation?.exactPickupLocation || 'Sealed'}
                    </span>
                  </div>

                  <div>
                    <span className="text-[10px] text-[#6B6470] font-bold uppercase block">Destination & Reward</span>
                    <span className="font-semibold text-[#1F1720]">{req.destination}</span>
                    <span className="text-[11px] font-bold text-[#6D1A36] block">
                      Reward: ₹{req.reward || 0}
                    </span>
                  </div>
                </div>

                {/* Actions Footer */}
                <div className="pt-3 border-t border-[#E8E4EC] flex flex-wrap items-center justify-between gap-3">
                  {/* View OTP Button if Accepted */}
                  {isAccepted ? (
                    <button
                      onClick={() => setSelectedOtpRequest(req)}
                      className="px-3.5 py-1.5 rounded-lg bg-[#EDE9FE] text-[#7C3AED] hover:bg-[#7C3AED] hover:text-white font-bold text-xs flex items-center gap-1.5 transition-colors border border-[#7C3AED]/30"
                    >
                      <KeyRound className="w-3.5 h-3.5" />
                      <span>View Verification OTP</span>
                    </button>
                  ) : (
                    <span className="text-[11px] text-[#6B6470]">
                      {isOpen ? 'Awaiting verified helper acceptance...' : `Status: ${req.status}`}
                    </span>
                  )}

                  <div className="flex items-center gap-2">
                    <Link
                      to={`/requests/${reqId}`}
                      className="px-3 py-1.5 rounded-lg bg-[#FAF9FB] text-[#1F1720] font-semibold text-xs flex items-center gap-1 border border-[#E8E4EC] hover:bg-[#EDE9FE]/50"
                    >
                      <Eye className="w-3.5 h-3.5 text-[#7C3AED]" />
                      <span>View</span>
                    </Link>

                    {/* Delete button (OPEN only) */}
                    {isOpen && (
                      <button
                        onClick={() => handleDelete(reqId)}
                        className="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 font-semibold text-xs flex items-center gap-1 border border-rose-200 hover:bg-rose-100"
                        title="Delete Request (Only allowed while OPEN)"
                      >
                        <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                        <span>Delete</span>
                      </button>
                    )}

                    {/* Cancel button (OPEN or ACCEPTED) */}
                    {isCanCancel && (
                      <button
                        onClick={() => handleCancel(reqId)}
                        className="px-3 py-1.5 rounded-lg bg-gray-100 text-gray-700 font-semibold text-xs flex items-center gap-1 border border-gray-300 hover:bg-gray-200"
                      >
                        <XCircle className="w-3.5 h-3.5 text-gray-600" />
                        <span>Cancel</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* OTP Viewing Modal */}
      {selectedOtpRequest && (
        <OtpVerificationModal
          isOpen={!!selectedOtpRequest}
          onClose={() => setSelectedOtpRequest(null)}
          request={selectedOtpRequest}
          isRequester={true}
          onVerified={fetchMyRequests}
        />
      )}
    </div>
  );
};

export default MyRequestsPage;
