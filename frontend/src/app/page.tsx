'use client';

import { useState } from 'react';
import Sidebar from '@/components/Sidebar';
import ChatWindow from '@/components/ChatWindow';
import DoctorDashboard from '@/components/DoctorDashboard';
import AppointmentBooking from '@/components/AppointmentBooking';
import ImageUpload from '@/components/ImageUpload';
import AnalyticsDashboard from '@/components/AnalyticsDashboard';
import HealthTimeline from '@/components/HealthTimeline';
import PatientList from '@/components/PatientList';

export default function Home() {
  const [currentView, setCurrentView] = useState('chat');
  const [userRole, setUserRole] = useState('patient');
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  if (!isLoggedIn) {
    return <LoginScreen onLogin={(role: string) => { setUserRole(role); setIsLoggedIn(true); setCurrentView(role === 'doctor' ? 'dashboard' : 'chat'); }} />;
  }

  const renderView = () => {
    switch (currentView) {
      case 'chat': return <ChatWindow />;
      case 'dashboard': return <DoctorDashboard userRole={userRole} />;
      case 'appointments': return <AppointmentBooking />;
      case 'upload': return <ImageUpload />;
      case 'analytics': return <AnalyticsDashboard />;
      case 'history': return <HealthTimeline />;
      case 'consultations': return <DoctorDashboard userRole={userRole} />;
      case 'patients': return <PatientList />;
      default: return <ChatWindow />;
    }
  };

  return (
    <div className="page-container">
      <Sidebar currentView={currentView} onViewChange={setCurrentView} userRole={userRole} />
      <main className="main-content">{renderView()}</main>
    </div>
  );
}

function LoginScreen({ onLogin }: { onLogin: (role: string) => void }) {
  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'radial-gradient(ellipse at top, #0f172a 0%, #0b0f1a 50%, #020617 100%)',
      position: 'relative', overflow: 'hidden',
    }}>
      {/* Animated background orbs */}
      <div style={{ position: 'absolute', width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle, rgba(14,165,233,0.08), transparent)', top: -100, right: -100, animation: 'pulse 8s infinite' }} />
      <div style={{ position: 'absolute', width: 300, height: 300, borderRadius: '50%', background: 'radial-gradient(circle, rgba(139,92,246,0.08), transparent)', bottom: -50, left: -50, animation: 'pulse 10s infinite' }} />

      <div className="animate-scaleIn" style={{ textAlign: 'center', maxWidth: 520, padding: 40, width: '90%' }}>
        {/* Logo */}
        <div style={{
          width: 80, height: 80, borderRadius: 'var(--radius-xl)', margin: '0 auto 24px',
          background: 'linear-gradient(135deg, var(--primary), var(--accent))',
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 36,
          boxShadow: '0 8px 32px rgba(14, 165, 233, 0.3)',
        }}>
          🏥
        </div>

        <h1 style={{ fontSize: 40, fontWeight: 800, marginBottom: 8, lineHeight: 1.1 }}>
          <span className="gradient-text">OmniCare AI</span>
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: 16, marginBottom: 8 }}>
          AI-Powered Doctor Consultant Assistant
        </p>
        <p style={{ color: 'var(--text-muted)', fontSize: 13, marginBottom: 40 }}>
          Bilingual Healthcare • Tamil + English • Offline-First AI
        </p>

        {/* Login Cards */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <button
            id="login-patient"
            onClick={() => onLogin('patient')}
            className="glass"
            style={{
              padding: '20px 24px', borderRadius: 'var(--radius-lg)', cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: 16, textAlign: 'left',
              transition: 'all var(--transition-base)', border: '1px solid rgba(14,165,233,0.2)',
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--primary)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(14,165,233,0.2)'; e.currentTarget.style.transform = 'translateY(0)'; }}
          >
            <div style={{ width: 48, height: 48, borderRadius: 'var(--radius-md)', background: 'linear-gradient(135deg, var(--primary), var(--primary-dark))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }}>👤</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600, fontSize: 16, color: 'var(--text-primary)' }}>Patient Portal</div>
              <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>Chat with AI • Voice Input • Upload Records</div>
            </div>
            <span style={{ fontSize: 20, color: 'var(--text-muted)' }}>→</span>
          </button>

          <button
            id="login-doctor"
            onClick={() => onLogin('doctor')}
            className="glass"
            style={{
              padding: '20px 24px', borderRadius: 'var(--radius-lg)', cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: 16, textAlign: 'left',
              transition: 'all var(--transition-base)', border: '1px solid rgba(16,185,129,0.2)',
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--success)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(16,185,129,0.2)'; e.currentTarget.style.transform = 'translateY(0)'; }}
          >
            <div style={{ width: 48, height: 48, borderRadius: 'var(--radius-md)', background: 'linear-gradient(135deg, #059669, #10b981)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }}>👨‍⚕️</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600, fontSize: 16, color: 'var(--text-primary)' }}>Doctor Dashboard</div>
              <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>View Cases • AI Summaries • Analytics</div>
            </div>
            <span style={{ fontSize: 20, color: 'var(--text-muted)' }}>→</span>
          </button>
        </div>

        <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 32 }}>
          ⚠️ This AI does not replace professional medical advice.<br />
          Powered by Ollama (Gemma 4B) • Local-First Architecture
        </p>
      </div>
    </div>
  );
}
