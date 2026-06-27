import React, { useState, useEffect } from 'react';
import ProfessionalPortal from './components/ProfessionalPortal.tsx';
import PatientPortal from './components/PatientPortal.tsx';
import PatientBookingPortal from './components/PatientBookingPortal.tsx';
import TherapistLogin from './components/TherapistLogin.tsx';

export default function App() {
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [isBookingView, setIsBookingView] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return sessionStorage.getItem('admin_authenticated') === 'true';
  });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('view') === 'booking' || params.get('booking') === 'true') {
      setIsBookingView(true);
    }
  }, []);

  if (isBookingView) {
    return <PatientBookingPortal />;
  }

  // If therapist is accessing professional view but not authenticated yet, show login screen
  if (!activeSessionId && !isAuthenticated) {
    return <TherapistLogin onLoginSuccess={() => setIsAuthenticated(true)} />;
  }

  return (
    <div id="app_root" className="min-h-screen bg-slate-50 font-sans antialiased text-slate-800">
      {activeSessionId ? (
        <PatientPortal 
          sessionId={activeSessionId} 
          onExit={() => setActiveSessionId(null)} 
        />
      ) : (
        <ProfessionalPortal 
          onLaunchPatientPortal={(sessionId) => setActiveSessionId(sessionId)} 
          onLogout={() => {
            sessionStorage.removeItem('admin_authenticated');
            setIsAuthenticated(false);
          }}
        />
      )}
    </div>
  );
}
