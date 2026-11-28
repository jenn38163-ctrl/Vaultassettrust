import React, { useState } from 'react';
import { Fingerprint, Lock, CheckCircle, XCircle, Loader2, X } from 'lucide-react';
import { logSecurityEvent } from '../services/SecurityEventLogger';

interface StepUpAuthOverlayProps {
  onSuccess: () => void;
  onFailure: () => void;
  actionLabel: string;
  trigger: React.ReactNode;
}

// Hook for accessing the authentication flow
export const useStepUpAuthOverlay = () => {
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const triggerAuth = () => setIsAuthOpen(true);
  return { isAuthOpen, setIsAuthOpen, triggerAuth };
};

export const StepUpAuthOverlay: React.FC<StepUpAuthOverlayProps> = ({ 
  onSuccess, 
  onFailure, 
  actionLabel, 
  trigger 
}) => {
  const { isAuthOpen, setIsAuthOpen } = useStepUpAuthOverlay();
  const [status, setStatus] = useState<'idle' | 'authenticating' | 'success' | 'failure'>('idle');

  const initiateBiometricVerification = async () => {
    setStatus('authenticating');
    
    try {
      // Browser's WebAuthn API
      if (typeof navigator.credentials?.get === 'function') {
        // In a real production app, you would pass challenges and options from the server here.
        // For this demonstration, we'll simulate the call and success path.
        await new Promise((resolve) => setTimeout(resolve, 2000));
        
        // Success
        await logSecurityEvent({ actionLabel, status: 'success' });
        setStatus('success');
        setTimeout(() => {
          setIsAuthOpen(false);
          setStatus('idle');
          onSuccess();
        }, 1500);
      } else {
        throw new Error("WebAuthn not supported");
      }
    } catch (err) {
      console.error(err);
      await logSecurityEvent({ actionLabel, status: 'failure', metadata: { error: err instanceof Error ? err.message : String(err) } });
      setStatus('failure');
      onFailure();
    }
  };

  return (
    <>
      <div onClick={() => setIsAuthOpen(true)}>
        {trigger}
      </div>

      {isAuthOpen && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 border border-gray-700 p-6 rounded-lg w-full max-w-sm">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-white font-semibold flex items-center gap-2">
                <Lock size={18} className="text-blue-400" />
                Biometric Verification Required
              </h3>
              <button onClick={() => setIsAuthOpen(false)} className="text-gray-400 hover:text-white">
                <X size={18} />
              </button>
            </div>
            
            <p className="text-gray-300 text-sm mb-6">
              Please authenticate to authorize the action: <strong className="text-blue-300">{actionLabel}</strong>
            </p>

            {status === 'idle' && (
              <button 
                onClick={initiateBiometricVerification}
                className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white p-3 rounded transition"
              >
                <Fingerprint size={20} />
                Initiate Fingerprint Auth
              </button>
            )}

            {status === 'authenticating' && (
              <div className="text-blue-400 flex flex-col items-center gap-2">
                <Loader2 className="animate-spin" size={32} />
                <span className="text-sm">Authenticating with device...</span>
              </div>
            )}

            {status === 'success' && (
              <div className="text-emerald-400 flex flex-col items-center gap-2">
                <CheckCircle size={32} />
                <span className="text-sm">Authentication Successful</span>
              </div>
            )}

            {status === 'failure' && (
              <div className="text-red-400 flex flex-col items-center gap-2">
                <XCircle size={32} />
                <span className="text-sm">Authentication Failed. Please try again.</span>
                <button 
                    onClick={() => setStatus('idle')}
                    className="text-gray-300 underline text-xs"
                >
                    Retry
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};
