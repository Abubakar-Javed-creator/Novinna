import React from 'react';
import { Outlet } from 'react-router-dom';
import { KidsNavbar } from '../components/navigation/KidsNavbar';

export const KidsLayout = () => {
  return (
    <div className="theme-playground min-vh-100 d-flex flex-column fade-in">
      <KidsNavbar />
      
      <main className="container pb-5 flex-grow-1">
        <Outlet />
      </main>

      <footer className="text-center py-3 border-top" style={{ borderColor: 'rgba(247, 197, 217, 0.4)', color: '#A45D7D', fontSize: '0.9rem' }}>
        <p className="mb-0 fw-semibold">💖 The Little Playground • Safe Family Gaming</p>
      </footer>
    </div>
  );
};
