import React, { useEffect, useRef, useState } from 'react';
import { apiFetch } from '../utils/api';
import { User } from '../contexts/AuthContext';

interface Props {
  onSuccess?: (user: User) => void;
  disabled?: boolean;
}

const GoogleSignInButton: React.FC<Props> = ({ onSuccess, disabled }) => {
  const buttonRef = useRef<HTMLDivElement>(null);
  const initializedRef = useRef(false);
  const [status, setStatus] = useState<'loading' | 'ready' | 'not-configured' | 'error'>('loading');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (disabled || initializedRef.current) return;

    const initButton = async () => {
      try {
        // Use frontend env var first, fall back to backend API
        let clientId: string | null = import.meta.env.VITE_GOOGLE_CLIENT_ID || null;
        if (!clientId) {
          const resp = await apiFetch<{ clientId: string | null }>('/api/auth/google-client-id');
          clientId = resp?.data?.clientId ?? null;
        }
        
        if (!clientId) {
          console.log('Google OAuth not configured');
          setStatus('not-configured');
          return;
        }
        let attempts = 0;
        while (!(window as any).google?.accounts?.id && attempts < 20) {
          await new Promise(resolve => setTimeout(resolve, 100));
          attempts++;
        }

        const googleAccounts = (window as any).google?.accounts?.id;
        if (!googleAccounts) {
          console.warn('Google Sign-In script not loaded');
          setStatus('error');
          setError('Google Sign-In not available');
          return;
        }
        
        if (!buttonRef.current) {
          setStatus('error');
          return;
        }

        googleAccounts.initialize({
          client_id: clientId,
          callback: async (credentialResponse: any) => {
            if (!credentialResponse?.credential) {
              setError('No credential received from Google');
              return;
            }
            try {
              const result = await apiFetch<{ token: string; user: User }>('/api/auth/google', {
                method: 'POST',
                body: { idToken: credentialResponse.credential },
              });
              const { token, user } = result.data;
              if (!user) {
                setError('Login failed - no user data received');
                return;
              }
              localStorage.setItem('sads_token', token);
              localStorage.setItem('sads_user', JSON.stringify(user));
              onSuccess?.(user);
            } catch (err) {
              console.warn('Google button login failed:', err);
              setError(err instanceof Error ? err.message : 'Google sign-in failed');
            }
          },
        });

        googleAccounts.renderButton(buttonRef.current, {
          theme: 'outline',
          size: 'large',
          width: buttonRef.current.offsetWidth || 320,
          text: 'signin_with',
          shape: 'rectangular',
        });

        initializedRef.current = true;
        setStatus('ready');
      } catch (err) {
        console.log('Google OAuth error:', err instanceof Error ? err.message : err);
        setStatus('error');
        setError(err instanceof Error ? err.message : 'Failed to initialize Google Sign-In');
      }
    };

    initButton();
  }, [disabled, onSuccess]);

  // Show loading state
  if (status === 'loading') {
    return (
      <div className="w-full flex items-center justify-center py-3 px-4 border border-gray-300 rounded-xl bg-white">
        <svg className="animate-spin h-5 w-5 text-gray-400 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <span className="text-gray-500 text-sm">Loading Google Sign-In...</span>
      </div>
    );
  }

  // Show not configured message
  if (status === 'not-configured') {
    return (
      <div className="w-full flex items-center justify-center py-3 px-4 border border-gray-200 rounded-xl bg-gray-50">
        <svg className="h-5 w-5 text-gray-400 mr-2" viewBox="0 0 24 24">
          <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
          <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
          <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
          <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
        </svg>
        <span className="text-gray-500 text-sm">Google Sign-In not configured</span>
      </div>
    );
  }

  // Show error state
  if (status === 'error' && error) {
    return (
      <div className="w-full text-center">
        <div className="flex items-center justify-center py-3 px-4 border border-red-200 rounded-xl bg-red-50">
          <span className="text-red-600 text-sm">{error}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      <div ref={buttonRef} className="flex justify-center" />
      {error && <p className="text-red-600 text-center text-sm mt-2">{error}</p>}
    </div>
  );
};

export default GoogleSignInButton;
