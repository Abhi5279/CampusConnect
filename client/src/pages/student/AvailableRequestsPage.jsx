import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import RequestCard from '../../components/requests/RequestCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { Filter, Search, RefreshCw } from 'lucide-react';

const AvailableRequestsPage = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    category: '',
    urgency: '',
    riskLevel: '',
  });

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.category) params.append('category', filters.category);
      if (filters.urgency) params.append('urgency', filters.urgency);
      if (filters.riskLevel) params.append('riskLevel', filters.riskLevel);

      const res = await api.get(`/requests?${params.toString()}`);
      if (res.data.success) {
        setRequests(res.data.requests);
      }
    } catch (err) {
      console.error('Failed to fetch requests:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, [filters]);

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-[#6D1A36]">
          Public Assistance Board
        </h1>
        <p className="text-xs text-[#6B6470]">
          Filter and accept active requests posted by verified campus students.
        </p>
      </div>

      {/* Filter Toolbar */}
      <div className="glass-card p-4 border border-[#E8E4EC] flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#6D1A36]">
            <Filter className="w-4 h-4 text-[#7C3AED]" />
            <span>Filters:</span>
          </div>

          <select
            name="category"
            value={filters.category}
            onChange={handleFilterChange}
            className="px-3 py-1.5 rounded-lg border border-[#E8E4EC] text-xs bg-white text-[#1F1720]"
          >
            <option value="">All Categories</option>
            <option value="electronics">Electronics</option>
            <option value="academics">Academics</option>
            <option value="personal_belongings">Personal Belongings</option>
            <option value="general">General</option>
          </select>

          <select
            name="urgency"
            value={filters.urgency}
            onChange={handleFilterChange}
            className="px-3 py-1.5 rounded-lg border border-[#E8E4EC] text-xs bg-white text-[#1F1720]"
          >
            <option value="">All Urgencies</option>
            <option value="high">High Urgency</option>
            <option value="medium">Medium Urgency</option>
            <option value="low">Low Urgency</option>
          </select>

          <select
            name="riskLevel"
            value={filters.riskLevel}
            onChange={handleFilterChange}
            className="px-3 py-1.5 rounded-lg border border-[#E8E4EC] text-xs bg-white text-[#1F1720]"
          >
            <option value="">All Risk Levels</option>
            <option value="LOW">Low Risk</option>
            <option value="MEDIUM">Medium Risk</option>
            <option value="HIGH">High Risk</option>
          </select>
        </div>

        <button
          onClick={fetchRequests}
          className="px-3.5 py-1.5 rounded-lg bg-[#FAF9FB] hover:bg-[#EDE9FE] text-[#6D1A36] text-xs font-bold border border-[#E8E4EC] flex items-center gap-1.5 transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh</span>
        </button>
      </div>

      {/* Requests Grid */}
      {loading ? (
        <LoadingSpinner text="Searching active requests..." />
      ) : requests.length === 0 ? (
        <div className="glass-card p-12 text-center text-xs text-[#6B6470] space-y-2">
          <p className="font-bold text-sm text-[#1F1720]">No Matching Requests Found</p>
          <p>Try clearing filters or check back shortly as new requests arrive.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {requests.map((req) => (
            <RequestCard key={req._id || req.id} request={req} />
          ))}
        </div>
      )}
    </div>
  );
};

export default AvailableRequestsPage;
