import React from 'react';

const statusStyles = {
  // Request Statuses
  OPEN: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  PENDING_ACCEPTANCE: 'bg-amber-100 text-amber-800 border-amber-300 font-semibold',
  ACCEPTED: 'bg-[#EDE9FE] text-[#7C3AED] border-[#7C3AED]/30',
  IN_PROGRESS: 'bg-amber-100 text-amber-800 border-amber-200',
  COMPLETED: 'bg-emerald-500 text-white border-emerald-600 font-semibold',
  DISPUTED: 'bg-rose-100 text-rose-800 border-rose-200',
  CANCELLED: 'bg-gray-100 text-gray-600 border-gray-200',
  EXPIRED: 'bg-gray-200 text-gray-500 border-gray-300',

  // Account Statuses
  PENDING_APPROVAL: 'bg-amber-100 text-amber-800 border-amber-300 animate-pulse',
  APPROVED: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  REJECTED: 'bg-rose-100 text-rose-800 border-rose-300',
  SUSPENDED: 'bg-gray-800 text-white border-gray-900',

  // Urgency
  low: 'bg-blue-50 text-blue-700 border-blue-200',
  medium: 'bg-amber-50 text-amber-700 border-amber-200',
  high: 'bg-rose-50 text-rose-700 border-rose-200 font-medium',

  // Risk Level
  LOW: 'bg-green-50 text-green-700 border-green-200',
  MEDIUM: 'bg-amber-50 text-amber-700 border-amber-200',
  HIGH: 'bg-rose-50 text-rose-700 border-rose-300 font-semibold',
};

const StatusBadge = ({ status, className = '' }) => {
  const style = statusStyles[status] || 'bg-gray-100 text-gray-700 border-gray-200';

  const formatText = (str) => {
    if (!str) return '';
    return str.replace(/_/g, ' ');
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${style} ${className}`}
    >
      {formatText(status)}
    </span>
  );
};

export default StatusBadge;
