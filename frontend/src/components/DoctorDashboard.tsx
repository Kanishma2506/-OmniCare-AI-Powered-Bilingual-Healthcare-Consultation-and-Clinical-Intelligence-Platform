'use client';

import { useState, useEffect } from 'react';
import api from '@/lib/api';

interface DashboardProps {
    userRole: string;
}

export default function DoctorDashboard({ userRole }: DashboardProps) {
    const [dashboardData, setDashboardData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [selectedCase, setSelectedCase] = useState<any>(null);

    useEffect(() => {
        loadDashboard();
    }, []);

    const loadDashboard = async () => {
        setLoading(true);
        try {
            const data = await api.getDashboard();
            setDashboardData(data);
        } catch (e) {
            // Use demo data
            setDashboardData({
                stats: {
                    total_consultations: 147,
                    total_appointments: 52,
                    emergency_count: 3,
                    todays_appointments: 8,
                },
                emergency_cases: [
                    {
                        id: 'e1',
                        symptoms: 'Severe chest pain, shortness of breath',
                        urgency_level: 'emergency',
                        created_at: new Date().toISOString(),
                        patients: { name: 'Rajesh Kumar', age: 55, gender: 'male' },
                    },
                ],
                pending_cases: [
                    {
                        id: 'p1',
                        symptoms: 'Persistent cough for 2 weeks, mild fever',
                        urgency_level: 'medium',
                        ai_response: 'Possible upper respiratory infection. Recommended medical evaluation.',
                        created_at: new Date(Date.now() - 3600000).toISOString(),
                        patients: { name: 'Priya Sharma', age: 32, gender: 'female' },
                    },
                    {
                        id: 'p2',
                        symptoms: 'Joint pain in knees, swelling',
                        urgency_level: 'medium',
                        ai_response: 'Possible arthritis symptoms. Physical examination recommended.',
                        created_at: new Date(Date.now() - 7200000).toISOString(),
                        patients: { name: 'Muthu Lakshmi', age: 48, gender: 'female' },
                    },
                ],
                recent_consultations: [
                    {
                        id: 'rc1',
                        symptoms: 'Headache and eye strain',
                        urgency_level: 'low',
                        created_at: new Date(Date.now() - 1800000).toISOString(),
                        patients: { name: 'Arun Kumar', age: 28, gender: 'male' },
                    },
                    {
                        id: 'rc2',
                        symptoms: 'Skin rash on arms',
                        urgency_level: 'low',
                        created_at: new Date(Date.now() - 5400000).toISOString(),
                        patients: { name: 'Deepa Rajan', age: 35, gender: 'female' },
                    },
                ],
                todays_appointments: [
                    {
                        id: 'a1',
                        date: new Date().toISOString(),
                        status: 'confirmed',
                        patients: { name: 'Suresh V', age: 42 },
                    },
                    {
                        id: 'a2',
                        date: new Date(Date.now() + 3600000).toISOString(),
                        status: 'pending',
                        patients: { name: 'Kavitha M', age: 29 },
                    },
                ],
            });
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
                <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: 40, marginBottom: 16, animation: 'pulse 2s infinite' }}>🏥</div>
                    <div style={{ color: 'var(--text-secondary)' }}>Loading dashboard...</div>
                </div>
            </div>
        );
    }

    const stats = dashboardData?.stats || {};

    return (
        <div style={{ padding: 24 }}>
            {/* Header */}
            <div style={{ marginBottom: 32 }}>
                <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 4 }}>
                    <span className="gradient-text">Doctor Dashboard</span>
                </h1>
                <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
                    Welcome back, Dr. Demo • {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                </p>
            </div>

            {/* Stats Grid */}
            <div className="dashboard-grid" style={{ marginBottom: 32 }}>
                <div className="stat-card" style={{ borderLeft: '3px solid var(--primary)' }}>
                    <div className="stat-value gradient-text">{stats.total_consultations || 0}</div>
                    <div className="stat-label">Total Consultations</div>
                </div>
                <div className="stat-card" style={{ borderLeft: '3px solid var(--accent)' }}>
                    <div className="stat-value" style={{ color: 'var(--accent-light)' }}>{stats.total_appointments || 0}</div>
                    <div className="stat-label">Appointments</div>
                </div>
                <div className="stat-card" style={{ borderLeft: '3px solid var(--danger)' }}>
                    <div className="stat-value" style={{ color: 'var(--danger)' }}>{stats.emergency_count || 0}</div>
                    <div className="stat-label">Emergency Cases</div>
                </div>
                <div className="stat-card" style={{ borderLeft: '3px solid var(--success)' }}>
                    <div className="stat-value" style={{ color: 'var(--success)' }}>{stats.todays_appointments || 0}</div>
                    <div className="stat-label">Today's Appointments</div>
                </div>
            </div>

            {/* Emergency cases */}
            {(dashboardData?.emergency_cases?.length > 0) && (
                <div style={{ marginBottom: 32 }} className="animate-fadeIn">
                    <div className="section-header">
                        <h2 className="section-title">🔴 Emergency Cases</h2>
                        <span className="badge badge-emergency">REQUIRES ATTENTION</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                        {dashboardData.emergency_cases.map((c: any) => (
                            <div
                                key={c.id}
                                className="card"
                                style={{
                                    padding: 20,
                                    borderLeft: '4px solid var(--danger)',
                                    cursor: 'pointer',
                                }}
                                onClick={() => setSelectedCase(c)}
                            >
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                    <div>
                                        <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 4 }}>
                                            {c.patients?.name || 'Unknown Patient'}
                                        </div>
                                        <div style={{ color: 'var(--text-secondary)', fontSize: 13 }}>
                                            Age: {c.patients?.age || 'N/A'} • {c.patients?.gender || 'N/A'}
                                        </div>
                                    </div>
                                    <span className="badge badge-emergency">🔴 EMERGENCY</span>
                                </div>
                                <div style={{ marginTop: 12, fontSize: 14, color: 'var(--text-secondary)' }}>
                                    <strong style={{ color: 'var(--text-primary)' }}>Symptoms:</strong> {c.symptoms}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Two-column layout */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
                {/* Pending cases */}
                <div>
                    <div className="section-header">
                        <h2 className="section-title">🟡 Pending Cases</h2>
                        <span className="badge badge-medium">{dashboardData?.pending_cases?.length || 0}</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                        {(dashboardData?.pending_cases || []).map((c: any) => (
                            <div
                                key={c.id}
                                className="card"
                                style={{ padding: 16, cursor: 'pointer' }}
                                onClick={() => setSelectedCase(c)}
                            >
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                                    <span style={{ fontWeight: 600, fontSize: 14 }}>{c.patients?.name}</span>
                                    <span className={`badge badge-${c.urgency_level}`}>
                                        {c.urgency_level === 'medium' ? '🟡' : '🟢'} {c.urgency_level?.toUpperCase()}
                                    </span>
                                </div>
                                <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 8 }}>
                                    {c.symptoms}
                                </div>
                                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                                    {new Date(c.created_at).toLocaleString()}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Today's appointments */}
                <div>
                    <div className="section-header">
                        <h2 className="section-title">📅 Today's Appointments</h2>
                        <span className="badge badge-low">{dashboardData?.todays_appointments?.length || 0}</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                        {(dashboardData?.todays_appointments || []).map((a: any) => (
                            <div
                                key={a.id}
                                className="card"
                                style={{ padding: 16 }}
                            >
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                                    <span style={{ fontWeight: 600, fontSize: 14 }}>{a.patients?.name}</span>
                                    <span
                                        className="badge"
                                        style={{
                                            background: a.status === 'confirmed' ? 'rgba(16,185,129,0.15)' : 'rgba(245,158,11,0.15)',
                                            color: a.status === 'confirmed' ? '#34d399' : '#fbbf24',
                                            border: `1px solid ${a.status === 'confirmed' ? 'rgba(16,185,129,0.3)' : 'rgba(245,158,11,0.3)'}`,
                                        }}
                                    >
                                        {a.status?.toUpperCase()}
                                    </span>
                                </div>
                                <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                                    🕐 {new Date(a.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    {' '} • Age: {a.patients?.age}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Case Detail Modal */}
            {selectedCase && (
                <div className="modal-overlay" onClick={() => setSelectedCase(null)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 640 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
                            <h2 style={{ fontSize: 20, fontWeight: 600 }}>Patient Case Details</h2>
                            <button
                                className="btn btn-secondary btn-icon"
                                onClick={() => setSelectedCase(null)}
                                style={{ width: 32, height: 32, fontSize: 14 }}
                            >
                                ✕
                            </button>
                        </div>

                        <div
                            style={{
                                background: 'var(--bg-secondary)',
                                borderRadius: 'var(--radius-md)',
                                padding: 16,
                                marginBottom: 16,
                            }}
                        >
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                                <div>
                                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Patient</div>
                                    <div style={{ fontWeight: 600 }}>{selectedCase.patients?.name}</div>
                                </div>
                                <div>
                                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Age / Gender</div>
                                    <div>{selectedCase.patients?.age} / {selectedCase.patients?.gender}</div>
                                </div>
                            </div>
                        </div>

                        <div style={{ marginBottom: 16 }}>
                            <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 4 }}>Urgency</div>
                            <span className={`badge badge-${selectedCase.urgency_level}`}>
                                {selectedCase.urgency_level === 'emergency' ? '🔴' : selectedCase.urgency_level === 'medium' ? '🟡' : '🟢'}
                                {' '}{selectedCase.urgency_level?.toUpperCase()}
                            </span>
                        </div>

                        <div style={{ marginBottom: 16 }}>
                            <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 4 }}>Symptoms</div>
                            <div style={{ fontSize: 14 }}>{selectedCase.symptoms}</div>
                        </div>

                        {selectedCase.ai_response && (
                            <div style={{ marginBottom: 16 }}>
                                <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 4 }}>AI Assessment</div>
                                <div
                                    style={{
                                        fontSize: 14,
                                        background: 'var(--bg-input)',
                                        padding: 16,
                                        borderRadius: 'var(--radius-md)',
                                        border: '1px solid var(--border)',
                                    }}
                                >
                                    {selectedCase.ai_response}
                                </div>
                            </div>
                        )}

                        <div style={{ display: 'flex', gap: 12, marginTop: 20 }}>
                            <button className="btn btn-primary" style={{ flex: 1 }}>
                                📝 Add Doctor Notes
                            </button>
                            <button className="btn btn-secondary" style={{ flex: 1 }}>
                                📅 Schedule Follow-up
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
