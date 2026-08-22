import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import StatusBadge from '../../components/common/StatusBadge';
import PrivacyNotice from '../../components/common/PrivacyNotice';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import OtpVerificationModal from '../../components/requests/OtpVerificationModal';
import DisputeModal from '../../components/requests/DisputeModal';
import AiExtractionCard from '../../components/requests/AiExtractionCard';
import {
  MapPin,
  Navigation,
  ShieldCheck,
  KeyRound,
  MessageSquare,
  Send,
  AlertTriangle,
  User,
  Award,
  Sparkles,
  ArrowLeft,
  CheckCircle2,
  AlertOctagon,
  Users,
  Clock,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

const RequestDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAdmin, isApproved } = useAuth();

  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [conversation, setConversation] = useState(null);
  const [newMessageText, setNewMessageText] = useState('');
  const [sendingMsg, setSendingMsg] = useState(false);
  const [confirmingHelperId, setConfirmingHelperId] = useState(null);

  const [showOtpModal, setShowOtpModal] = useState(false);
  const [showDisputeModal, setShowDisputeModal] = useState(false);
  const [showAiDetails, setShowAiDetails] = useState(false);
  const [actionError, setActionError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');

  // Helper function to extract ID string
  const getEntityId = (obj) => {
    if (!obj) return null;
    if (typeof obj === 'string') return obj;
    return obj._id ? obj._id.toString() : (obj.id ? obj.id.toString() : null);
  };

  // Fetch Request & Conversation
  const fetchDetails = async () => {
    try {
      const res = await api.get(`/requests/${id}`);
      if (res.data.success) {
        const reqData = res.data.request;
        setRequest(reqData);

        const currentUserId = user._id ? user._id.toString() : user.id;
        const requesterIdStr = getEntityId(reqData.requesterId || reqData.requester);
        const helperIdStr = getEntityId(reqData.helperId || reqData.helper);

        const isRequester = currentUserId === requesterIdStr;
        const isConfirmedHelper = helperIdStr && currentUserId === helperIdStr;
        const isParticipant = isRequester || isConfirmedHelper || isAdmin;

        const isConfirmedState = ['ACCEPTED', 'IN_PROGRESS', 'COMPLETED'].includes(reqData.status);

        if (isParticipant && isConfirmedState) {
          try {
            const chatRes = await api.get(`/conversations/${id}`);
            if (chatRes.data.success) {
              setConversation(chatRes.data.conversation);
            }
          } catch (chatErr) {
            // silent fail
          }
        }
      }
    } catch (err) {
      setActionError(err.response?.data?.message || 'Failed to load request details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetails();
    const interval = setInterval(fetchDetails, 10000);
    return () => clearInterval(interval);
  }, [id]);

  // Helper Submits Offer to Help
  const handleOfferHelp = async () => {
    if (!isApproved) {
      setActionError('Your student registration must be approved by admin before offering help');
      return;
    }
    setActionError('');
    setActionSuccess('');

    try {
      const res = await api.post(`/requests/${id}/accept`);
      if (res.data.success) {
        setActionSuccess('Help offer submitted! The requester will review and confirm your offer.');
        fetchDetails();
      }
    } catch (err) {
      setActionError(err.response?.data?.message || 'Failed to submit help offer');
    }
  };

  // Requester Accepts/Confirms a specific Helper
  const handleConfirmHelper = async (targetHelperId) => {
    setActionError('');
    setActionSuccess('');
    setConfirmingHelperId(targetHelperId);

    try {
      const res = await api.post(`/requests/${id}/confirm-helper`, { helperId: targetHelperId });
      if (res.data.success) {
        setActionSuccess('Helper confirmed! Private details and handoff chat unlocked.');
        fetchDetails();
      }
    } catch (err) {
      setActionError(err.response?.data?.message || 'Failed to confirm helper');
    } finally {
      setConfirmingHelperId(null);
    }
  };

  // Send Chat Message
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessageText.trim()) return;

    setSendingMsg(true);
    try {
      const res = await api.post(`/conversations/${id}/messages`, { message: newMessageText });
      if (res.data.success) {
        setNewMessageText('');
        fetchDetails();
      }
    } catch (err) {
      setActionError(err.response?.data?.message || 'Failed to send message');
    } finally {
      setSendingMsg(false);
    }
  };

  if (loading) return <LoadingSpinner text="Loading request details..." />;
  if (!request) {
    return (
      <div className="p-8 text-center text-xs text-[#6B6470]">
        Request not found or access restricted.
      </div>
    );
  }

  const userIdStr = user._id ? user._id.toString() : user.id;
  const requesterIdStr = getEntityId(request.requesterId || request.requester);
  const helperIdStr = getEntityId(request.helperId || request.helper);

  const isRequester = userIdStr === requesterIdStr;
  const isConfirmedHelper = helperIdStr ? userIdStr === helperIdStr : false;

  // Check if current user has already offered help
  const hasOfferedHelp = (request.interestedHelpers || []).some((h) => {
    const candidateId = getEntityId(h.helperId || h.helper);
    return candidateId === userIdStr;
  });

  const isConfirmedState = ['ACCEPTED', 'IN_PROGRESS', 'COMPLETED'].includes(request.status);
  const isParticipant = isRequester || isConfirmedHelper || isAdmin;
  const hasPrivateAccess = (isRequester || (isConfirmedHelper && isConfirmedState) || isAdmin) && !!request.privateInformation;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Back button */}
      <button
        onClick={() => navigate(-1)}
        className="text-xs font-bold text-[#6B6470] hover:text-[#6D1A36] flex items-center gap-1.5"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Board</span>
      </button>

      {/* Top Banners */}
      {actionError && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{actionError}</span>
        </div>
      )}

      {actionSuccess && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{actionSuccess}</span>
        </div>
      )}

      {/* Request Header Card */}
      <div className="glass-card p-6 border border-[#E8E4EC] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8E4EC] pb-4">
          <div className="flex items-center gap-2 flex-wrap">
            <StatusBadge status={request.status} />
            <StatusBadge status={request.urgency} />
            <StatusBadge status={request.riskLevel} />
            {request.source !== 'MANUAL' && (
              <span className="text-[10px] font-bold bg-[#EDE9FE] text-[#7C3AED] px-2.5 py-1 rounded-full border border-[#7C3AED]/30 flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                Source: {request.source}
              </span>
            )}
          </div>

          <div className="text-right">
            <span className="text-xs text-[#6B6470] block">Offered Reward</span>
            <span className="font-heading text-lg font-extrabold text-[#6D1A36]">
              ₹{request.reward || 0}
            </span>
          </div>
        </div>

        <h1 className="font-heading text-xl font-extrabold text-[#1F1720]">
          {request.shortDescription || `${request.itemCategory} handoff`}
        </h1>

        {/* Public vs Private Information Panels */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Public Panel */}
          <div className="p-4 rounded-xl bg-[#FAF9FB] border border-[#E8E4EC] space-y-3 text-xs">
            <h3 className="font-bold text-[#6D1A36] uppercase tracking-wider">
              Public Task Information
            </h3>
            <div className="space-y-2 text-[#1F1720]">
              <div>
                <span className="text-[#6B6470] font-semibold block">Item Category & Type:</span>
                <span>{request.itemCategory} • {request.itemType}</span>
              </div>
              <div>
                <span className="text-[#6B6470] font-semibold block flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#6D1A36]" /> Pickup Zone:
                </span>
                <span>{request.pickupZone || request.publicInformation?.pickupZone}</span>
              </div>
              <div>
                <span className="text-[#6B6470] font-semibold block flex items-center gap-1">
                  <Navigation className="w-3.5 h-3.5 text-[#7C3AED]" /> Destination:
                </span>
                <span>{request.destination}</span>
              </div>
            </div>
          </div>

          {/* Private Panel (Progressive Disclosure) */}
          <div className={`p-4 rounded-xl border space-y-3 text-xs ${
            hasPrivateAccess
              ? 'bg-gradient-to-br from-[#EDE9FE]/40 to-white border-[#7C3AED]/30'
              : 'bg-gray-50 border-gray-200'
          }`}>
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-[#7C3AED] uppercase tracking-wider flex items-center gap-1">
                <ShieldCheck className="w-4 h-4" /> Private Pickup Details
              </h3>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                hasPrivateAccess ? 'bg-[#7C3AED] text-white' : 'bg-gray-200 text-gray-700'
              }`}>
                {hasPrivateAccess ? 'UNLOCKED' : 'SEALED'}
              </span>
            </div>

            {hasPrivateAccess ? (
              <div className="space-y-2 text-[#1F1720]">
                <div>
                  <span className="text-[#6B6470] font-bold block">Exact Pickup Location:</span>
                  <span className="text-[#6D1A36] font-extrabold text-sm">
                    {request.privateInformation?.exactPickupLocation || 'Specified'}
                  </span>
                </div>
                <div>
                  <span className="text-[#6B6470] font-bold block">Personal Instructions:</span>
                  <span>{request.privateInformation?.personalInstructions || 'None'}</span>
                </div>
                <div>
                  <span className="text-[#6B6470] font-bold block">Requester Contact:</span>
                  <span>{request.privateInformation?.requesterContactInfo || 'In-app chat'}</span>
                </div>
              </div>
            ) : (
              <div className="space-y-2 text-[#6B6470]">
                <p className="italic leading-relaxed">
                  {hasOfferedHelp
                    ? 'You have offered to help! Exact room location and instructions will unlock once the requester accepts your offer.'
                    : 'Exact room location and personal instructions are sealed to protect requester privacy until mutual acceptance.'}
                </p>
                <PrivacyNotice variant="compact" />
              </div>
            )}
          </div>
        </div>

        {/* CTA Bar */}
        <div className="pt-4 border-t border-[#E8E4EC] flex flex-wrap items-center justify-between gap-3">
          {/* Helper Actions */}
          {!isRequester && !isConfirmedHelper && (
            <div>
              {hasOfferedHelp ? (
                <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold">
                  <Clock className="w-4 h-4 text-amber-600 animate-pulse" />
                  <span>Offer Submitted — Awaiting Requester Approval</span>
                </div>
              ) : (['OPEN', 'PENDING_ACCEPTANCE'].includes(request.status)) ? (
                <button
                  onClick={handleOfferHelp}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#6D1A36] to-[#4A1025] hover:from-[#8D2447] text-white text-xs font-bold shadow-md hover:shadow-lg transition-all active:scale-95 flex items-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>Offer Help as Student</span>
                </button>
              ) : null}
            </div>
          )}

          {/* Handoff OTP and Dispute buttons for active participants */}
          {hasPrivateAccess && isConfirmedState && (
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowOtpModal(true)}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#6D1A36] text-white text-xs font-bold shadow-md flex items-center gap-2"
              >
                <KeyRound className="w-4 h-4" />
                <span>{isRequester ? 'View Handoff OTP Code' : 'Enter Handoff OTP Code'}</span>
              </button>

              <button
                onClick={() => setShowDisputeModal(true)}
                className="px-4 py-2.5 rounded-xl bg-rose-50 text-rose-700 font-semibold text-xs border border-rose-200 hover:bg-rose-100 flex items-center gap-1.5"
              >
                <AlertOctagon className="w-4 h-4 text-rose-600" />
                <span>Raise Dispute</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* INTERESTED HELPERS SECTION (Visible to Requester when status is OPEN or PENDING_ACCEPTANCE) */}
      {isRequester && ['OPEN', 'PENDING_ACCEPTANCE'].includes(request.status) && (
        <div className="glass-card p-6 border border-[#EDE9FE] bg-gradient-to-b from-white to-[#FAF9FB] space-y-4">
          <div className="flex items-center justify-between border-b border-[#E8E4EC] pb-3">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-[#7C3AED]" />
              <h3 className="font-heading text-base font-bold text-[#6D1A36]">
                Interested Helpers ({request.interestedHelpers?.length || 0})
              </h3>
            </div>
            <span className="text-[11px] text-[#6B6470]">
              Review candidates and select one to unlock private location & chat
            </span>
          </div>

          {request.interestedHelpers && request.interestedHelpers.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {request.interestedHelpers.map((h, idx) => {
                const helperUser = h.helper || h.helperId;
                const hId = getEntityId(helperUser);
                const hName = helperUser?.name || 'Student Helper';
                const hDept = helperUser?.department || 'Department';
                const hYear = helperUser?.year ? `Year ${helperUser.year}` : '';
                const hReliability = helperUser?.reliabilityScore !== undefined ? helperUser.reliabilityScore : 100;

                return (
                  <div key={idx} className="p-4 rounded-xl bg-white border border-[#E8E4EC] shadow-xs flex flex-col justify-between gap-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-[#EDE9FE] text-[#7C3AED] flex items-center justify-center font-bold text-xs">
                          {hName.charAt(0)}
                        </div>
                        <div>
                          <h4 className="font-bold text-xs text-[#1F1720]">{hName}</h4>
                          <p className="text-[10px] text-[#6B6470]">
                            {hDept} {hYear && `• ${hYear}`}
                          </p>
                        </div>
                      </div>

                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {hReliability}% Score
                      </span>
                    </div>

                    <button
                      onClick={() => handleConfirmHelper(hId)}
                      disabled={confirmingHelperId === hId}
                      className="w-full py-2 px-3 rounded-lg bg-gradient-to-r from-[#6D1A36] to-[#4A1025] hover:from-[#8D2447] text-white text-xs font-bold shadow-xs flex items-center justify-center gap-1.5 disabled:opacity-50 transition-all"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      <span>{confirmingHelperId === hId ? 'Confirming...' : `Accept & Confirm ${hName.split(' ')[0]}`}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-6 text-center text-xs text-[#6B6470] bg-[#FAF9FB] rounded-xl border border-[#E8E4EC] space-y-1">
              <p className="font-bold text-[#1F1720]">Awaiting Interested Helpers</p>
              <p>When verified students offer to help with your request, their profiles will appear here for your confirmation.</p>
            </div>
          )}
        </div>
      )}

      {/* HUMAN READABLE AI EXTRACTION SUMMARY SECTION */}
      {request.rawAiExtraction && (
        <div className="glass-card p-6 border border-[#EDE9FE] space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#7C3AED]" />
              <h3 className="font-heading text-sm font-bold text-[#6D1A36]">
                AI Request Generation Summary
              </h3>
            </div>

            <button
              onClick={() => setShowAiDetails(!showAiDetails)}
              className="text-xs font-bold text-[#7C3AED] hover:text-[#6D28D9] flex items-center gap-1"
            >
              <span>{showAiDetails ? 'Hide AI Details' : 'View AI Summary Card'}</span>
              {showAiDetails ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
          </div>

          {showAiDetails && (
            <div className="mt-3">
              <AiExtractionCard data={request.rawAiExtraction} />
            </div>
          )}
        </div>
      )}

      {/* REQUEST-SCOPED CHAT SECTION */}
      {isParticipant && isConfirmedState && (
        <div className="glass-card p-6 border border-[#E8E4EC] space-y-4">
          <div className="flex items-center justify-between border-b border-[#E8E4EC] pb-3">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-[#7C3AED]" />
              <h3 className="font-heading text-base font-bold text-[#6D1A36]">
                Request-Scoped Secure Chat
              </h3>
            </div>
            <span className="text-[11px] text-[#6B6470]">
              Encrypted peer comms for task coordination
            </span>
          </div>

          {/* Messages Feed */}
          <div className="h-64 overflow-y-auto p-4 bg-[#FAF9FB] rounded-xl border border-[#E8E4EC] space-y-3">
            {conversation && conversation.messages && conversation.messages.length > 0 ? (
              conversation.messages.map((msg, idx) => {
                const msgSenderId = getEntityId(msg.senderId);
                const isSelf = msgSenderId === userIdStr;

                return (
                  <div
                    key={idx}
                    className={`flex flex-col ${isSelf ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[75%] px-4 py-2.5 rounded-2xl text-xs shadow-sm ${
                        isSelf
                          ? 'bg-gradient-to-r from-[#6D1A36] to-[#4A1025] text-white rounded-br-none'
                          : 'bg-white text-[#1F1720] border border-[#E8E4EC] rounded-bl-none'
                      }`}
                    >
                      <span className="block font-bold text-[10px] opacity-75 mb-0.5">
                        {msg.senderId?.name || (isSelf ? 'You' : 'Peer')}
                      </span>
                      <span>{msg.message}</span>
                    </div>
                    <span className="text-[9px] text-[#6B6470] mt-1 px-1">
                      {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                );
              })
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-[#6B6470]">
                No messages yet. Send a message to coordinate pickup time & details!
              </div>
            )}
          </div>

          {/* Message Input */}
          <form onSubmit={handleSendMessage} className="flex gap-2">
            <input
              type="text"
              value={newMessageText}
              onChange={(e) => setNewMessageText(e.target.value)}
              placeholder="Type your message here..."
              className="flex-1 px-4 py-2.5 rounded-xl border border-[#E8E4EC] focus:border-[#7C3AED] text-xs bg-white text-[#1F1720]"
            />
            <button
              type="submit"
              disabled={sendingMsg || !newMessageText.trim()}
              className="px-5 py-2.5 rounded-xl bg-[#6D1A36] hover:bg-[#4A1025] text-white text-xs font-bold flex items-center gap-1.5 disabled:opacity-50 transition-all"
            >
              <Send className="w-4 h-4" />
              <span>Send</span>
            </button>
          </form>
        </div>
      )}

      {/* OTP Modal */}
      {showOtpModal && (
        <OtpVerificationModal
          isOpen={showOtpModal}
          onClose={() => setShowOtpModal(false)}
          request={request}
          isRequester={isRequester}
          onVerified={fetchDetails}
        />
      )}

      {/* Dispute Modal */}
      {showDisputeModal && (
        <DisputeModal
          isOpen={showDisputeModal}
          onClose={() => setShowDisputeModal(false)}
          requestId={id}
          onDisputeSubmitted={fetchDetails}
        />
      )}
    </div>
  );
};

export default RequestDetailsPage;
