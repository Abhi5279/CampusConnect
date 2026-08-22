import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { Sparkles, Edit3, CheckCircle2, RefreshCw, Info, AlertTriangle, ArrowRight, ShieldCheck, FileText } from 'lucide-react';
import PrivacyNotice from '../common/PrivacyNotice';
import AiExtractionCard from './AiExtractionCard';

const HybridCreateRequestForm = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('AI'); // 'AI' or 'MANUAL'

  // AI Free-text input state
  const [freeTextPrompt, setFreeTextPrompt] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [rawAiOutput, setRawAiOutput] = useState(null);

  // Form State (Single editable form shared by both paths)
  const [formData, setFormData] = useState({
    itemCategory: 'academics',
    itemType: '',
    pickupZone: '',
    exactPickupLocation: '',
    destination: '',
    reward: 20,
    urgency: 'medium',
    riskLevel: 'LOW',
    shortDescription: '',
    personalInstructions: '',
    requesterContactInfo: '',
  });

  const [isFormModifiedAfterAi, setIsFormModifiedAfterAi] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [showJsonPreview, setShowJsonPreview] = useState(false);

  // Handle AI Analyze Request (Stateless POST /api/requests/analyze — NO DB WRITE)
  const handleAnalyze = async (e) => {
    e?.preventDefault();
    if (!freeTextPrompt.trim()) {
      setErrorMsg('Please describe your request in the text box before analyzing');
      return;
    }

    setIsAnalyzing(true);
    setErrorMsg('');

    try {
      const res = await api.post('/requests/analyze', { text: freeTextPrompt });
      if (res.data.success && res.data.data) {
        const ext = res.data.data;
        setRawAiOutput(ext);

        // Pre-fill editable form with AI extracted fields
        setFormData((prev) => ({
          ...prev,
          itemCategory: ext.itemCategory || prev.itemCategory || 'general',
          itemType: ext.itemType || prev.itemType || '',
          pickupZone: ext.pickupZone || prev.pickupZone || '',
          exactPickupLocation: ext.exactPickupLocation || prev.exactPickupLocation || '',
          destination: ext.destination || prev.destination || '',
          reward: ext.reward !== null && ext.reward !== undefined ? ext.reward : prev.reward,
          urgency: ext.urgency || prev.urgency || 'medium',
          riskLevel: ext.riskLevel || prev.riskLevel || 'LOW',
          shortDescription: ext.shortDescription || prev.shortDescription || freeTextPrompt.slice(0, 80),
        }));

        setIsFormModifiedAfterAi(false);
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to analyze text using Gemini AI');
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Handle Field Change (Tracks if user edits pre-filled AI values)
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (rawAiOutput) {
      setIsFormModifiedAfterAi(true);
    }
  };

  // Determine Source Flag
  const getSourceFlag = () => {
    if (activeTab === 'MANUAL' || !rawAiOutput) return 'MANUAL';
    return isFormModifiedAfterAi ? 'AI_EDITED' : 'AI_GENERATED';
  };

  // Final Submit Request (Single POST /api/requests endpoint that writes to DB)
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!formData.itemCategory || !formData.itemType || !formData.pickupZone || !formData.exactPickupLocation || !formData.destination) {
      setErrorMsg('Please complete all required fields (Category, Type, Pickup Zone, Exact Location, Destination)');
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = {
        ...formData,
        reward: Number(formData.reward) || 0,
        source: getSourceFlag(),
        rawAiExtraction: rawAiOutput,
      };

      const res = await api.post('/requests', payload);
      if (res.data.success) {
        navigate('/requests/my');
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to create request');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Top Banner explaining the Hybrid AI + Manual Flow */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-[#6D1A36]/10 via-[#4A1025]/5 to-[#7C3AED]/10 border border-[#6D1A36]/20">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-xl bg-[#6D1A36] text-white shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-heading text-sm font-bold text-[#6D1A36]">
              Hybrid Request Creation Workflow
            </h3>
            <p className="text-xs text-[#6B6470] mt-0.5 leading-relaxed">
              Describe your need in plain text or fill out the form manually.
              <strong className="text-[#1F1720]"> Important: The AI never auto-submits.</strong> It pre-fills the form below for you to review and edit before you choose to submit.
            </p>
          </div>
        </div>
      </div>

      {/* Entry Point Navigation Tabs */}
      <div className="flex p-1 bg-[#FAF9FB] border border-[#E8E4EC] rounded-xl">
        <button
          type="button"
          onClick={() => setActiveTab('AI')}
          className={`flex-1 py-2.5 px-4 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 ${
            activeTab === 'AI'
              ? 'bg-white text-[#6D1A36] shadow-sm border border-[#E8E4EC]'
              : 'text-[#6B6470] hover:text-[#6D1A36]'
          }`}
        >
          <Sparkles className="w-4 h-4 text-[#7C3AED]" />
          <span>Describe it (AI Prompt)</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('MANUAL')}
          className={`flex-1 py-2.5 px-4 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 ${
            activeTab === 'MANUAL'
              ? 'bg-white text-[#6D1A36] shadow-sm border border-[#E8E4EC]'
              : 'text-[#6B6470] hover:text-[#6D1A36]'
          }`}
        >
          <Edit3 className="w-4 h-4 text-[#6D1A36]" />
          <span>Fill Form (Manual Entry)</span>
        </button>
      </div>

      {/* AI Free-Text Entry Tab Area */}
      {activeTab === 'AI' && (
        <div className="glass-card p-6 border border-[#EDE9FE] bg-gradient-to-b from-white to-[#FAF9FB]">
          <label className="block text-xs font-bold text-[#1F1720] uppercase tracking-wider mb-2">
            Describe what you need in free text
          </label>
          <textarea
            rows={3}
            value={freeTextPrompt}
            onChange={(e) => setFreeTextPrompt(e.target.value)}
            placeholder="e.g. I forgot my laptop in Hostel A, Room 25, need it brought near the library by 4 PM, ₹30 reward, urgent..."
            className="w-full px-4 py-3 rounded-xl border border-[#E8E4EC] focus:border-[#7C3AED] focus:ring-2 focus:ring-[#7C3AED]/20 text-xs bg-white text-[#1F1720]"
          />

          <div className="mt-3 flex items-center justify-between">
            <span className="text-[11px] text-[#6B6470] flex items-center gap-1">
              <Info className="w-3.5 h-3.5 text-[#7C3AED]" />
              Parses location, reward & urgency into the form below without creating a DB entry.
            </span>

            <button
              type="button"
              onClick={handleAnalyze}
              disabled={isAnalyzing || !freeTextPrompt.trim()}
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#6D1A36] hover:from-[#6D28D9] hover:to-[#4A1025] text-white text-xs font-bold shadow-sm flex items-center gap-2 disabled:opacity-50 transition-all"
            >
              {isAnalyzing ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Extracting with Gemini...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Analyze & Pre-fill Form</span>
                </>
              )}
            </button>
          </div>

          {/* AI Extraction Audit & Visual Summary */}
          {rawAiOutput && (
            <div className="mt-4 p-3.5 rounded-xl bg-[#EDE9FE]/50 border border-[#7C3AED]/30 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 text-[#7C3AED] font-bold">
                <CheckCircle2 className="w-4 h-4" />
                <span>Form Pre-filled by Gemini AI</span>
                <span className="text-[10px] px-2 py-0.5 rounded-md bg-[#7C3AED] text-white uppercase tracking-wider font-semibold">
                  Source: {getSourceFlag()}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setShowJsonPreview(!showJsonPreview)}
                className="text-[11px] font-semibold text-[#6D1A36] underline hover:text-[#4A1025]"
              >
                {showJsonPreview ? 'Hide AI Details' : 'View AI Extraction Details'}
              </button>
            </div>
          )}

          {showJsonPreview && rawAiOutput && (
            <div className="mt-3">
              <AiExtractionCard data={rawAiOutput} />
            </div>
          )}
        </div>
      )}

      {/* ERROR MESSAGE DISPLAY */}
      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Main Single Editable Form Component */}
      <form onSubmit={handleSubmit} className="glass-card p-6 space-y-6">
        <div className="flex items-center justify-between border-b border-[#E8E4EC] pb-4">
          <div>
            <h3 className="font-heading text-base font-bold text-[#6D1A36]">
              Request Information Form
            </h3>
            <p className="text-xs text-[#6B6470]">
              Review and edit all parameters before submitting.
            </p>
          </div>

          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-[#FAF9FB] text-[#6D1A36] border border-[#E8E4EC]">
            Submission Source: <strong>{getSourceFlag()}</strong>
          </span>
        </div>

        {/* Section 1: Item & Category */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-[#1F1720] uppercase mb-1">
              Item Category *
            </label>
            <select
              name="itemCategory"
              value={formData.itemCategory}
              onChange={handleChange}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E4EC] focus:border-[#7C3AED] text-xs bg-white"
            >
              <option value="electronics">Electronics (Laptop, Phone, Charger)</option>
              <option value="academics">Academics (Books, Notes, Files, Pens)</option>
              <option value="personal_belongings">Personal Belongings (Bottle, Keys, Bag)</option>
              <option value="general">General Campus Request</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#1F1720] uppercase mb-1">
              Specific Item Type *
            </label>
            <input
              type="text"
              name="itemType"
              value={formData.itemType}
              onChange={handleChange}
              placeholder="e.g. Dell XPS Laptop, Blue Water Bottle, Scientific Calculator"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E4EC] focus:border-[#7C3AED] text-xs bg-white"
              required
            />
          </div>
        </div>

        {/* Section 2: Public vs Private Locations */}
        <div className="p-4 rounded-xl bg-[#FAF9FB] border border-[#E8E4EC] space-y-4">
          <h4 className="text-xs font-bold text-[#6D1A36] uppercase tracking-wider flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[#7C3AED]" />
            Location Parameters & Progressive Disclosure
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#1F1720] mb-1">
                General Pickup Zone (Public) *
              </label>
              <input
                type="text"
                name="pickupZone"
                value={formData.pickupZone}
                onChange={handleChange}
                placeholder="e.g. Hostel A, Science Block, Canteen Area"
                className="w-full px-3.5 py-2 rounded-xl border border-[#E8E4EC] text-xs bg-white"
                required
              />
              <span className="text-[10px] text-[#6B6470] mt-1 block">Visible on public request board</span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#6D1A36] mb-1 flex items-center justify-between">
                <span>Exact Pickup Location (Private) *</span>
                <span className="text-[10px] font-bold text-[#7C3AED] bg-[#EDE9FE] px-2 py-0.5 rounded">SEALED</span>
              </label>
              <input
                type="text"
                name="exactPickupLocation"
                value={formData.exactPickupLocation}
                onChange={handleChange}
                placeholder="e.g. Room 204, Desk 3 under window"
                className="w-full px-3.5 py-2 rounded-xl border border-[#7C3AED]/40 focus:border-[#7C3AED] text-xs bg-white"
                required
              />
              <span className="text-[10px] text-[#6B6470] mt-1 block">Hidden until helper accepts</span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1F1720] mb-1">
              Destination Location (Public) *
            </label>
            <input
              type="text"
              name="destination"
              value={formData.destination}
              onChange={handleChange}
              placeholder="e.g. Main Library 2nd Floor, Room 102"
              className="w-full px-3.5 py-2 rounded-xl border border-[#E8E4EC] text-xs bg-white"
              required
            />
          </div>
        </div>

        {/* Section 3: Reward, Urgency & Risk Level */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-[#1F1720] uppercase mb-1">
              Reward Offered (₹)
            </label>
            <input
              type="number"
              name="reward"
              value={formData.reward}
              onChange={handleChange}
              min="0"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E4EC] text-xs bg-white font-semibold text-[#6D1A36]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#1F1720] uppercase mb-1">
              Urgency Level
            </label>
            <select
              name="urgency"
              value={formData.urgency}
              onChange={handleChange}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E4EC] text-xs bg-white"
            >
              <option value="low">Low (Within 24 Hours)</option>
              <option value="medium">Medium (Within 4-6 Hours)</option>
              <option value="high">High (Urgent / Immediate)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#1F1720] uppercase mb-1">
              Risk Level
            </label>
            <select
              name="riskLevel"
              value={formData.riskLevel}
              onChange={handleChange}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E4EC] text-xs bg-white"
            >
              <option value="LOW">LOW (Notebook, Documents, Pen)</option>
              <option value="MEDIUM">MEDIUM (Calculator, Headphones, USB)</option>
              <option value="HIGH">HIGH (Laptop, Phone, Tablet)</option>
            </select>
          </div>
        </div>

        {/* Section 4: Short Description & Instructions */}
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#1F1720] uppercase mb-1">
              Short Summary (Public Board Title)
            </label>
            <input
              type="text"
              name="shortDescription"
              value={formData.shortDescription}
              onChange={handleChange}
              maxLength={100}
              placeholder="e.g. Laptop pickup from Hostel A to Library"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E4EC] text-xs bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#1F1720] uppercase mb-1 flex items-center justify-between">
              <span>Personal Instructions (Private)</span>
              <span className="text-[10px] text-[#7C3AED] bg-[#EDE9FE] px-2 py-0.5 rounded font-bold">SEALED</span>
            </label>
            <textarea
              rows={2}
              name="personalInstructions"
              value={formData.personalInstructions}
              onChange={handleChange}
              placeholder="e.g. Ask security guard at entrance for key, or call me upon reaching location"
              className="w-full px-3.5 py-2 rounded-xl border border-[#E8E4EC] text-xs bg-white"
            />
          </div>
        </div>

        {/* Privacy Banner */}
        <PrivacyNotice />

        {/* Action Buttons */}
        <div className="pt-4 border-t border-[#E8E4EC] flex items-center justify-between">
          {rawAiOutput && (
            <button
              type="button"
              onClick={handleAnalyze}
              className="text-xs font-bold text-[#7C3AED] hover:text-[#6D28D9] flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Re-run AI Extraction
            </button>
          )}

          <div className="flex items-center gap-3 ml-auto">
            <button
              type="button"
              onClick={() => navigate('/requests')}
              className="px-4 py-2.5 rounded-xl border border-[#E8E4EC] text-xs font-bold text-[#6B6470] hover:bg-[#FAF9FB]"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#6D1A36] to-[#4A1025] hover:from-[#8D2447] hover:to-[#6D1A36] text-white text-xs font-bold shadow-md hover:shadow-lg transition-all flex items-center gap-2 active:scale-95 disabled:opacity-50"
            >
              {isSubmitting ? (
                <span>Submitting Request...</span>
              ) : (
                <>
                  <span>Submit Assistance Request</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default HybridCreateRequestForm;
