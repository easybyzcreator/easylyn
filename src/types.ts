export interface Patient {
  id: string;
  name: string;
  age: number;
  schooling: string;
  notes: string;
  createdAt: string;
  // New optional fields
  birthDate?: string;
  responsibleName?: string;
  responsibleContact?: string;
  responsibleEmail?: string;
  address?: string;
  schoolName?: string;
  photoUrl?: string;
}

export interface ClinicSettings {
  logoUrl: string;
  clinicName: string;
  professionalName: string;
  registrationNumber: string;
  signatureUrl: string;
  clinicPresentation: string;
  professionalPhotoUrl: string;
  availableDays: string[];
  availableHours: string[];
  serviceDurations: Record<string, number>;
  servicesList?: Array<{ name: string; duration: number }>;
  blockedHours?: string[];
  blockedDates?: string[];
}

export type TestId = 'go-no-go' | 'stroop' | 'visual-search' | 'corsi';

export interface TestResult {
  testId: TestId;
  name: string;
  accuracy: number; // 0 to 100
  avgReactionTime: number; // in milliseconds
  score: number;
  metrics: {
    correct?: number;
    incorrect?: number;
    omissions?: number;
    commissions?: number;
    sequenceLength?: number; // for Corsi
    completedTrials?: number;
  };
}

export interface AIReport {
  analysis: string;
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
  createdAt: string;
}

export interface Booking {
  id: string;
  patientName: string;
  patientContact: string;
  dateTime: string;
  service: string;
  notes?: string;
  status: 'pending' | 'confirmed' | 'cancelled';
  createdAt: string;
}

export interface Session {
  id: string;
  patientId: string;
  status: 'pending' | 'completed';
  tests: TestId[];
  results: Record<string, TestResult>;
  aiReport?: AIReport;
  createdAt: string;
  completedAt?: string;
}

export interface Consultation {
  id: string;
  patientId: string;
  transcript: string;
  audioUrl?: string;
  createdAt: string;
  duration: string;
  record?: {
    queixaPrincipal: string;
    historicoClinico: string;
    observacoesComportamento: string;
    funcoesCognitivas: string;
    hipoteseDiagnostica: string;
    metasTerapeuticas: string;
    planoIntervencao: string;
    observacoesFinais: string;
  };
  chatHistory?: Array<{ role: 'user' | 'model'; text: string }>;
}

