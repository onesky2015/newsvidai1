import { useEffect, useRef, useState } from 'react';

interface ReCaptchaProps {
  onVerify: (token: string) => void;
  onExpired?: () => void;
  onError?: () => void;
  size?: 'compact' | 'normal';
  theme?: 'light' | 'dark';
  className?: string;
}

declare global {
  interface Window {
    grecaptcha: any;
    onRecaptchaLoad: () => void;
  }
}

export default function ReCaptcha({ 
  onVerify, 
  onExpired, 
  onError, 
  size = 'normal', 
  theme = 'light',
  className = ''
}: ReCaptchaProps) {
  const recaptchaRef = useRef<HTMLDivElement>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [widgetId, setWidgetId] = useState<number | null>(null);

  useEffect(() => {
    // Load reCAPTCHA script if not already loaded
    if (!window.grecaptcha) {
      const script = document.createElement('script');
      script.src = 'https://www.google.com/recaptcha/api.js?onload=onRecaptchaLoad&render=explicit';
      script.async = true;
      script.defer = true;
      
      window.onRecaptchaLoad = () => {
        setIsLoaded(true);
      };
      
      document.head.appendChild(script);
    } else {
      setIsLoaded(true);
    }

    return () => {
      // Cleanup
      if (widgetId !== null && window.grecaptcha) {
        try {
          window.grecaptcha.reset(widgetId);
        } catch (e) {
          console.warn('Failed to reset reCAPTCHA:', e);
        }
      }
    };
  }, []);

  useEffect(() => {
    if (isLoaded && recaptchaRef.current && !widgetId) {
      try {
        const id = window.grecaptcha.render(recaptchaRef.current, {
          sitekey: '6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI', // Test key - replace with real key in production
          callback: onVerify,
          'expired-callback': onExpired,
          'error-callback': onError,
          size,
          theme
        });
        setWidgetId(id);
      } catch (error) {
        console.error('Failed to render reCAPTCHA:', error);
        if (onError) onError();
      }
    }
  }, [isLoaded, onVerify, onExpired, onError, size, theme, widgetId]);

  const reset = () => {
    if (widgetId !== null && window.grecaptcha) {
      try {
        window.grecaptcha.reset(widgetId);
      } catch (e) {
        console.warn('Failed to reset reCAPTCHA:', e);
      }
    }
  };

  const execute = () => {
    if (widgetId !== null && window.grecaptcha) {
      try {
        return window.grecaptcha.execute(widgetId);
      } catch (e) {
        console.warn('Failed to execute reCAPTCHA:', e);
      }
    }
  };

  // Expose methods via ref
  useEffect(() => {
    if (recaptchaRef.current) {
      (recaptchaRef.current as any).reset = reset;
      (recaptchaRef.current as any).execute = execute;
    }
  }, [widgetId]);

  return (
    <div className={`flex justify-center ${className}`}>
      <div ref={recaptchaRef} />
      {!isLoaded && (
        <div className="w-[304px] h-[78px] bg-slate-100 rounded border-2 border-slate-200 flex items-center justify-center">
          <div className="text-slate-500 text-sm">Loading reCAPTCHA...</div>
        </div>
      )}
    </div>
  );
}

// Hook for easier use
export function useReCaptcha() {
  const [token, setToken] = useState<string | null>(null);
  const [isVerified, setIsVerified] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleVerify = (verificationToken: string) => {
    setToken(verificationToken);
    setIsVerified(true);
    setError(null);
  };

  const handleExpired = () => {
    setToken(null);
    setIsVerified(false);
    setError('reCAPTCHA expired. Please verify again.');
  };

  const handleError = () => {
    setToken(null);
    setIsVerified(false);
    setError('reCAPTCHA verification failed. Please try again.');
  };

  const reset = () => {
    setToken(null);
    setIsVerified(false);
    setError(null);
  };

  return {
    token,
    isVerified,
    error,
    handleVerify,
    handleExpired,
    handleError,
    reset
  };
}
