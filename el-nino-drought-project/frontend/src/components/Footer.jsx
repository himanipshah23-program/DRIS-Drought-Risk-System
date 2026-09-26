import React from 'react';
import { PROJECT_INFO } from '../data/constants';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-content">
        <p>
          <strong>{PROJECT_INFO.title}</strong> — {PROJECT_INFO.course} ({PROJECT_INFO.version})
        </p>
        <p className="footer-subtext">
          Built with React + Vite frontend and Python Flask backend. Step 1 Architecture Scaffolding.
        </p>
      </div>
    </footer>
  );
}
