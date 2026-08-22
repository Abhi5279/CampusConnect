import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import OtpVerificationModal from '../../components/requests/OtpVerificationModal';
import DisputeModal from '../../components/requests/DisputeModal';
import { CheckSquare, KeyRound, MessageSquare, MapPin, Navigation, ShieldCheck, AlertOctagon } from 'lucide-react';

const AcceptedRequestsPage = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeOtpRequest, setActiveOtpRequest] = useState(null);
  const [disputeRequestId, setDisputeRequestId] = useState(null);

  const fetchAccepted = async () => {
    setLoading(true);
    try {
      const res = await api.get('/requests/accepted');
      if (res.data.success) {
        setRequests(res.data.requests);
      }
    } catch (err) {
      console.error('Failed to load accepted requests:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAccepted();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-[#6D1A36]">
          My Accepted Tasks
        </h1>
        <p className="text-xs text-[#6B6470]">
          View private pickup details, chat with requesters, and enter handoff OTP codes upon completion.
        </p>
      </div>

      {loading ? (
        <LoadingSpinner text="Fetching your accepted tasks..." />
      ) : requests.length === 0 ? (
        <div className="glass-card p-12 text-center text-xs text-[#6B6470] space-y-3">
          <CheckSquare className="w-10 h-10 text-[#7C3AED] mx-auto opacity-50" />
          <p className="font-bold text-sm text-[#1F1720]">No Accepted Tasks</p>
          <p>You haven't accepted any assistance requests yet. Head to the public board to offer help!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {requests.map((req) => {
            const reqId = req._id || req.id;
            const isAccepted = req.status === 'ACCEPTED' || req.status === 'IN_PROGRESS';

            return (
              <div key={reqId} className="glass-card p-5 border border-[#E8E4EC] space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E8E4EC] pb-3">
                  <div className="flex items-center gap-2">
                    <StatusBadge status={req.status} />
                    <span className="font-bold text-xs text-[#6D1A36]">
                      {req.itemCategory} • {req.itemType}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                      Reward: ₹{req.reward || 0}
                    </span>
                  </div>
                </div>

                {/* UNLOCKED PRIVATE PICKUP LOCATION DETAILS */}
                <div className="p-4 rounded-xl bg-gradient-to-r from-[#EDE9FE]/40 to-white border border-[#7C3AED]/20 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-[#7C3AED] uppercase tracking-wider flex items-center gap-1">
                      <ShieldCheck className="w-4 h-4 text-[#7C3AED]" />
                      Unlocked Private Pickup Information
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    <div>
                      <span className="font-bold text-[#1F1720] block">Exact Location:</span>
                      <span className="text-[#6D1A36] font-semibold">
                        {req.privateInformation?.exactPickupLocation || 'Specified in chat'}
                      </span>
                    </div>

                    <div>
                      <span className="font-bold text-[#1F1720] block">Personal Instructions:</span>
                      <span className="text-[#6B6470]">
                        {req.privateInformation?.personalInstructions || 'No extra instructions'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Action Bar */}
                <div className="pt-3 border-t border-[#E8E4EC] flex flex-wrap items-center justify-between gap-3">
                  <Link
                    to={`/requests/${reqId}`}
                    className="px-3.5 py-1.5 rounded-lg bg-[#EDE9FE] text-[#7C3AED] font-bold text-xs flex items-center gap-1.5 hover:bg-[#7C3AED] hover:text-white transition-colors border border-[#7C3AED]/30"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>Open Request & Chat</span>
                  </Link>

                  <div className="flex items-center gap-2">
                    {isAccepted && (
                      <button
                        onClick={() => setActiveOtpRequest(req)}
                        className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm"
                      >
                        <KeyRound className="w-4 h-4" />
                        <span>Enter Handoff OTP</span>
                      </button>
                    )}

                    <button
                      onClick={() => setDisputeRequestId(reqId)}
                      className="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 font-semibold text-xs flex items-center gap-1 border border-rose-200"
                    >
                      <AlertOctagon className="w-3.5 h-3.5 text-rose-600" />
                      <span>Raise Dispute</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* OTP Verification Modal for Helper */}
      {activeOtpRequest && (
        <OtpVerificationModal
          isOpen={!!activeOtpRequest}
          onClose={() => setActiveOtpRequest(null)}
          request={activeOtpRequest}
          isRequester={false}
          onVerified={fetchAccepted}
        />
      )}

      {/* Dispute Modal */}
      {disputeRequestId && (
        <DisputeModal
          isOpen={!!disputeRequestId}
          onClose={() => setDisputeRequestId(null)}
          requestId={disputeRequestId}
          onDisputeSubmitted={fetchAccepted}
        />
      )}
    </div>
  );
};

export default AcceptedRequestsPage;
