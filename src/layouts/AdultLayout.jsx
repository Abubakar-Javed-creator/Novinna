import React, { useState } from 'react';
import { Outlet, Navigate, useNavigate } from 'react-router-dom';
import { AdultNavbar } from '../components/navigation/AdultNavbar';
import { useAuth } from '../hooks/useAuth';
import { PinModal } from '../components/common/PinModal';

export const AdultLayout = () => {
  const { isAdultUnlocked } = useAuth();
  const [pinModalOpen, setPinModalOpen] = useState(!isAdultUnlocked);
  const navigate = useNavigate();

  const handlePinSuccess = () => {
    setPinModalOpen(false);
  };

  const handlePinClose = () => {
    if (!isAdultUnlocked) {
      navigate('/');
    } else {
      setPinModalOpen(false);
    }
  };

  return (
    <div className="theme-midnight min-vh-100 d-flex flex-column fade-in">
      <AdultNavbar />
      
      <main className="container pb-5 flex-grow-1">
        {isAdultUnlocked ? (
          <Outlet />
        ) : (
          <div className="text-center py-5">
            <h4 className="text-secondary mb-3">Authentication Required</h4>
            <button
              onClick={() => setPinModalOpen(true)}
              className="btn-midnight-primary"
            >
              Unlock Adult Lounge
            </button>
          </div>
        )}
      </main>

      <PinModal
        isOpen={pinModalOpen}
        onClose={handlePinClose}
        onSuccess={handlePinSuccess}
      />
    </div>
  );
};
