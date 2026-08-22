import React, { useState } from 'react';
import Modal from '../common/Modal';
import api from '../../services/api';
import { AlertOctagon, Send, AlertTriangle } from 'lucide-react';

const DisputeModal = ({ isOpen, onClose, requestId, onDisputeSubmitted }) => {
  const [reason, setReason] = useState('UNFULFILLED_HANDOFF');
  const [description, setDescription] = useState('');
  const [evidence, setEvidence] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!description.trim()) {
      setErrorMsg('Please describe the issue in detail');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg('');

    try {
      const res = await api.post(`/requests/${requestId}/dispute`, {
        reason,
        description,
        evidence,
      });

      if (res.data.success) {
        onDisputeSubmitted && onDisputeSubmitted();
        onClose();
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to submit dispute');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Raise Item Handoff Dispute">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="p-3 bg-rose-50 rounded-xl border border-rose-200 text-rose-800 text-xs flex items-start gap-2">
          <AlertOctagon className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div>
            <h4 className="font-bold text-rose-900">Official Dispute Review</h4>
            <p className="text-[11px] text-rose-700 mt-0.5">
              Filing a dispute pauses status and escalates the request to Campus Administration for evidence audit and resolution.
            </p>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-[#1F1720] uppercase mb-1">
            Primary Dispute Reason *
          </label>
          <select
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E4EC] text-xs bg-white"
          >
            <option value="UNFULFILLED_HANDOFF">Unfulfilled Handoff (Party did not show up)</option>
            <option value="ITEM_MISMATCH">Item Mismatch or Wrong Item Handed Over</option>
            <option value="ITEM_DAMAGED">Item Damaged during Transit</option>
            <option value="UNAUTHORIZED_THIRD_PARTY">Unauthorized Pickup / Invalid Party</option>
            <option value="OTHER">Other Platform Policy Violation</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold text-[#1F1720] uppercase mb-1">
            Detailed Explanation *
          </label>
          <textarea
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Please provide full timeline, location details, and what happened during the handoff attempt..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E4EC] text-xs bg-white"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-[#1F1720] uppercase mb-1">
            Link to Evidence / References (Optional)
          </label>
          <input
            type="text"
            value={evidence}
            onChange={(e) => setEvidence(e.target.value)}
            placeholder="e.g. Chat message timestamps or uploaded drive evidence link"
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E4EC] text-xs bg-white"
          />
        </div>

        {errorMsg && (
          <div className="p-3 rounded-xl bg-rose-50 text-rose-700 text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{errorMsg}</span>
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
            disabled={isSubmitting}
            className="px-5 py-2 rounded-xl bg-gradient-to-r from-rose-600 to-red-700 hover:from-rose-700 hover:to-red-800 text-white text-xs font-bold shadow-md flex items-center gap-2 disabled:opacity-50"
          >
            {isSubmitting ? (
              <span>Submitting Dispute...</span>
            ) : (
              <>
                <Send className="w-4 h-4" />
                <span>Submit Official Dispute</span>
              </>
            )}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default DisputeModal;
