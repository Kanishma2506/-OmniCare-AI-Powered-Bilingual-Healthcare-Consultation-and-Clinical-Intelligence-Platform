/**
 * OmniCare AI — API Client
 * Handles all communication with the FastAPI backend
 */

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

interface FetchOptions extends RequestInit {
  timeout?: number;
}

class ApiClient {
  private baseUrl: string;
  private token: string | null = null;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
    if (typeof window !== 'undefined') {
      this.token = localStorage.getItem('omnicare_token');
    }
  }

  setToken(token: string) {
    this.token = token;
    if (typeof window !== 'undefined') {
      localStorage.setItem('omnicare_token', token);
    }
  }

  clearToken() {
    this.token = null;
    if (typeof window !== 'undefined') {
      localStorage.removeItem('omnicare_token');
    }
  }

  private async fetch(endpoint: string, options: FetchOptions = {}): Promise<any> {
    const { timeout = 120000, ...fetchOptions } = options;
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), timeout);

    const headers: Record<string, string> = {
      ...(fetchOptions.headers as Record<string, string>),
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    if (!(fetchOptions.body instanceof FormData)) {
      headers['Content-Type'] = 'application/json';
    }

    try {
      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        ...fetchOptions,
        headers,
        signal: controller.signal,
      });

      clearTimeout(id);

      if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.detail || `HTTP ${response.status}`);
      }

      return response.json();
    } catch (error: any) {
      clearTimeout(id);
      if (error.name === 'AbortError') {
        throw new Error('Request timed out');
      }
      throw error;
    }
  }

  // ── Auth ────────────────────────────────────
  async login(email: string, password: string) {
    const data = await this.fetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    this.setToken(data.access_token);
    return data;
  }

  async register(email: string, password: string, fullName: string, role: string = 'patient') {
    const data = await this.fetch('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, full_name: fullName, role }),
    });
    this.setToken(data.access_token);
    return data;
  }

  async demoLogin(role: string = 'patient') {
    const data = await this.fetch(`/auth/demo-login?role=${role}`, {
      method: 'POST',
    });
    this.setToken(data.access_token);
    return data;
  }

  // ── Chat ────────────────────────────────────
  async sendMessage(message: string, patientId?: string, language: string = 'en', consultationId?: string) {
    return this.fetch('/chat/', {
      method: 'POST',
      body: JSON.stringify({
        message,
        patient_id: patientId,
        language,
        consultation_id: consultationId,
      }),
    });
  }

  async getChatHistory(consultationId: string) {
    return this.fetch(`/chat/history/${consultationId}`);
  }

  async generateSummary(consultationId: string) {
    return this.fetch(`/chat/summary/${consultationId}`, { method: 'POST' });
  }

  async getConsultations(limit: number = 50) {
    return this.fetch(`/chat/consultations?limit=${limit}`);
  }

  async triageAssessment(symptoms: string, patientId?: string) {
    return this.fetch('/chat/triage', {
      method: 'POST',
      body: JSON.stringify({ message: symptoms, patient_id: patientId }),
    });
  }

  // ── Patients ────────────────────────────────
  async registerPatient(data: any) {
    return this.fetch('/patients/', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getPatients() {
    return this.fetch('/patients/');
  }

  async getPatient(patientId: string) {
    return this.fetch(`/patients/${patientId}`);
  }

  // ── Appointments ────────────────────────────
  async bookAppointment(data: any) {
    return this.fetch('/appointments/', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getAvailableSlots(date?: string) {
    const query = date ? `?date=${date}` : '';
    return this.fetch(`/appointments/slots${query}`);
  }

  async getAppointments() {
    return this.fetch('/appointments/');
  }

  async updateAppointment(appointmentId: string, data: any) {
    return this.fetch(`/appointments/${appointmentId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  // ── Upload ──────────────────────────────────
  async uploadImage(file: File, patientId?: string) {
    const formData = new FormData();
    formData.append('file', file);
    if (patientId) {
      formData.append('patient_id', patientId);
    }
    return this.fetch('/upload/image', {
      method: 'POST',
      body: formData,
    });
  }

  async uploadVoice(audioBlob: Blob) {
    const formData = new FormData();
    formData.append('file', audioBlob, 'recording.wav');
    return this.fetch('/upload/voice', {
      method: 'POST',
      body: formData,
    });
  }

  // ── Doctor Dashboard ────────────────────────
  async getDashboard() {
    return this.fetch('/doctor/dashboard');
  }

  async getAnalytics() {
    return this.fetch('/doctor/analytics');
  }

  async getPatientTimeline(patientId: string) {
    return this.fetch(`/doctor/patient/${patientId}/timeline`);
  }

  // ── Health Check ────────────────────────────
  async healthCheck() {
    return this.fetch('/health');
  }
}

export const api = new ApiClient(API_BASE);
export default api;
