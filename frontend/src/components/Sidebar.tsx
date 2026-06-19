'use client';

import { useState } from 'react';

interface SidebarProps {
    currentView: string;
    onViewChange: (view: string) => void;
    userRole: string;
}

const patientMenuItems = [
    { id: 'chat', icon: '💬', label: 'AI Consultation' },
    { id: 'appointments', icon: '📅', label: 'Appointments' },
    { id: 'history', icon: '📋', label: 'Health History' },
    { id: 'upload', icon: '📸', label: 'Upload Records' },
];

const doctorMenuItems = [
    { id: 'dashboard', icon: '📊', label: 'Dashboard' },
    { id: 'consultations', icon: '🩺', label: 'Patient Cases' },
    { id: 'appointments', icon: '📅', label: 'Appointments' },
    { id: 'analytics', icon: '📈', label: 'Analytics' },
    { id: 'patients', icon: '👥', label: 'All Patients' },
];

export default function Sidebar({ currentView, onViewChange, userRole }: SidebarProps) {
    const [mobileOpen, setMobileOpen] = useState(false);
    const menuItems = userRole === 'doctor' || userRole === 'admin' ? doctorMenuItems : patientMenuItems;

    return (
        <>
            {/* Mobile hamburger */}
            <button
                className="fixed top-4 left-4 z-50 btn btn-icon btn-secondary md:hidden"
                onClick={() => setMobileOpen(!mobileOpen)}
                id="sidebar-toggle"
                style={{ display: 'none' }}
            >
                {mobileOpen ? '✕' : '☰'}
            </button>

            {/* Overlay */}
            {mobileOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-30 md:hidden"
                    onClick={() => setMobileOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
                {/* Logo */}
                <div style={{ marginBottom: 32, padding: '0 8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div
                            style={{
                                width: 44,
                                height: 44,
                                borderRadius: 'var(--radius-md)',
                                background: 'linear-gradient(135deg, var(--primary), var(--accent))',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: 22,
                            }}
                        >
                            🏥
                        </div>
                        <div>
                            <h1
                                className="gradient-text"
                                style={{ fontSize: 20, fontWeight: 700, lineHeight: 1.2 }}
                            >
                                OmniCare
                            </h1>
                            <span style={{ fontSize: 11, color: 'var(--text-muted)', letterSpacing: '0.1em' }}>
                                AI HEALTH ASSISTANT
                            </span>
                        </div>
                    </div>
                </div>

                {/* Menu */}
                <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 4 }}>
                    {menuItems.map((item) => (
                        <button
                            key={item.id}
                            id={`nav-${item.id}`}
                            onClick={() => {
                                onViewChange(item.id);
                                setMobileOpen(false);
                            }}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 12,
                                padding: '12px 16px',
                                borderRadius: 'var(--radius-md)',
                                border: 'none',
                                background: currentView === item.id
                                    ? 'linear-gradient(135deg, rgba(14, 165, 233, 0.15), rgba(139, 92, 246, 0.1))'
                                    : 'transparent',
                                color: currentView === item.id ? 'var(--primary-light)' : 'var(--text-secondary)',
                                cursor: 'pointer',
                                transition: 'all var(--transition-base)',
                                fontSize: 14,
                                fontWeight: currentView === item.id ? 600 : 400,
                                textAlign: 'left',
                                width: '100%',
                                borderLeft: currentView === item.id
                                    ? '3px solid var(--primary)'
                                    : '3px solid transparent',
                            }}
                            onMouseEnter={(e) => {
                                if (currentView !== item.id) {
                                    e.currentTarget.style.background = 'var(--bg-card)';
                                    e.currentTarget.style.color = 'var(--text-primary)';
                                }
                            }}
                            onMouseLeave={(e) => {
                                if (currentView !== item.id) {
                                    e.currentTarget.style.background = 'transparent';
                                    e.currentTarget.style.color = 'var(--text-secondary)';
                                }
                            }}
                        >
                            <span style={{ fontSize: 18 }}>{item.icon}</span>
                            {item.label}
                        </button>
                    ))}
                </nav>

                {/* Bottom section */}
                <div
                    style={{
                        borderTop: '1px solid var(--border)',
                        paddingTop: 16,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 8,
                    }}
                >
                    <div
                        style={{
                            padding: '12px 16px',
                            background: 'var(--bg-card)',
                            borderRadius: 'var(--radius-md)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 12,
                        }}
                    >
                        <div
                            style={{
                                width: 36,
                                height: 36,
                                borderRadius: 'var(--radius-full)',
                                background: userRole === 'doctor'
                                    ? 'linear-gradient(135deg, #059669, #10b981)'
                                    : 'linear-gradient(135deg, var(--primary), var(--accent))',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: 16,
                            }}
                        >
                            {userRole === 'doctor' ? '👨‍⚕️' : '👤'}
                        </div>
                        <div style={{ flex: 1 }}>
                            <div style={{ fontSize: 13, fontWeight: 600 }}>
                                {userRole === 'doctor' ? 'Dr. Demo' : 'Demo Patient'}
                            </div>
                            <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'capitalize' }}>
                                {userRole}
                            </div>
                        </div>
                    </div>

                    <div style={{ textAlign: 'center', fontSize: 10, color: 'var(--text-muted)', padding: '4px 0' }}>
                        ⚠️ AI does not replace medical advice
                    </div>
                </div>
            </aside>
        </>
    );
}
