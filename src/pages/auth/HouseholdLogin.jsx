import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Lock, Home, Sparkles, LogIn, AlertCircle } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

export const HouseholdLogin = () => {
  const { loginHousehold, isFirebaseConnected } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    const res = await loginHousehold(email, password);
    setIsSubmitting(false);

    if (res.success) {
      navigate('/');
    } else {
      setError(res.error || 'Failed to authenticate household.');
    }
  };

  const handleQuickDemoLogin = async () => {
    setIsSubmitting(true);
    await loginHousehold('household@novinna.family', 'familypassword');
    setIsSubmitting(false);
    navigate('/');
  };

  return (
    <div 
      className="min-vh-100 d-flex align-items-center justify-content-center p-3"
      style={{
        background: 'radial-gradient(circle at 50% 20%, #0D2042 0%, #07152F 60%, #050E20 100%)',
        color: '#FFFFFF',
      }}
    >
      <div 
        className="midnight-card p-4 p-md-5"
        style={{
          width: '100%',
          maxWidth: '460px',
          background: 'rgba(13, 32, 66, 0.95)',
          border: '1px solid rgba(57, 139, 255, 0.3)',
          borderRadius: '24px',
          boxShadow: '0 25px 60px rgba(0,0,0,0.8), 0 0 30px rgba(57,139,255,0.2)',
        }}
      >
        <div className="text-center mb-4">
          <div 
            className="d-inline-flex p-3 rounded-circle mb-3"
            style={{ background: 'rgba(57, 139, 255, 0.15)', border: '1px solid rgba(57, 139, 255, 0.4)' }}
          >
            <Home size={34} color="#398BFF" />
          </div>
          <h2 className="fw-bold mb-1 text-white">Novinna Household</h2>
          <p className="text-secondary small" style={{ color: '#9EB5D6' }}>
            Private Family Gaming Environment
          </p>

          <div className="d-inline-flex align-items-center gap-1 px-3 py-1 rounded-pill mt-1" style={{ backgroundColor: 'rgba(57, 139, 255, 0.1)', border: '1px solid rgba(57, 139, 255, 0.25)', fontSize: '0.75rem' }}>
            <ShieldCheck size={14} color="#398BFF" />
            <span style={{ color: '#A9D1FF' }}>
              {isFirebaseConnected ? 'Firebase Authentication Active' : 'Local Session Mode Enabled'}
            </span>
          </div>
        </div>

        {error && (
          <div className="alert alert-danger d-flex align-items-center gap-2 py-2 small mb-4" role="alert">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="d-flex flex-column gap-3 mb-4">
          <div>
            <label className="form-label small fw-semibold text-white mb-1">Household Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. household@novinna.family"
              className="form-control"
              style={{
                backgroundColor: 'rgba(7, 21, 47, 0.8)',
                borderColor: 'rgba(57, 139, 255, 0.3)',
                color: '#FFFFFF',
                borderRadius: '10px',
              }}
            />
          </div>

          <div>
            <label className="form-label small fw-semibold text-white mb-1">Passphrase</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter household passphrase"
              className="form-control"
              style={{
                backgroundColor: 'rgba(7, 21, 47, 0.8)',
                borderColor: 'rgba(57, 139, 255, 0.3)',
                color: '#FFFFFF',
                borderRadius: '10px',
              }}
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-midnight-primary py-2 mt-2"
          >
            <LogIn size={18} />
            <span>{isSubmitting ? 'Authenticating...' : 'Enter Household'}</span>
          </button>
        </form>

        <div className="text-center pt-3 border-top border-secondary border-opacity-25">
          <button
            type="button"
            onClick={handleQuickDemoLogin}
            className="btn btn-sm btn-link text-decoration-none"
            style={{ color: '#A9D1FF', fontSize: '0.85rem' }}
          >
            ⚡ Quick Demo Enter (The Novinna Family)
          </button>
        </div>
      </div>
    </div>
  );
};
