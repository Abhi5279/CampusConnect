import React from 'react';
import { ShieldCheck, Lock } from 'lucide-react';

const PrivacyNotice = ({ variant = 'banner', className = '' }) => {
  if (variant === 'compact') {
    return (
      <div className={`flex items-center gap-1.5 text-xs text-[#6B6470] bg-[#FAF9FB] px-2.5 py-1 rounded-md border border-[#E8E4EC] ${className}`}>
        <Lock className="w-3.5 h-3.5 text-[#7C3AED]" />
        <span>Exact pickup info hidden until a verified helper accepts.</span>
      </div>
    );
  }

  return (
    <div className={`p-3.5 bg-gradient-to-r from-[#EDE9FE]/50 to-white rounded-xl border border-[#7C3AED]/20 flex items-start gap-3 ${className}`}>
      <div className="p-2 bg-[#7C3AED]/10 text-[#7C3AED] rounded-lg shrink-0 mt-0.5">
        <ShieldCheck className="w-5 h-5" />
      </div>
      <div>
        <h4 className="text-xs font-bold text-[#6D1A36] uppercase tracking-wider">Privacy & Progressive Disclosure Guaranteed</h4>
        <p className="text-xs text-[#6B6470] mt-0.5 leading-relaxed">
          Your exact room number, contact info, and private instructions remain encrypted and hidden from public view. They are revealed strictly to the assigned helper once they accept your request.
        </p>
      </div>
    </div>
  );
};

export default PrivacyNotice;
