import React from 'react';
import { Outlet, Link } from 'react-router-dom';
import { ShieldCheck, Heart } from 'lucide-react';

export const MainLayout = () => {
  return (
    <div className="d-flex flex-column min-vh-100" style={{ backgroundColor: '#07152F' }}>
      <main className="flex-grow-1">
        <Outlet />
      </main>

      <footer className="py-3 text-center border-top border-secondary border-opacity-25" style={{ backgroundColor: '#050E20' }}>
        <div className="container d-flex flex-column flex-sm-row justify-content-between align-items-center gap-2 text-secondary small">
          <div className="d-flex align-items-center gap-2">
            <ShieldCheck size={16} color="#398BFF" />
            <span style={{ color: '#9EB5D6' }}>Novinna Private Household Gaming Environment</span>
          </div>
          <div style={{ color: '#627D9E' }}>
            Built with React.js &amp; Firebase • University Semester Project
          </div>
        </div>
      </footer>
    </div>
  );
};
