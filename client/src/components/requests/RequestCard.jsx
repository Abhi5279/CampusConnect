import React from 'react';
import { Link } from 'react-router-dom';
import StatusBadge from '../common/StatusBadge';
import { MapPin, Navigation, Award, Clock, ArrowRight, ShieldAlert, Sparkles } from 'lucide-react';

const RequestCard = ({ request, showActions = true }) => {
  const isAiSource = request.source === 'AI_GENERATED' || request.source === 'AI_EDITED';

  return (
    <div className="glass-card p-5 glass-card-hover border border-[#E8E4EC] flex flex-col justify-between h-full group">
      <div>
        {/* Top Header Bar */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <StatusBadge status={request.status} />
            <StatusBadge status={request.urgency} />
            {isAiSource && (
              <span className="flex items-center gap-1 text-[10px] font-semibold bg-[#EDE9FE] text-[#7C3AED] px-2 py-0.5 rounded-full border border-[#7C3AED]/20">
                <Sparkles className="w-3 h-3" />
                AI Pre-filled
              </span>
            )}
          </div>

          {/* Reward Badge */}
          {request.reward > 0 ? (
            <div className="flex items-center gap-1 text-xs font-bold text-[#6D1A36] bg-[#FAF9FB] px-2.5 py-1 rounded-lg border border-[#E8E4EC]">
              <span>₹{request.reward} Reward</span>
            </div>
          ) : (
            <span className="text-[11px] text-[#6B6470] font-medium">Volunteer</span>
          )}
        </div>

        {/* Title / Description */}
        <h3 className="font-heading text-sm font-bold text-[#1F1720] group-hover:text-[#6D1A36] transition-colors line-clamp-2 mb-2">
          {request.shortDescription || `${request.itemCategory} handoff request`}
        </h3>

        {/* Category & Item Type info */}
        <div className="text-xs text-[#6B6470] mb-4 flex items-center gap-2">
          <span className="font-semibold text-[#6D1A36] capitalize">{request.itemCategory}</span>
          <span>•</span>
          <span className="truncate">{request.itemType}</span>
        </div>

        {/* Route Locations (Public Only) */}
        <div className="space-y-2 bg-[#FAF9FB] p-3 rounded-xl border border-[#E8E4EC] text-xs mb-4">
          <div className="flex items-center gap-2 text-[#6B6470]">
            <MapPin className="w-4 h-4 text-[#6D1A36] shrink-0" />
            <span className="font-semibold text-[#1F1720]">From (Zone):</span>
            <span className="truncate">{request.pickupZone || request.publicInformation?.pickupZone}</span>
          </div>

          <div className="flex items-center gap-2 text-[#6B6470]">
            <Navigation className="w-4 h-4 text-[#7C3AED] shrink-0" />
            <span className="font-semibold text-[#1F1720]">To:</span>
            <span className="truncate">{request.destination || request.publicInformation?.destination}</span>
          </div>
        </div>
      </div>

      {/* Card Footer */}
      <div>
        <div className="pt-3 border-t border-[#E8E4EC] flex items-center justify-between text-xs">
          {/* Requester Profile Summary */}
          {request.requester ? (
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-[#EDE9FE] text-[#7C3AED] flex items-center justify-center font-bold text-[10px]">
                {request.requester.name ? request.requester.name.charAt(0).toUpperCase() : 'U'}
              </div>
              <div>
                <span className="font-semibold text-[#1F1720] block text-[11px] leading-tight">
                  {request.requester.name}
                </span>
                <span className="text-[10px] text-emerald-600 font-semibold block">
                  {request.requester.reliabilityScore || 100}% Reliability
                </span>
              </div>
            </div>
          ) : (
            <span className="text-[11px] text-[#6B6470]">Campus Student</span>
          )}

          {/* Action Link */}
          {showActions && (
            <Link
              to={`/requests/${request._id || request.id}`}
              className="px-3 py-1.5 rounded-lg bg-[#FAF9FB] hover:bg-[#EDE9FE] text-[#6D1A36] font-bold text-xs flex items-center gap-1 transition-colors border border-[#E8E4EC]"
            >
              <span>Details</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};

export default RequestCard;
