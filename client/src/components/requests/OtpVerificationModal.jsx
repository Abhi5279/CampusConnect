import React, { useState } from 'react';
import Modal from '../common/Modal';
import api from '../../services/api';
import { KeyRound, ShieldAlert, CheckCircle2, RefreshCw, AlertTriangle } from 'lucide-react';

const OtpVerificationModal = ({ isOpen, onClose, request, isRequester, onVerified }) => {
  const [inputOtp, setInputOtp] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  if (!request) return null;

  // Helper Submits OTP
  const handleVerify = async (e) => {
    e.preventDefault();
    if (!inputOtp || inputOtp.length !== 6) {
      setErrorMessage('Please enter the 6-digit OTP code provided by the requester');
      return;
    }

    setIsVerifying(true);
    setErrorMessage('');

    try {
      const res = await api.post(`/requests/${request._id || request.id}/verify-otp`, { otp: inputOtp });
      if (res.data.success) {
        setSuccessMessage('OTP verified! Item handoff is officially completed.');
        setTimeout(() => {
          onVerified && onVerified();
          onClose();
        }, 1500);
      }
    } catch (err) {
      setErrorMessage(err.response?.data?.message || 'Invalid OTP code. Please try again.');
    } finally {
      setIsVerifying(false);
    }
  };

  // Requester Regenerates OTP
  const handleRegenerate = async () => {
    setIsRegenerating(true);
    setErrorMessage('');

    try {
      const res = await api.post(`/requests/${request._id || request.id}/regenerate-otp`);
      if (res.data.success) {
        setSuccessMessage('New OTP code generated!');
        onVerified && onVerified();
        setTimeout(() => setSuccessMessage(''), 2000);
      }
    } catch (err) {
      setErrorMessage(err.response?.data?.message || 'Failed to regenerate OTP');
    } finally {
      setIsRegenerating(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Item Handoff Verification OTP">
      <div className="space-y-6 text-center">
        {/* Requester View: Show OTP Code */}
        {isRequester ? (
          <div className="space-y-4">
            <div className="p-3 rounded-xl bg-[#EDE9FE] text-[#7C3AED] inline-flex items-center justify-center">
              <KeyRound className="w-8 h-8" />
            </div>

            <div>
              <h4 className="text-xs font-bold text-[#6D1A36] uppercase tracking-wider">
                Your Handoff Secret OTP Code
              </h4>
              <p className="text-xs text-[#6B6470] mt-1">
                Show or share this 6-digit code with your helper ONLY when you physically receive your item.
              </p>
            </div>

            {/* OTP Code Display Box */}
            <div className="p-4 rounded-2xl bg-gradient-to-r from-[#6D1A36] to-[#4A1025] text-white tracking-widest font-mono text-3xl font-extrabold shadow-lg border border-[#7C3AED]/30">
              {request.otpCode || '******'}
            </div>

            <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-amber-800 text-xs text-left flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>
                Do not share this code in chat beforehand. Physical verification protects both requester and helper rewards.
              </span>
            </div>

            <div className="pt-3 border-t border-[#E8E4EC] flex items-center justify-between">
              <button
                type="button"
                onClick={handleRegenerate}
                disabled={isRegenerating}
                className="text-xs font-bold text-[#7C3AED] hover:text-[#6D28D9] flex items-center gap-1.5 disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isRegenerating ? 'animate-spin' : ''}`} />
                <span>Regenerate New Code</span>
              </button>

              <button
                onClick={onClose}
                className="px-4 py-2 bg-[#FAF9FB] border border-[#E8E4EC] rounded-xl text-xs font-bold text-[#1F1720]"
              >
                Close
              </button>
            </div>
          </div>
        ) : (
          /* Helper View: Enter OTP Code */
          <form onSubmit={handleVerify} className="space-y-4 text-left">
            <div className="p-3 rounded-xl bg-emerald-100 text-emerald-800 flex items-center gap-3">
              <KeyRound className="w-6 h-6 text-emerald-600 shrink-0" />
              <div>
                <h4 className="text-xs font-bold text-emerald-900">Confirm Handoff Completion</h4>
                <p className="text-[11px] text-emerald-700">Enter the 6-digit OTP code received from the requester.</p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1F1720] uppercase mb-1">
                6-Digit Handoff OTP Code *
              </label>
              <input
                type="text"
                maxLength={6}
                value={inputOtp}
                onChange={(e) => setInputOtp(e.target.value.replace(/\D/g, ''))}
                placeholder="123456"
                className="w-full px-4 py-3 rounded-xl border border-[#E8E4EC] focus:border-[#7C3AED] text-center font-mono text-2xl tracking-widest font-extrabold bg-white"
                required
              />
              <span className="text-[11px] text-[#6B6470] mt-1 block">
                Attempts recorded: {request.otpAttempts || 0} / 5
              </span>
            </div>

            {errorMessage && (
              <div className="p-3 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {successMessage && (
              <div className="p-3 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{successMessage}</span>
              </div>
            )}

            <div className="pt-3 border-t border-[#E8E4EC] flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl border border-[#E8E4EC] text-xs font-bold text-[#6B6470]"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isVerifying || inputOtp.length !== 6}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white text-xs font-bold shadow-md flex items-center gap-2 disabled:opacity-50"
              >
                {isVerifying ? (
                  <span>Verifying Code...</span>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Verify & Complete Handoff</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </Modal>
  );
};

export default OtpVerificationModal;
