'use client';

import { useState, useRef } from 'react';
import api from '@/lib/api';

export default function ImageUpload() {
    const [dragOver, setDragOver] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [result, setResult] = useState<any>(null);
    const [preview, setPreview] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFile = async (file: File) => {
        if (!file.type.startsWith('image/')) {
            alert('Please upload an image file.');
            return;
        }

        // Show preview
        const reader = new FileReader();
        reader.onload = (e) => setPreview(e.target?.result as string);
        reader.readAsDataURL(file);

        setUploading(true);
        setResult(null);

        try {
            const data = await api.uploadImage(file);
            setResult(data);
        } catch (error: any) {
            setResult({
                error: true,
                extracted_text: `Error: ${error.message}. Make sure the backend is running.`,
                structured_data: { medicines: [], dosages: [], dates: [], total_items_found: 0 },
            });
        } finally {
            setUploading(false);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setDragOver(false);
        const file = e.dataTransfer.files[0];
        if (file) handleFile(file);
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) handleFile(file);
    };

    return (
        <div style={{ padding: 24 }}>
            <div style={{ marginBottom: 32 }}>
                <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 4 }}>
                    <span className="gradient-text">Upload Medical Records</span>
                </h1>
                <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
                    Upload prescriptions, tablets, or medical reports for AI-powered analysis
                </p>
            </div>

            {/* Upload Zone */}
            <div
                className={`upload-zone ${dragOver ? 'dragover' : ''}`}
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                style={{ maxWidth: 600, margin: '0 auto 32px' }}
                id="upload-zone"
            >
                <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleChange}
                    style={{ display: 'none' }}
                    id="record-upload-input"
                />
                <div style={{ fontSize: 48, marginBottom: 16, opacity: 0.7 }}>
                    {uploading ? '⏳' : '📸'}
                </div>
                <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 8 }}>
                    {uploading ? 'Processing image...' : 'Drop your image here'}
                </div>
                <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                    or click to browse • Supported: JPEG, PNG, WebP, TIFF
                </div>
                <div style={{ marginTop: 16, display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
                    <span className="badge badge-low">💊 Tablets</span>
                    <span className="badge badge-medium">📋 Prescriptions</span>
                    <span className="badge badge-low">🧪 Lab Reports</span>
                </div>
            </div>

            {/* Results */}
            {(preview || result) && (
                <div className="animate-slideInUp" style={{ maxWidth: 700, margin: '0 auto' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: preview ? '1fr 1fr' : '1fr', gap: 20 }}>
                        {/* Image Preview */}
                        {preview && (
                            <div className="card" style={{ padding: 16 }}>
                                <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}>📸 Uploaded Image</h3>
                                <img
                                    src={preview}
                                    alt="Uploaded"
                                    style={{
                                        width: '100%',
                                        borderRadius: 'var(--radius-md)',
                                        border: '1px solid var(--border)',
                                    }}
                                />
                            </div>
                        )}

                        {/* OCR Results */}
                        {result && (
                            <div className="card" style={{ padding: 16 }}>
                                <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}>📋 Extracted Data</h3>

                                {/* Raw text */}
                                <div style={{ marginBottom: 16 }}>
                                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>Raw Text</div>
                                    <div
                                        style={{
                                            background: 'var(--bg-input)',
                                            padding: 12,
                                            borderRadius: 'var(--radius-sm)',
                                            fontSize: 13,
                                            maxHeight: 120,
                                            overflow: 'auto',
                                            whiteSpace: 'pre-wrap',
                                            border: '1px solid var(--border)',
                                        }}
                                    >
                                        {result.extracted_text || 'No text detected'}
                                    </div>
                                </div>

                                {/* Structured data */}
                                {result.structured_data && (
                                    <>
                                        <div style={{ marginBottom: 12 }}>
                                            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>
                                                💊 Medicines Found ({result.structured_data.total_items_found || 0})
                                            </div>
                                            {(result.structured_data.medicines || []).length > 0 ? (
                                                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                                                    {result.structured_data.medicines.map((m: any, i: number) => (
                                                        <div
                                                            key={i}
                                                            style={{
                                                                padding: '8px 12px',
                                                                background: 'rgba(14, 165, 233, 0.1)',
                                                                borderRadius: 'var(--radius-sm)',
                                                                fontSize: 13,
                                                                border: '1px solid rgba(14, 165, 233, 0.2)',
                                                            }}
                                                        >
                                                            <div style={{ fontWeight: 500 }}>{m.raw || m}</div>
                                                            {m.dosage && <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Dosage: {m.dosage}</div>}
                                                            {m.frequency && <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Frequency: {m.frequency}</div>}
                                                        </div>
                                                    ))}
                                                </div>
                                            ) : (
                                                <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>No medicines detected</div>
                                            )}
                                        </div>

                                        {result.structured_data.dates?.length > 0 && (
                                            <div>
                                                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>📅 Dates Found</div>
                                                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                                                    {result.structured_data.dates.map((d: string, i: number) => (
                                                        <span key={i} className="badge badge-low">{d}</span>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </>
                                )}
                            </div>
                        )}
                    </div>

                    <div style={{ textAlign: 'center', marginTop: 16, fontSize: 12, color: 'var(--text-muted)' }}>
                        ⚠️ AI-extracted data may contain errors. Always verify with your pharmacist or doctor.
                    </div>
                </div>
            )}
        </div>
    );
}
