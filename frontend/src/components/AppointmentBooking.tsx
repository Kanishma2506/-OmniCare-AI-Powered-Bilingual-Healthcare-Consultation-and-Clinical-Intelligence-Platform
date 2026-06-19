'use client';

import { useState, useEffect } from 'react';
import api from '@/lib/api';

export default function AppointmentBooking() {
    const [selectedDate, setSelectedDate] = useState('');
    const [slots, setSlots] = useState<any[]>([]);
    const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [booked, setBooked] = useState(false);
    const [notes, setNotes] = useState('');
    const [appointments, setAppointments] = useState<any[]>([]);

    useEffect(() => {
        // Set default date to tomorrow
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        setSelectedDate(tomorrow.toISOString().split('T')[0]);
    }, []);

    useEffect(() => {
        if (selectedDate) {
            loadSlots(selectedDate);
        }
    }, [selectedDate]);

    const loadSlots = async (date: string) => {
        try {
            const data = await api.getAvailableSlots(date);
            setSlots(data.slots || []);
        } catch {
            // Demo slots
            const demoSlots = [
                '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
                '14:00', '14:30', '15:00', '15:30', '16:00', '16:30',
            ];
            setSlots(demoSlots.map((s) => ({
                time: s,
                datetime: `${date}T${s}:00`,
                available: Math.random() > 0.3,
            })));
        }
    };

    const handleBook = async () => {
        if (!selectedSlot) return;
        setLoading(true);

        try {
            await api.bookAppointment({
                patient_id: 'demo-patient',
                date: `${selectedDate}T${selectedSlot}:00`,
                notes,
            });
        } catch {
            // Demo mode: simulate success
        }

        setBooked(true);
        setLoading(false);
    };

    const getNext7Days = () => {
        const days = [];
        for (let i = 1; i <= 7; i++) {
            const d = new Date();
            d.setDate(d.getDate() + i);
            days.push({
                date: d.toISOString().split('T')[0],
                label: d.toLocaleDateString('en-US', { weekday: 'short' }),
                day: d.getDate(),
                month: d.toLocaleDateString('en-US', { month: 'short' }),
            });
        }
        return days;
    };

    if (booked) {
        return (
            <div style={{ padding: 24 }}>
                <div
                    className="card animate-scaleIn"
                    style={{
                        maxWidth: 480,
                        margin: '80px auto',
                        padding: 48,
                        textAlign: 'center',
                    }}
                >
                    <div style={{ fontSize: 60, marginBottom: 16 }}>✅</div>
                    <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 8 }}>
                        <span className="gradient-text">Appointment Confirmed!</span>
                    </h2>
                    <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>
                        Your appointment has been booked for
                    </p>
                    <div
                        style={{
                            background: 'linear-gradient(135deg, rgba(14,165,233,0.1), rgba(139,92,246,0.1))',
                            border: '1px solid rgba(14,165,233,0.2)',
                            borderRadius: 'var(--radius-md)',
                            padding: 20,
                            marginBottom: 24,
                        }}
                    >
                        <div style={{ fontSize: 18, fontWeight: 600 }}>
                            📅 {new Date(selectedDate).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                        </div>
                        <div style={{ fontSize: 24, fontWeight: 700, color: 'var(--primary-light)', marginTop: 4 }}>
                            🕐 {selectedSlot}
                        </div>
                    </div>
                    <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 24 }}>
                        A confirmation email will be sent to your registered email address.
                    </p>
                    <button
                        className="btn btn-primary"
                        onClick={() => { setBooked(false); setSelectedSlot(null); }}
                    >
                        Book Another Appointment
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div style={{ padding: 24 }}>
            <div style={{ marginBottom: 32 }}>
                <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 4 }}>
                    <span className="gradient-text">Book Appointment</span>
                </h1>
                <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
                    Select a date and time that works for you
                </p>
            </div>

            {/* Date Selector */}
            <div style={{ marginBottom: 32 }}>
                <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>📅 Select Date</h3>
                <div style={{ display: 'flex', gap: 12, overflowX: 'auto', paddingBottom: 8 }}>
                    {getNext7Days().map((d) => (
                        <button
                            key={d.date}
                            onClick={() => { setSelectedDate(d.date); setSelectedSlot(null); }}
                            className={selectedDate === d.date ? '' : 'card'}
                            style={{
                                padding: '16px 20px',
                                borderRadius: 'var(--radius-md)',
                                border: selectedDate === d.date ? '2px solid var(--primary)' : '1px solid var(--border)',
                                background: selectedDate === d.date
                                    ? 'linear-gradient(135deg, rgba(14,165,233,0.15), rgba(139,92,246,0.1))'
                                    : 'var(--bg-card)',
                                cursor: 'pointer',
                                textAlign: 'center',
                                minWidth: 80,
                                transition: 'all var(--transition-base)',
                            }}
                        >
                            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>{d.label}</div>
                            <div style={{ fontSize: 22, fontWeight: 700, color: selectedDate === d.date ? 'var(--primary-light)' : 'var(--text-primary)' }}>
                                {d.day}
                            </div>
                            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{d.month}</div>
                        </button>
                    ))}
                </div>
            </div>

            {/* Time Slots */}
            <div style={{ marginBottom: 32 }}>
                <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>🕐 Available Slots</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))', gap: 10 }}>
                    {slots.map((slot) => (
                        <button
                            key={slot.time}
                            onClick={() => slot.available && setSelectedSlot(slot.time)}
                            disabled={!slot.available}
                            style={{
                                padding: '14px 12px',
                                borderRadius: 'var(--radius-md)',
                                border: selectedSlot === slot.time ? '2px solid var(--primary)' : '1px solid var(--border)',
                                background: !slot.available
                                    ? 'var(--bg-elevated)'
                                    : selectedSlot === slot.time
                                        ? 'linear-gradient(135deg, rgba(14,165,233,0.15), rgba(139,92,246,0.1))'
                                        : 'var(--bg-card)',
                                color: !slot.available ? 'var(--text-muted)' : 'var(--text-primary)',
                                cursor: slot.available ? 'pointer' : 'not-allowed',
                                fontSize: 15,
                                fontWeight: selectedSlot === slot.time ? 600 : 400,
                                transition: 'all var(--transition-base)',
                                opacity: !slot.available ? 0.5 : 1,
                            }}
                        >
                            {slot.time}
                            {!slot.available && <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>Booked</div>}
                        </button>
                    ))}
                </div>
            </div>

            {/* Notes */}
            <div style={{ marginBottom: 32, maxWidth: 600 }}>
                <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>📝 Additional Notes</h3>
                <textarea
                    className="input"
                    placeholder="Any additional information for the doctor..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={3}
                    style={{ resize: 'vertical' }}
                    id="appointment-notes"
                />
            </div>

            {/* Confirm */}
            <button
                className="btn btn-primary"
                onClick={handleBook}
                disabled={!selectedSlot || loading}
                style={{ opacity: selectedSlot ? 1 : 0.5, padding: '14px 32px', fontSize: 16 }}
                id="confirm-booking"
            >
                {loading ? '⏳ Booking...' : '✅ Confirm Appointment'}
            </button>
        </div>
    );
}
