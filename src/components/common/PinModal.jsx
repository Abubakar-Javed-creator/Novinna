import React, { useState } from 'react';
import { ShieldCheck, Lock, X, Delete } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

export const PinModal = ({ isOpen, onClose, onSuccess }) => {
  const { unlockAdult, adultPinError } = useAuth();
  const [pin, setPin] = useState('');
  const [localError, setLocalError] = useState('');

  if (!isOpen) return null;

  const handleDigit = (digit) => {
    if (pin.length < 4) {
      const nextPin = pin + digit;
      setPin(nextPin);
      setLocalError('');
      if (nextPin.length === 4) {
        verifyPin(nextPin);
      }
    }
  };

  const handleBackspace = () => {
    setPin(pin.slice(0, -1));
    setLocalError('');
  };

  const verifyPin = (pinToTest) => {
    const success = unlockAdult(pinToTest);
    if (success) {
      setPin('');
      setLocalError('');
      if (onSuccess) onSuccess();
    } else {
      setLocalError('Incorrect PIN. (Default prototype PIN: 1234)');
      setPin('');
    }
  };

  return (
    <div 
      className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center"
      style={{
        backgroundColor: 'rgba(7, 21, 47, 0.85)',
        backdropFilter: 'blur(10px)',
        zIndex: 2000,
      }}
    >
      <div 
        className="midnight-card p-4 text-center position-relative"
        style={{
          width: '90%',
          maxWidth: '380px',
          background: 'rgba(13, 32, 66, 0.95)',
          border: '1px solid rgba(57, 139, 255, 0.4)',
          borderRadius: '24px',
          color: '#FFFFFF',
          boxShadow: '0 20px 50px rgba(0, 0, 0, 0.8), 0 0 30px rgba(57, 139, 255, 0.25)',
        }}
      >
        <button
          onClick={onClose}
          className="btn btn-link text-white position-absolute top-0 end-0 m-3 p-1"
          style={{ textDecoration: 'none', opacity: 0.7 }}
          aria-label="Close"
        >
          <X size={20} />
        </button>

        <div className="mb-3 d-inline-flex p-3 rounded-circle" style={{ background: 'rgba(57, 139, 255, 0.15)', border: '1px solid rgba(57, 139, 255, 0.3)' }}>
          <ShieldCheck size={36} color="#398BFF" />
        </div>

        <h4 className="fw-bold mb-1">Adult Gate</h4>
        <p className="text-secondary small mb-3" style={{ color: '#9EB5D6' }}>
          Enter the 4-digit household adult PIN to access The Midnight Lounge.
        </p>

        {/* PIN Indicators */}
        <div className="d-flex justify-content-center gap-3 mb-3">
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              style={{
                width: '16px',
                height: '16px',
                borderRadius: '50%',
                border: '2px solid #398BFF',
                backgroundColor: pin.length > idx ? '#398BFF' : 'transparent',
                transition: 'all 0.2s ease',
                boxShadow: pin.length > idx ? '0 0 10px #398BFF' : 'none',
              }}
            />
          ))}
        </div>

        {/* Error message */}
        {(localError || adultPinError) && (
          <div className="alert alert-danger py-1 px-2 small mb-3" style={{ fontSize: '0.82rem' }}>
            {localError || adultPinError}
          </div>
        )}

        {/* Keypad */}
        <div className="d-grid gap-2" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((digit) => (
            <button
              key={digit}
              type="button"
              className="btn btn-outline-light py-2 fw-semibold fs-5"
              style={{
                borderRadius: '12px',
                borderColor: 'rgba(57, 139, 255, 0.25)',
                background: 'rgba(22, 49, 91, 0.4)',
              }}
              onClick={() => handleDigit(String(digit))}
            >
              {digit}
            </button>
          ))}
          <div />
          <button
            type="button"
            className="btn btn-outline-light py-2 fw-semibold fs-5"
            style={{
              borderRadius: '12px',
              borderColor: 'rgba(57, 139, 255, 0.25)',
              background: 'rgba(22, 49, 91, 0.4)',
            }}
            onClick={() => handleDigit('0')}
          >
            0
          </button>
          <button
            type="button"
            className="btn btn-outline-light py-2 d-flex align-items-center justify-content-center"
            style={{
              borderRadius: '12px',
              borderColor: 'rgba(57, 139, 255, 0.25)',
              background: 'rgba(22, 49, 91, 0.4)',
            }}
            onClick={handleBackspace}
            aria-label="Backspace"
          >
            <Delete size={20} color="#9EB5D6" />
          </button>
        </div>

        <div className="mt-3 text-muted small" style={{ fontSize: '0.75rem', color: '#627D9E' }}>
          Protected by household security policy
        </div>
      </div>
    </div>
  );
};
