import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function GoogleAuthButton({ redirectTo = '/dashboard' }) {
  const { googleLogin } = useAuth();
  const navigate = useNavigate();
  const btnRef = useRef(null);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (!clientId || !window.google?.accounts?.id) {
      setUnavailable(true);
      return;
    }

    window.google.accounts.id.initialize({
      client_id: clientId,
      callback: async ({ credential }) => {
        try {
          await googleLogin(credential);
          navigate(redirectTo, { replace: true });
        } catch {}
      },
    });

    window.google.accounts.id.renderButton(btnRef.current, {
      theme: 'filled_black',
      size: 'large',
      width: 400,
      text: 'continue_with',
      shape: 'rectangular',
    });
  }, [googleLogin, navigate, redirectTo]);

  if (unavailable) return null;

  return (
    <div className="w-full flex justify-center">
      <div ref={btnRef} />
    </div>
  );
}
