import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { Activity, RefreshCw } from 'lucide-react';

const AuditLogsPage = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterAction, setFilterAction] = useState('');

  const fetchAuditLogs = async () => {
    setLoading(true);
    try {
      const url = filterAction ? `/admin/audit-logs?action=${filterAction}` : '/admin/audit-logs';
      const res = await api.get(url);
      if (res.data.success) {
        setLogs(res.data.logs);
      }
    } catch (err) {
      console.error('Failed to load audit logs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAuditLogs();
  }, [filterAction]);

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-[#6D1A36]">
            System Audit Trail Logs
          </h1>
          <p className="text-xs text-[#6B6470]">
            Immutable record of all request analyses, creations, acceptances, OTP verifications, and approvals.
          </p>
        </div>

        <button
          onClick={fetchAuditLogs}
          className="px-3.5 py-1.5 rounded-lg bg-[#FAF9FB] hover:bg-[#EDE9FE] text-[#6D1A36] text-xs font-bold border border-[#E8E4EC] flex items-center gap-1.5 self-start sm:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Logs</span>
        </button>
      </div>

      {/* Filter */}
      <div className="glass-card p-4 border border-[#E8E4EC] flex items-center gap-3">
        <span className="text-xs font-bold text-[#6D1A36]">Filter Action:</span>
        <select
          value={filterAction}
          onChange={(e) => setFilterAction(e.target.value)}
          className="px-3 py-1.5 rounded-lg border border-[#E8E4EC] text-xs bg-white"
        >
          <option value="">All Audit Actions</option>
          <option value="REQUEST_ANALYZED">REQUEST_ANALYZED (Stateless AI)</option>
          <option value="REQUEST_CREATED">REQUEST_CREATED</option>
          <option value="REQUEST_ACCEPTED">REQUEST_ACCEPTED</option>
          <option value="PRIVATE_INFO_REVEALED">PRIVATE_INFO_REVEALED</option>
          <option value="OTP_GENERATED">OTP_GENERATED</option>
          <option value="OTP_VERIFIED">OTP_VERIFIED</option>
          <option value="OTP_FAILED">OTP_FAILED</option>
          <option value="REQUEST_COMPLETED">REQUEST_COMPLETED</option>
          <option value="DISPUTE_RAISED">DISPUTE_RAISED</option>
          <option value="STUDENT_APPROVED">STUDENT_APPROVED</option>
        </select>
      </div>

      {loading ? (
        <LoadingSpinner text="Fetching audit trail..." />
      ) : (
        <div className="glass-card overflow-hidden border border-[#E8E4EC]">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAF9FB] border-b border-[#E8E4EC] text-[#6D1A36] uppercase font-bold text-[10px]">
              <tr>
                <th className="p-4">Timestamp</th>
                <th className="p-4">Action Event</th>
                <th className="p-4">User</th>
                <th className="p-4">Request ID</th>
                <th className="p-4">Metadata</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E4EC]">
              {logs.map((l) => (
                <tr key={l._id} className="hover:bg-[#FAF9FB]">
                  <td className="p-4 text-[#6B6470] font-mono text-[10px]">
                    {new Date(l.createdAt).toLocaleString()}
                  </td>
                  <td className="p-4">
                    <span className="font-mono text-xs font-bold text-[#7C3AED] bg-[#EDE9FE] px-2 py-0.5 rounded border border-[#7C3AED]/20">
                      {l.action}
                    </span>
                  </td>
                  <td className="p-4 font-bold text-[#1F1720]">
                    {l.userId?.name || 'System / Guest'}
                  </td>
                  <td className="p-4 font-mono text-[11px] text-[#6B6470]">
                    {l.requestId ? l.requestId.toString() : '—'}
                  </td>
                  <td className="p-4 font-mono text-[10px] text-[#6B6470]">
                    {JSON.stringify(l.metadata || {})}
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

export default AuditLogsPage;
