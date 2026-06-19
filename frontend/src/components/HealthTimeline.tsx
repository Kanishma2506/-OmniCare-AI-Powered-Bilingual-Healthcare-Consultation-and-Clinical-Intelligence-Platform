'use client';

import { useState, useEffect } from 'react';
import api from '@/lib/api';

export default function HealthTimeline() {
    const [timeline, setTimeline] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => { loadTimeline(); }, []);

    const loadTimeline = async () => {
        try {
            const data = await api.getPatientTimeline('demo-patient');
            setTimeline(data.timeline || []);
        } catch {
            setTimeline([
                { type: 'consultation', date: new Date(Date.now() - 86400000).toISOString(), title: 'AI Consultation', description: 'Headache and mild fever. AI: Possible viral infection.', urgency: 'low' },
                { type: 'prescription', date: new Date(Date.now() - 172800000).toISOString(), title: 'Prescription Uploaded', description: 'Paracetamol 500mg, Cetirizine 10mg detected.' },
                { type: 'consultation', date: new Date(Date.now() - 604800000).toISOString(), title: 'AI Consultation', description: 'Stomach pain and nausea. AI: Possible gastritis.', urgency: 'medium' },
                { type: 'appointment', date: new Date(Date.now() - 1209600000).toISOString(), title: 'Doctor Visit', description: 'Follow-up with Dr. Sharma.' },
                { type: 'consultation', date: new Date(Date.now() - 2592000000).toISOString(), title: 'AI Consultation', description: 'Back pain for 3 days. AI: Muscle strain likely.', urgency: 'low' },
            ]);
        } finally { setLoading(false); }
    };

    const getIcon = (t: string) => t === 'consultation' ? '🩺' : t === 'prescription' ? '💊' : '📅';
    const getColor = (t: string) => t === 'consultation' ? 'var(--primary)' : t === 'prescription' ? 'var(--accent)' : 'var(--success)';

    if (loading) return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}><div style={{ fontSize: 40, animation: 'pulse 2s infinite' }}>📋</div></div>;

    return (
        <div style={{ padding: 24 }}>
            <div style={{ marginBottom: 32 }}>
                <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 4 }}><span className="gradient-text">Health Timeline</span></h1>
                <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>Your medical history at a glance</p>
            </div>
            <div className="dashboard-grid" style={{ marginBottom: 32 }}>
                {[['consultation', 'AI Consultations', 'var(--primary)'], ['prescription', 'Prescriptions', 'var(--accent)'], ['appointment', 'Doctor Visits', 'var(--success)']].map(([type, label, color]) => (
                    <div key={type} className="stat-card" style={{ borderLeft: `3px solid ${color}` }}>
                        <div className="stat-value" style={{ color: color as string }}>{timeline.filter(t => t.type === type).length}</div>
                        <div className="stat-label">{label}</div>
                    </div>
                ))}
            </div>
            <div className="timeline" style={{ maxWidth: 700 }}>
                {timeline.map((item, i) => (
                    <div key={i} className="timeline-item animate-fadeIn" style={{ animationDelay: `${i * 100}ms` }}>
                        <div className="timeline-dot" style={{ background: getColor(item.type), boxShadow: `0 0 0 3px ${getColor(item.type)}33` }} />
                        <div className="card" style={{ padding: 16, borderLeft: `3px solid ${getColor(item.type)}` }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                    <span style={{ fontSize: 18 }}>{getIcon(item.type)}</span>
                                    <span style={{ fontWeight: 600, fontSize: 15 }}>{item.title}</span>
                                </div>
                                {item.urgency && <span className={`badge badge-${item.urgency}`}>{item.urgency === 'emergency' ? '🔴' : item.urgency === 'medium' ? '🟡' : '🟢'} {item.urgency.toUpperCase()}</span>}
                            </div>
                            <p style={{ fontSize: 14, color: 'var(--text-secondary)' }}>{item.description}</p>
                            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 8 }}>{new Date(item.date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
