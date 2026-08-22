import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Modal from '../../components/common/Modal';
import { AlertOctagon, CheckCircle2, Gavel, FileText } from 'lucide-react';

const DisputesPage = () => {
  const [disputes, setDisputes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDispute, setSelectedDispute] = useState(null);
  const [resolutionStatus, setResolutionStatus] = useState('RESOLVED_HELPER_FAVOR');
  const [adminDecision, setAdminDecision] = useState('');
  const [adminNotes, setAdminNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchDisputes = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/disputes');
      if (res.data.success) {
        setDisputes(res.data.disputes);
      }
    } catch (err) {
      console.error('Failed to load disputes:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDisputes();
  }, []);

  const handleResolve = async (e) => {
    e.preventDefault();
    if (!selectedDispute) return;

    setIsSubmitting(true);
    try {
      const res = await api.patch(`/admin/disputes/${selectedDispute._id}/resolve`, {
        status: resolutionStatus,
        adminDecision,
        adminNotes,
      });

      if (res.data.success) {
        setSelectedDispute(null);
        fetchDisputes();
      }
    } catch (err) {
      console.error('Failed to resolve dispute:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-[#6D1A36]">
          Dispute Resolution Center
        </h1>
        <p className="text-xs text-[#6B6470]">
          Review reported item handoff disputes, evaluate evidence, and issue administrative resolutions.
        </p>
      </div>

      {loading ? (
        <LoadingSpinner text="Loading disputes..." />
      ) : disputes.length === 0 ? (
        <div className="glass-card p-12 text-center text-xs text-[#6B6470] space-y-2">
          <AlertOctagon className="w-10 h-10 text-emerald-600 mx-auto opacity-50" />
          <p className="font-bold text-sm text-[#1F1720]">No Active Disputes</p>
          <p>There are currently no open disputes reported by students.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {disputes.map((d) => (
            <div key={d._id} className="glass-card p-5 border border-[#E8E4EC] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E8E4EC] pb-3">
                <div className="flex items-center gap-2">
                  <StatusBadge status={d.status} />
                  <span className="font-bold text-xs text-[#6D1A36]">Reason: {d.reason}</span>
                </div>
                <span className="text-[10px] text-[#6B6470]">
                  Filed: {new Date(d.createdAt).toLocaleString()}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div>
                  <span className="text-[10px] text-[#6B6470] font-bold uppercase block">Raised By</span>
                  <span className="font-bold text-[#1F1720]">{d.raisedBy?.name || 'Student'}</span>
                  <span className="text-[10px] text-[#6B6470] block">{d.raisedBy?.email}</span>
                </div>

                <div>
                  <span className="text-[10px] text-[#6B6470] font-bold uppercase block">Associated Request</span>
                  <span className="font-semibold text-[#1F1720]">{d.requestId?.shortDescription || 'Request'}</span>
                  <span className="text-[10px] text-[#6D1A36] block">Category: {d.requestId?.itemCategory}</span>
                </div>

                <div>
                  <span className="text-[10px] text-[#6B6470] font-bold uppercase block">Description</span>
                  <span className="text-[#1F1720] block line-clamp-2">{d.description}</span>
                </div>
              </div>

              {d.status === 'OPEN' && (
                <div className="pt-3 border-t border-[#E8E4EC] flex justify-end">
                  <button
                    onClick={() => {
                      setSelectedDispute(d);
                      setAdminDecision(`Resolved dispute as ${resolutionStatus}`);
                    }}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#6D1A36] to-[#4A1025] text-white font-bold text-xs flex items-center gap-1.5 shadow-sm"
                  >
                    <Gavel className="w-4 h-4" />
                    <span>Adjudicate Dispute</span>
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Adjudication Modal */}
      {selectedDispute && (
        <Modal
          isOpen={!!selectedDispute}
          onClose={() => setSelectedDispute(null)}
          title="Adjudicate Official Dispute"
        >
          <form onSubmit={handleResolve} className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-[#1F1720] uppercase mb-1">
                Resolution Verdict *
              </label>
              <select
                value={resolutionStatus}
                onChange={(e) => setResolutionStatus(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E4EC] bg-white text-xs"
              >
                <option value="RESOLVED_HELPER_FAVOR">Resolve in Helper's Favor (Mark Completed & Award Points)</option>
                <option value="RESOLVED_REQUESTER_FAVOR">Resolve in Requester's Favor (Mark Cancelled)</option>
                <option value="DISMISSED">Dismiss Dispute (No penalty)</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-[#1F1720] uppercase mb-1">
                Official Admin Decision Summary *
              </label>
              <input
                type="text"
                value={adminDecision}
                onChange={(e) => setAdminDecision(e.target.value)}
                placeholder="e.g. Verified valid handoff photo; points credited to helper."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E4EC] bg-white text-xs"
                required
              />
            </div>

            <div>
              <label className="block font-bold text-[#1F1720] uppercase mb-1">
                Internal Admin Audit Notes
              </label>
              <textarea
                rows={3}
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                placeholder="Internal notes for audit log..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E4EC] bg-white text-xs"
              />
            </div>

            <div className="pt-3 border-t border-[#E8E4EC] flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setSelectedDispute(null)}
                className="px-4 py-2 rounded-xl border border-[#E8E4EC] text-[#6B6470] font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-5 py-2 rounded-xl bg-[#6D1A36] text-white font-bold flex items-center gap-1.5"
              >
                <Gavel className="w-4 h-4" />
                <span>Confirm Resolution</span>
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default DisputesPage;
