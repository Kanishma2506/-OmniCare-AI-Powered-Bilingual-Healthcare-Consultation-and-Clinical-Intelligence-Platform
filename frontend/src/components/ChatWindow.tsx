'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { useVoice } from '@/lib/useVoice';
import api from '@/lib/api';

interface Message {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    timestamp: Date;
    urgencyLevel?: string;
}

interface ChatWindowProps {
    patientId?: string;
}

export default function ChatWindow({ patientId }: ChatWindowProps) {
    const [messages, setMessages] = useState<Message[]>([
        {
            id: '0',
            role: 'assistant',
            content:
                '👋 Hello! I\'m **OmniCare AI**, your bilingual healthcare assistant.\n\nI can help you with:\n- 🩺 Understanding your symptoms\n- 💊 Basic health guidance\n- 📅 Booking doctor appointments\n- 📸 Analyzing prescriptions\n\nPlease describe your symptoms, or say "வணக்கம்" to chat in Tamil.\n\n⚠️ *I am an AI assistant and do not replace professional medical advice.*',
            timestamp: new Date(),
        },
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [consultationId, setConsultationId] = useState<string | null>(null);
    const [language, setLanguage] = useState('en');
    const [showUpload, setShowUpload] = useState(false);

    const messagesEndRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLTextAreaElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const voice = useVoice();

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(scrollToBottom, [messages]);

    // Apply voice transcript
    useEffect(() => {
        if (voice.transcript) {
            setInput(voice.transcript);
        }
    }, [voice.transcript]);

    const sendMessage = useCallback(async () => {
        const trimmed = input.trim();
        if (!trimmed || isLoading) return;

        const userMsg: Message = {
            id: Date.now().toString(),
            role: 'user',
            content: trimmed,
            timestamp: new Date(),
        };
        setMessages((prev) => [...prev, userMsg]);
        setInput('');
        setIsLoading(true);

        try {
            const response = await api.sendMessage(trimmed, patientId, language, consultationId || undefined);
            const aiMsg: Message = {
                id: (Date.now() + 1).toString(),
                role: 'assistant',
                content: response.response,
                timestamp: new Date(),
                urgencyLevel: response.urgency_level,
            };
            setMessages((prev) => [...prev, aiMsg]);
            setConsultationId(response.consultation_id);

            // Auto-speak response
            // voice.speak(response.response, language);
        } catch (error: any) {
            const errorMsg: Message = {
                id: (Date.now() + 1).toString(),
                role: 'assistant',
                content: `⚠️ Connection error: ${error.message}. Please ensure the backend server is running on http://localhost:8000`,
                timestamp: new Date(),
            };
            setMessages((prev) => [...prev, errorMsg]);
        } finally {
            setIsLoading(false);
        }
    }, [input, isLoading, patientId, language, consultationId]);

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    };

    const handleVoiceToggle = () => {
        if (voice.isListening) {
            voice.stopListening();
        } else {
            voice.startListening(language);
        }
    };

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const userMsg: Message = {
            id: Date.now().toString(),
            role: 'user',
            content: `📸 Uploaded: ${file.name}`,
            timestamp: new Date(),
        };
        setMessages((prev) => [...prev, userMsg]);
        setIsLoading(true);

        try {
            const result = await api.uploadImage(file, patientId);
            const aiMsg: Message = {
                id: (Date.now() + 1).toString(),
                role: 'assistant',
                content:
                    `📋 **Prescription Analysis**\n\n` +
                    `**Extracted Text:**\n${result.extracted_text}\n\n` +
                    `**Medicines Found:** ${result.structured_data?.total_items_found || 0}\n` +
                    (result.structured_data?.medicines?.map((m: any) =>
                        `- ${m.raw || m}`
                    ).join('\n') || 'No medicines detected') +
                    `\n\n⚠️ *Please verify with your pharmacist or doctor.*`,
                timestamp: new Date(),
            };
            setMessages((prev) => [...prev, aiMsg]);
        } catch (error: any) {
            const errorMsg: Message = {
                id: (Date.now() + 1).toString(),
                role: 'assistant',
                content: `⚠️ Could not process the image: ${error.message}`,
                timestamp: new Date(),
            };
            setMessages((prev) => [...prev, errorMsg]);
        } finally {
            setIsLoading(false);
            setShowUpload(false);
        }
    };

    const formatMessage = (content: string) => {
        return content
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.*?)\*/g, '<em>$1</em>')
            .replace(/\n/g, '<br/>')
            .replace(/- (.*?)(<br\/>|$)/g, '• $1$2');
    };

    return (
        <div className="chat-container">
            {/* Header */}
            <div
                style={{
                    padding: '16px 24px',
                    background: 'var(--bg-secondary)',
                    borderBottom: '1px solid var(--border)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                }}
            >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div
                        style={{
                            width: 40,
                            height: 40,
                            borderRadius: 'var(--radius-full)',
                            background: 'linear-gradient(135deg, #059669, #10b981)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: 20,
                        }}
                    >
                        🤖
                    </div>
                    <div>
                        <h2 style={{ fontSize: 16, fontWeight: 600 }}>OmniCare AI</h2>
                        <div style={{ fontSize: 12, color: 'var(--success)', display: 'flex', alignItems: 'center', gap: 4 }}>
                            <span
                                style={{
                                    width: 6,
                                    height: 6,
                                    borderRadius: '50%',
                                    background: 'var(--success)',
                                    display: 'inline-block',
                                }}
                            />
                            Online • Bilingual (EN/TA)
                        </div>
                    </div>
                </div>

                {/* Language toggle */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <button
                        id="lang-en"
                        className={`btn ${language === 'en' ? 'btn-primary' : 'btn-secondary'}`}
                        style={{ padding: '6px 14px', fontSize: 12 }}
                        onClick={() => setLanguage('en')}
                    >
                        EN
                    </button>
                    <button
                        id="lang-ta"
                        className={`btn ${language === 'ta' ? 'btn-primary' : 'btn-secondary'}`}
                        style={{ padding: '6px 14px', fontSize: 12 }}
                        onClick={() => setLanguage('ta')}
                    >
                        தமிழ்
                    </button>
                </div>
            </div>

            {/* Messages */}
            <div className="chat-messages">
                {messages.map((msg) => (
                    <div key={msg.id} className={`chat-message ${msg.role}`}>
                        <div className={`message-avatar ${msg.role}`}>
                            {msg.role === 'user' ? '👤' : '🤖'}
                        </div>
                        <div>
                            <div
                                className={`message-content ${msg.role}`}
                                dangerouslySetInnerHTML={{ __html: formatMessage(msg.content) }}
                            />
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
                                <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                                    {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                                {msg.urgencyLevel && (
                                    <span className={`badge badge-${msg.urgencyLevel}`}>
                                        {msg.urgencyLevel === 'emergency' ? '🔴' : msg.urgencyLevel === 'medium' ? '🟡' : '🟢'}
                                        {' '}{msg.urgencyLevel.toUpperCase()}
                                    </span>
                                )}
                                {msg.role === 'assistant' && (
                                    <button
                                        onClick={() => voice.speak(msg.content.replace(/[*#_`]/g, ''), language)}
                                        style={{
                                            background: 'none',
                                            border: 'none',
                                            cursor: 'pointer',
                                            fontSize: 14,
                                            opacity: 0.5,
                                            transition: 'opacity 0.2s',
                                        }}
                                        onMouseEnter={(e) => (e.currentTarget.style.opacity = '1')}
                                        onMouseLeave={(e) => (e.currentTarget.style.opacity = '0.5')}
                                        title="Read aloud"
                                    >
                                        🔊
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                ))}

                {isLoading && (
                    <div className="chat-message assistant animate-fadeIn">
                        <div className="message-avatar assistant">🤖</div>
                        <div className="message-content assistant">
                            <div className="typing-indicator">
                                <div className="typing-dot" />
                                <div className="typing-dot" />
                                <div className="typing-dot" />
                            </div>
                        </div>
                    </div>
                )}

                <div ref={messagesEndRef} />
            </div>

            {/* Input area */}
            <div className="chat-input-area">
                {/* Quick actions */}
                <div
                    style={{
                        display: 'flex',
                        gap: 8,
                        marginBottom: 12,
                        maxWidth: 900,
                        margin: '0 auto 12px',
                        flexWrap: 'wrap',
                    }}
                >
                    {messages.length <= 2 && (
                        <>
                            <button
                                className="btn btn-secondary"
                                style={{ fontSize: 12, padding: '6px 12px' }}
                                onClick={() => { setInput('I have a headache and fever since yesterday'); }}
                            >
                                🤒 Headache & Fever
                            </button>
                            <button
                                className="btn btn-secondary"
                                style={{ fontSize: 12, padding: '6px 12px' }}
                                onClick={() => { setInput('I have stomach pain after eating'); }}
                            >
                                🤢 Stomach Pain
                            </button>
                            <button
                                className="btn btn-secondary"
                                style={{ fontSize: 12, padding: '6px 12px' }}
                                onClick={() => { setInput('எனக்கு தலைவலி மற்றும் காய்ச்சல் உள்ளது'); }}
                            >
                                🗣️ Tamil Demo
                            </button>
                        </>
                    )}
                </div>

                <div className="chat-input-wrapper">
                    {/* Upload button */}
                    <button
                        className="voice-btn"
                        onClick={() => fileInputRef.current?.click()}
                        title="Upload image"
                        id="upload-btn"
                    >
                        📎
                    </button>
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        style={{ display: 'none' }}
                        id="file-input"
                    />

                    {/* Voice button */}
                    <button
                        className={`voice-btn ${voice.isListening ? 'recording' : ''}`}
                        onClick={handleVoiceToggle}
                        title={voice.isListening ? 'Stop listening' : 'Start voice input'}
                        id="voice-btn"
                    >
                        {voice.isListening ? '⏹️' : '🎤'}
                    </button>

                    {/* Text input */}
                    <textarea
                        ref={inputRef}
                        className="chat-input"
                        placeholder={
                            language === 'ta'
                                ? 'உங்கள் அறிகுறிகளை விவரிக்கவும்...'
                                : 'Describe your symptoms...'
                        }
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={handleKeyDown}
                        rows={1}
                        id="chat-input"
                    />

                    {/* Send button */}
                    <button
                        className="btn btn-primary btn-icon"
                        onClick={sendMessage}
                        disabled={!input.trim() || isLoading}
                        style={{ opacity: input.trim() ? 1 : 0.5 }}
                        id="send-btn"
                    >
                        ➤
                    </button>
                </div>

                {/* Voice error */}
                {voice.error && (
                    <div
                        style={{
                            textAlign: 'center',
                            fontSize: 12,
                            color: 'var(--warning)',
                            marginTop: 8,
                        }}
                    >
                        {voice.error}
                    </div>
                )}
            </div>
        </div>
    );
}
