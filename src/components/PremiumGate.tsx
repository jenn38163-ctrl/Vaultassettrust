import React, { useState, useEffect } from 'react';
import { ShieldCheck, ShieldAlert, Sparkles, Check, Loader2 } from 'lucide-react';
import { checkEntitlementStatus, triggerMockBillingUpgrade, SubscriptionTier, SubscriptionData } from '../services/SubscriptionConfig';
import { motion, AnimatePresence } from 'motion/react';

interface PremiumGateProps {
  children: React.ReactNode;
  requiredTier?: SubscriptionTier;
  userId?: string;
  featureName?: string;
  fallbackMessage?: string;
}

export const PremiumGate: React.FC<PremiumGateProps> = ({
  children,
  requiredTier = 'PREMIUM',
  userId = 'jenn38163', // Default fiduciary user
  featureName = 'High-Value Financial Control Facility',
  fallbackMessage = 'This executive action requires a high-level security entitlement verified by Stripe/Paddle subscription services under NRS Chapter 164 guidelines.'
}) => {
  const [hasAccess, setHasAccess] = useState<boolean | null>(null);
  const [subscription, setSubscription] = useState<SubscriptionData | null>(null);
  const [loading, setLoading] = useState(true);
  const [upgrading, setUpgrading] = useState(false);

  const verifyEntitlement = async () => {
    setLoading(true);
    try {
      const result = await checkEntitlementStatus(userId, requiredTier as SubscriptionTier);
      setHasAccess(result.hasAccess);
      setSubscription(result.subscription);
    } catch (err) {
      console.error('[PREMIUM GATE] Entitlement check failed:', err);
      setHasAccess(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    verifyEntitlement();
  }, [userId, requiredTier]);

  const handleUpgrade = async () => {
    setUpgrading(true);
    try {
      const success = await triggerMockBillingUpgrade(userId, requiredTier as SubscriptionTier);
      if (success) {
        // Wait a small bit for Firestore propagation
        setTimeout(async () => {
          await verifyEntitlement();
          setUpgrading(false);
        }, 1000);
      } else {
        setUpgrading(false);
      }
    } catch (err) {
      console.error('[PREMIUM GATE] Mock upgrade failed:', err);
      setUpgrading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-12 px-6 border border-slate-100 rounded-2xl bg-white shadow-sm animate-pulse min-h-[250px]" id="premium-gate-loading">
        <Loader2 className="w-8 h-8 text-slate-400 animate-spin" />
        <p className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest mt-4">Verifying Security Entitlement...</p>
      </div>
    );
  }

  if (hasAccess) {
    return <>{children}</>;
  }

  return (
    <div className="relative border border-slate-200 rounded-3xl overflow-hidden bg-slate-50/50 p-1" id="premium-gate-container">
      {/* Blurred background preview of the children to entice user */}
      <div className="pointer-events-none select-none blur-[6px] opacity-25">
        {children}
      </div>

      {/* Elegant, gorgeous metallic overlay */}
      <div className="absolute inset-0 flex items-center justify-center p-6 bg-slate-900/90 backdrop-blur-sm transition-all duration-300">
        <div className="max-w-md w-full bg-slate-950/90 border border-slate-800/80 p-8 rounded-2xl shadow-2xl relative overflow-hidden text-center">
          {/* Decorative Shimmering Glow */}
          <div className="absolute -top-24 -left-24 w-48 h-48 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>
          <div className="absolute -bottom-24 -right-24 w-48 h-48 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>

          <div className="relative z-10 flex flex-col items-center">
            {/* Elegant Header with Sparkle Badge */}
            <div className="inline-flex items-center gap-1 px-2.5 py-1 bg-amber-500/10 border border-amber-500/20 rounded-full text-[8.5px] font-black uppercase tracking-widest text-amber-400 mb-6 shadow-inner">
              <Sparkles size={11} className="animate-pulse text-amber-300" />
              <span>{requiredTier} Level Entitlement Required</span>
            </div>

            <h3 className="text-sm font-black text-slate-100 uppercase tracking-tight italic font-sans flex items-center gap-2">
              <ShieldAlert size={16} className="text-amber-500" />
              {featureName}
            </h3>

            <p className="text-[10px] text-slate-400 uppercase tracking-widest font-mono mt-1">
              Active Tier: {subscription?.tier || 'NONE'} / Required: {requiredTier}
            </p>

            <div className="w-16 h-[1px] bg-slate-800 my-4"></div>

            <p className="text-[10.5px] leading-relaxed text-slate-400 font-medium px-2 mb-6">
              {fallbackMessage}
            </p>

            {/* Sandbox payment capabilities feature cards */}
            <div className="grid grid-cols-2 gap-2 w-full mb-6">
              <div className="flex items-center gap-2 px-3 py-2 bg-slate-900/50 border border-slate-800/40 rounded-lg text-left">
                <Check size={12} className="text-emerald-400 flex-shrink-0" />
                <span className="text-[8px] font-black text-slate-300 uppercase tracking-wider">SECURE WEBHOOK SYNC</span>
              </div>
              <div className="flex items-center gap-2 px-3 py-2 bg-slate-900/50 border border-slate-800/40 rounded-lg text-left">
                <Check size={12} className="text-emerald-400 flex-shrink-0" />
                <span className="text-[8px] font-black text-slate-300 uppercase tracking-wider">STRIPE / PADDLE V3</span>
              </div>
            </div>

            <button
              onClick={handleUpgrade}
              disabled={upgrading}
              className="w-full relative group overflow-hidden bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 text-[10px] font-black uppercase tracking-widest py-3 px-6 rounded-xl transition-all hover:scale-[1.02] shadow-lg disabled:opacity-50 flex items-center justify-center gap-2"
              id="mock-upgrade-btn"
            >
              {upgrading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Configuring Subscription Ledger...</span>
                </>
              ) : (
                <>
                  <ShieldCheck size={13} className="text-slate-950" />
                  <span>Activate Sovereign Fiduciary Premium Access</span>
                </>
              )}
              {/* Shimmer overlay effect */}
              <div className="absolute inset-0 w-1/2 h-full bg-white/10 skew-x-12 -translate-x-full group-hover:animate-shimmer pointer-events-none"></div>
            </button>
            
            <p className="text-[7.5px] font-bold text-slate-500 uppercase tracking-widest mt-3">
              Instant activation maps secure billing endpoints natively
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
