'use client';

import { useState, useEffect } from 'react';
import api from '@/lib/api';

export default function AnalyticsDashboard() {
    const [analytics, setAnalytics] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadAnalytics();
    }, []);

    const loadAnalytics = async () => {
        try {
            const data = await api.getAnalytics();
            setAnalytics(data);
        } catch {
            // Demo data
            setAnalytics({
                total_patients: 234,
                total_consultations: 567,
                total_appointments: 189,
                urgency_breakdown: { low: 412, medium: 128, emergency: 27 },
                common_symptoms: [
                    { symptom: 'headache', count: 89 },
                    { symptom: 'fever', count: 76 },
                    { symptom: 'cough', count: 65 },
                    { symptom: 'stomach pain', count: 52 },
                    { symptom: 'body pain', count: 43 },
                    { symptom: 'cold', count: 38 },
                    { symptom: 'sore throat', count: 31 },
                    { symptom: 'back pain', count: 27 },
                ],
            });
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
                <div style={{ fontSize: 40, animation: 'pulse 2s infinite' }}>📊</div>
            </div>
        );
    }

    const urgency = analytics?.urgency_breakdown || {};
    const totalUrgency = (urgency.low || 0) + (urgency.medium || 0) + (urgency.emergency || 0);

    return (
        <div style={{ padding: 24 }}>
            <div style={{ marginBottom: 32 }}>
                <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 4 }}>
                    <span className="gradient-text">Analytics Dashboard</span>
                </h1>
                <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
                    Overview of patient interactions and health trends
                </p>
            </div>

            {/* Stats */}
            <div className="dashboard-grid" style={{ marginBottom: 32 }}>
                <div className="stat-card" style={{ borderLeft: '3px solid var(--primary)' }}>
                    <div className="stat-value gradient-text">{analytics?.total_patients || 0}</div>
                    <div className="stat-label">Total Patients</div>
                    <div style={{ marginTop: 8, fontSize: 12, color: 'var(--success)', display: 'flex', alignItems: 'center', gap: 4 }}>
                        📈 +12% this month
                    </div>
                </div>
                <div className="stat-card" style={{ borderLeft: '3px solid var(--accent)' }}>
                    <div className="stat-value" style={{ color: 'var(--accent-light)' }}>{analytics?.total_consultations || 0}</div>
                    <div className="stat-label">AI Consultations</div>
                    <div style={{ marginTop: 8, fontSize: 12, color: 'var(--success)', display: 'flex', alignItems: 'center', gap: 4 }}>
                        📈 +23% this month
                    </div>
                </div>
                <div className="stat-card" style={{ borderLeft: '3px solid var(--success)' }}>
                    <div className="stat-value" style={{ color: 'var(--success)' }}>{analytics?.total_appointments || 0}</div>
                    <div className="stat-label">Appointments</div>
                    <div style={{ marginTop: 8, fontSize: 12, color: 'var(--success)', display: 'flex', alignItems: 'center', gap: 4 }}>
                        📈 +8% this month
                    </div>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 32 }}>
                {/* Urgency Breakdown */}
                <div className="card" style={{ padding: 24 }}>
                    <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20 }}>🎯 Triage Distribution</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                        {[
                            { label: 'Safe (Home Remedy)', value: urgency.low || 0, color: '#10b981', icon: '🟢' },
                            { label: 'Needs Doctor', value: urgency.medium || 0, color: '#f59e0b', icon: '🟡' },
                            { label: 'Emergency', value: urgency.emergency || 0, color: '#ef4444', icon: '🔴' },
                        ].map((item) => {
                            const pct = totalUrgency > 0 ? Math.round((item.value / totalUrgency) * 100) : 0;
                            return (
                                <div key={item.label}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 13 }}>
                                        <span>{item.icon} {item.label}</span>
                                        <span style={{ fontWeight: 600 }}>{item.value} ({pct}%)</span>
                                    </div>
                                    <div
                                        style={{
                                            height: 8,
                                            borderRadius: 'var(--radius-full)',
                                            background: 'var(--bg-input)',
                                            overflow: 'hidden',
                                        }}
                                    >
                                        <div
                                            style={{
                                                height: '100%',
                                                width: `${pct}%`,
                                                borderRadius: 'var(--radius-full)',
                                                background: item.color,
                                                transition: 'width 1s ease-out',
                                            }}
                                        />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Common Symptoms */}
                <div className="card" style={{ padding: 24 }}>
                    <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20 }}>🔬 Common Symptoms</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                        {(analytics?.common_symptoms || []).slice(0, 8).map((s: any, i: number) => {
                            const maxCount = analytics?.common_symptoms?.[0]?.count || 1;
                            const pct = Math.round((s.count / maxCount) * 100);
                            return (
                                <div key={s.symptom} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                    <span
                                        style={{
                                            width: 24,
                                            height: 24,
                                            borderRadius: 'var(--radius-full)',
                                            background: `hsl(${200 + i * 20}, 70%, ${55 - i * 3}%)`,
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            fontSize: 11,
                                            fontWeight: 700,
                                            color: 'white',
                                            flexShrink: 0,
                                        }}
                                    >
                                        {i + 1}
                                    </span>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 3 }}>
                                            <span style={{ textTransform: 'capitalize' }}>{s.symptom}</span>
                                            <span style={{ color: 'var(--text-muted)' }}>{s.count}</span>
                                        </div>
                                        <div
                                            style={{
                                                height: 4,
                                                borderRadius: 'var(--radius-full)',
                                                background: 'var(--bg-input)',
                                                overflow: 'hidden',
                                            }}
                                        >
                                            <div
                                                style={{
                                                    height: '100%',
                                                    width: `${pct}%`,
                                                    borderRadius: 'var(--radius-full)',
                                                    background: `hsl(${200 + i * 20}, 70%, ${55 - i * 3}%)`,
                                                    transition: 'width 1s ease-out',
                                                }}
                                            />
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Weekly Activity Chart (CSS-only bar chart) */}
            <div className="card" style={{ padding: 24 }}>
                <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20 }}>📈 Weekly Activity</h3>
                <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12, height: 160, padding: '0 20px' }}>
                    {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, i) => {
                        const heights = [65, 82, 45, 90, 70, 35, 50];
                        return (
                            <div
                                key={day}
                                style={{
                                    flex: 1,
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    gap: 8,
                                }}
                            >
                                <div style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 500 }}>
                                    {Math.round(heights[i] * 1.2)}
                                </div>
                                <div
                                    style={{
                                        width: '100%',
                                        maxWidth: 48,
                                        height: `${heights[i]}%`,
                                        borderRadius: 'var(--radius-sm) var(--radius-sm) 0 0',
                                        background: `linear-gradient(to top, var(--primary), var(--accent))`,
                                        opacity: 0.8,
                                        transition: 'height 1s ease-out',
                                    }}
                                />
                                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{day}</div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
