/**
 * OmniCare AI — Voice Hook
 * Handles browser-native speech recognition and recording
 */
import { useState, useRef, useCallback, useEffect } from 'react';

interface VoiceState {
    isListening: boolean;
    isRecording: boolean;
    transcript: string;
    language: string;
    error: string | null;
}

export function useVoice() {
    const [state, setState] = useState<VoiceState>({
        isListening: false,
        isRecording: false,
        transcript: '',
        language: 'en',
        error: null,
    });

    const recognitionRef = useRef<any>(null);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const chunksRef = useRef<Blob[]>([]);

    // ── Browser Speech Recognition ────────────────
    const startListening = useCallback((lang: string = 'en') => {
        if (typeof window === 'undefined') return;

        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

        if (!SpeechRecognition) {
            setState(prev => ({ ...prev, error: 'Speech recognition not supported in this browser' }));
            return;
        }

        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.lang = lang === 'ta' ? 'ta-IN' : 'en-US';

        recognition.onstart = () => {
            setState(prev => ({ ...prev, isListening: true, error: null }));
        };

        recognition.onresult = (event: any) => {
            let transcript = '';
            for (let i = event.resultIndex; i < event.results.length; i++) {
                transcript += event.results[i][0].transcript;
            }
            setState(prev => ({ ...prev, transcript }));
        };

        recognition.onerror = (event: any) => {
            setState(prev => ({
                ...prev,
                isListening: false,
                error: `Speech error: ${event.error}`,
            }));
        };

        recognition.onend = () => {
            setState(prev => ({ ...prev, isListening: false }));
        };

        recognitionRef.current = recognition;
        recognition.start();
    }, []);

    const stopListening = useCallback(() => {
        recognitionRef.current?.stop();
        setState(prev => ({ ...prev, isListening: false }));
    }, []);

    // ── Audio Recording (for Whisper) ─────────────
    const startRecording = useCallback(async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });

            chunksRef.current = [];

            mediaRecorder.ondataavailable = (e) => {
                if (e.data.size > 0) chunksRef.current.push(e.data);
            };

            mediaRecorderRef.current = mediaRecorder;
            mediaRecorder.start();
            setState(prev => ({ ...prev, isRecording: true, error: null }));
        } catch (err: any) {
            setState(prev => ({
                ...prev,
                error: 'Microphone access denied. Please allow microphone access.',
            }));
        }
    }, []);

    const stopRecording = useCallback((): Promise<Blob> => {
        return new Promise((resolve) => {
            const recorder = mediaRecorderRef.current;
            if (!recorder) {
                resolve(new Blob());
                return;
            }

            recorder.onstop = () => {
                const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
                recorder.stream.getTracks().forEach(track => track.stop());
                setState(prev => ({ ...prev, isRecording: false }));
                resolve(blob);
            };

            recorder.stop();
        });
    }, []);

    // ── Text-to-Speech ────────────────────────────
    const speak = useCallback((text: string, lang: string = 'en') => {
        if (typeof window === 'undefined' || !window.speechSynthesis) return;

        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = lang === 'ta' ? 'ta-IN' : 'en-US';
        utterance.rate = 0.9;
        utterance.pitch = 1;
        window.speechSynthesis.speak(utterance);
    }, []);

    const clearTranscript = useCallback(() => {
        setState(prev => ({ ...prev, transcript: '', error: null }));
    }, []);

    // Cleanup
    useEffect(() => {
        return () => {
            recognitionRef.current?.stop();
            mediaRecorderRef.current?.stop();
        };
    }, []);

    return {
        ...state,
        startListening,
        stopListening,
        startRecording,
        stopRecording,
        speak,
        clearTranscript,
    };
}
