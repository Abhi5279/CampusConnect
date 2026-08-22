import React, { useState, useEffect } from 'react';
import { Smartphone, Download, X, CheckCircle, Share } from 'lucide-react';

const PWAInstallPrompt = () => {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showPrompt, setShowPrompt] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    // Check if app is already running in standalone mode (already installed)
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone;
    if (isStandalone) {
      setInstalled(true);
      return;
    }

    // Detect iOS
    const userAgent = window.navigator.userAgent.toLowerCase();
    const iosDevice = /iphone|ipad|ipod/.test(userAgent);
    setIsIOS(iosDevice);

    // Listen for Chrome/Android/Desktop install prompt
    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowPrompt(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    // Check if dismissed previously within 24 hours
    const lastDismissed = localStorage.getItem('cc_pwa_prompt_dismissed');
    if (lastDismissed) {
      const hoursPassed = (new Date().getTime() - parseInt(lastDismissed, 10)) / (1000 * 60 * 60);
      if (hoursPassed < 24) {
        setShowPrompt(false);
      }
    } else if (iosDevice) {
      // Show iOS prompt after delay if not standalone
      const timer = setTimeout(() => setShowPrompt(true), 3000);
      return () => clearTimeout(timer);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setInstalled(true);
      setShowPrompt(false);
    }
    setDeferredPrompt(null);
  };

  const handleDismiss = () => {
    setShowPrompt(false);
    localStorage.setItem('cc_pwa_prompt_dismissed', new Date().getTime().toString());
  };

  if (!showPrompt || installed) return null;

  return (
    <div className="fixed bottom-4 right-4 left-4 md:left-auto md:max-w-md z-50 animate-bounce-short">
      <div className="bg-gradient-to-r from-[#028090] to-[#014F56] text-white p-4 rounded-2xl shadow-2xl border border-white/20 backdrop-blur-md flex flex-col gap-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center p-2 border border-white/20 shadow-inner shrink-0">
              <img src="/favicon.svg" alt="CampusConnect Icon" className="w-full h-full object-contain" />
            </div>
            <div>
              <h4 className="font-outfit font-bold text-base text-white flex items-center gap-1.5">
                Install CampusConnect App
              </h4>
              <p className="text-xs text-white/80 leading-relaxed">
                Add to your Home Screen for faster access & instant mobile notifications!
              </p>
            </div>
          </div>
          <button
            onClick={handleDismiss}
            className="text-white/60 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {isIOS ? (
          <div className="bg-white/10 rounded-xl p-2.5 text-xs text-white/90 flex items-center gap-2 border border-white/10">
            <Share className="w-4 h-4 text-emerald-300 shrink-0" />
            <span>Tap the <strong>Share</strong> icon below, then select <strong>'Add to Home Screen'</strong>.</span>
          </div>
        ) : (
          <div className="flex gap-2 justify-end pt-1">
            <button
              onClick={handleDismiss}
              className="px-3 py-1.5 text-xs text-white/80 hover:text-white transition-colors"
            >
              Maybe Later
            </button>
            <button
              onClick={handleInstallClick}
              className="px-4 py-2 bg-[#02C39A] hover:bg-[#00A884] text-[#012E33] font-outfit font-semibold text-xs rounded-xl shadow-md transition-all flex items-center gap-1.5 transform active:scale-95"
            >
              <Download className="w-4 h-4" />
              Add to Home Screen
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default PWAInstallPrompt;
