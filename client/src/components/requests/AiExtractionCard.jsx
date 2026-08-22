import React from 'react';
import { Sparkles, MapPin, Navigation, Tag, DollarSign, Clock, ShieldAlert, CheckCircle2 } from 'lucide-react';

const AiExtractionCard = ({ data, compact = false }) => {
  if (!data) return null;

  const {
    itemCategory,
    itemType,
    pickupZone,
    exactPickupLocation,
    destination,
    reward,
    urgency,
    riskLevel,
    shortDescription,
  } = data;

  const urgencyColors = {
    low: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    medium: 'bg-amber-100 text-amber-800 border-amber-300',
    high: 'bg-rose-100 text-rose-800 border-rose-300 shadow-sm',
  };

  const riskColors = {
    LOW: 'bg-blue-50 text-blue-700 border-blue-200',
    MEDIUM: 'bg-orange-50 text-orange-700 border-orange-200',
    HIGH: 'bg-purple-50 text-purple-700 border-purple-200',
  };

  return (
    <div className="rounded-2xl bg-gradient-to-br from-[#FAF5FF] via-[#F5F3FF] to-white border border-[#7C3AED]/30 p-5 shadow-sm space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#7C3AED]/20 pb-3">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-[#7C3AED] text-white shadow-xs">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h4 className="font-heading text-xs font-bold text-[#6D1A36] uppercase tracking-wider">
              Gemini AI Structured Request Data
            </h4>
            <p className="text-[10px] text-[#6B6470]">
              Automatically parsed and mapped into smart form parameters
            </p>
          </div>
        </div>

        <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-[#EDE9FE] text-[#7C3AED] border border-[#7C3AED]/30 flex items-center gap-1">
          <CheckCircle2 className="w-3 h-3" />
          Verified AI Extraction
        </span>
      </div>

      {/* Grid of Key-Value Visual Badges */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
        {/* Category & Type */}
        <div className="p-3 rounded-xl bg-white border border-[#E8E4EC] space-y-1">
          <div className="flex items-center gap-1.5 text-[#6B6470] font-semibold text-[10px] uppercase">
            <Tag className="w-3.5 h-3.5 text-[#7C3AED]" />
            <span>Category & Item</span>
          </div>
          <p className="font-bold text-[#1F1720] capitalize">
            {itemCategory || 'General'}
          </p>
          {itemType && (
            <p className="text-[11px] text-[#6D1A36] font-medium">
              {itemType}
            </p>
          )}
        </div>

        {/* Pickup Zone & Exact Location */}
        <div className="p-3 rounded-xl bg-white border border-[#E8E4EC] space-y-1">
          <div className="flex items-center gap-1.5 text-[#6B6470] font-semibold text-[10px] uppercase">
            <MapPin className="w-3.5 h-3.5 text-[#6D1A36]" />
            <span>Pickup Details</span>
          </div>
          <p className="font-bold text-[#1F1720]">
            {pickupZone || 'Specified Zone'}
          </p>
          {exactPickupLocation && (
            <p className="text-[10px] text-[#7C3AED] font-semibold flex items-center gap-1">
              <span>Exact: {exactPickupLocation}</span>
            </p>
          )}
        </div>

        {/* Destination */}
        <div className="p-3 rounded-xl bg-white border border-[#E8E4EC] space-y-1">
          <div className="flex items-center gap-1.5 text-[#6B6470] font-semibold text-[10px] uppercase">
            <Navigation className="w-3.5 h-3.5 text-emerald-600" />
            <span>Destination</span>
          </div>
          <p className="font-bold text-[#1F1720]">
            {destination || 'Campus Destination'}
          </p>
        </div>

        {/* Reward */}
        <div className="p-3 rounded-xl bg-white border border-[#E8E4EC] space-y-1">
          <div className="flex items-center gap-1.5 text-[#6B6470] font-semibold text-[10px] uppercase">
            <DollarSign className="w-3.5 h-3.5 text-amber-600" />
            <span>Offered Reward</span>
          </div>
          <p className="font-extrabold text-[#6D1A36] text-sm">
            ₹{reward !== undefined && reward !== null ? reward : 0}
          </p>
        </div>

        {/* Urgency */}
        <div className="p-3 rounded-xl bg-white border border-[#E8E4EC] space-y-1">
          <div className="flex items-center gap-1.5 text-[#6B6470] font-semibold text-[10px] uppercase">
            <Clock className="w-3.5 h-3.5 text-rose-600" />
            <span>Urgency Level</span>
          </div>
          <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-md border uppercase ${urgencyColors[urgency] || urgencyColors.medium}`}>
            {urgency || 'medium'}
          </span>
        </div>

        {/* Risk Level */}
        <div className="p-3 rounded-xl bg-white border border-[#E8E4EC] space-y-1">
          <div className="flex items-center gap-1.5 text-[#6B6470] font-semibold text-[10px] uppercase">
            <ShieldAlert className="w-3.5 h-3.5 text-purple-600" />
            <span>Risk Assessment</span>
          </div>
          <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-md border ${riskColors[riskLevel] || riskColors.LOW}`}>
            {riskLevel || 'LOW'}
          </span>
        </div>
      </div>

      {/* Short Summary */}
      {shortDescription && (
        <div className="p-3 rounded-xl bg-white/80 border border-[#E8E4EC] text-xs">
          <span className="text-[10px] font-bold text-[#6B6470] uppercase block mb-0.5">
            Suggested Request Summary:
          </span>
          <p className="text-[#1F1720] font-medium leading-relaxed">
            "{shortDescription}"
          </p>
        </div>
      )}
    </div>
  );
};

export default AiExtractionCard;
