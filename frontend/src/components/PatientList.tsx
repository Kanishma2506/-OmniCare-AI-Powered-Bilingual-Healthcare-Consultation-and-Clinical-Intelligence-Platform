'use client';

import { useState } from 'react';

export default function PatientList() {
    const [patients] = useState([
        { id: '1', name: 'Rajesh Kumar', age: 55, gender: 'male', contact: '+91 98765 43210', lastVisit: '2025-01-08', urgency: 'emergency' },
        { id: '2', name: 'Priya Sharma', age: 32, gender: 'female', contact: '+91 87654 32109', lastVisit: '2025-01-09', urgency: 'medium' },
        { id: '3', name: 'Muthu Lakshmi', age: 48, gender: 'female', contact: '+91 76543 21098', lastVisit: '2025-01-09', urgency: 'medium' },
        { id: '4', name: 'Arun Kumar', age: 28, gender: 'male', contact: '+91 65432 10987', lastVisit: '2025-01-09', urgency: 'low' },
        { id: '5', name: 'Deepa Rajan', age: 35, gender: 'female', contact: '+91 54321 09876', lastVisit: '2025-01-09', urgency: 'low' },
        { id: '6', name: 'Suresh V', age: 42, gender: 'male', contact: '+91 43210 98765', lastVisit: '2025-01-10', urgency: 'low' },
    ]);
    const [search, setSearch] = useState('');
    const filtered = patients.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));

    return (
        <div style={{ padding: 24 }}>
            <div style={{ marginBottom: 32 }}>
                <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 4 }}><span className="gradient-text">All Patients</span></h1>
                <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>Manage and view patient records</p>
            </div>
            <div style={{ marginBottom: 20, maxWidth: 400 }}>
                <input className="input" placeholder="🔍 Search patients..." value={search} onChange={e => setSearch(e.target.value)} id="patient-search" />
            </div>
            <div className="table-wrapper">
                <table>
                    <thead><tr><th>Patient</th><th>Age</th><th>Gender</th><th>Contact</th><th>Last Visit</th><th>Status</th></tr></thead>
                    <tbody>
                        {filtered.map(p => (
                            <tr key={p.id} style={{ cursor: 'pointer' }}>
                                <td style={{ fontWeight: 600 }}>{p.name}</td>
                                <td>{p.age}</td>
                                <td style={{ textTransform: 'capitalize' }}>{p.gender}</td>
                                <td style={{ color: 'var(--text-secondary)' }}>{p.contact}</td>
                                <td style={{ color: 'var(--text-secondary)' }}>{p.lastVisit}</td>
                                <td><span className={`badge badge-${p.urgency}`}>{p.urgency === 'emergency' ? '🔴' : p.urgency === 'medium' ? '🟡' : '🟢'} {p.urgency.toUpperCase()}</span></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
