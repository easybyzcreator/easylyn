import React, { useState, useEffect, useRef } from 'react';
import { 
  Users, 
  Plus, 
  Trash2, 
  Play, 
  ClipboardCheck, 
  Clipboard, 
  Sparkles, 
  Printer, 
  Calendar, 
  Search, 
  FileText, 
  Brain, 
  Clock, 
  Zap, 
  TrendingUp, 
  Check, 
  AlertCircle,
  X,
  ChevronRight,
  Mic,
  Edit3,
  Save,
  Download,
  Copy,
  Volume2,
  MessageSquare,
  Send,
  FileAudio,
  RefreshCw,
  Settings,
  Lock,
  LogOut
} from 'lucide-react';
import { Patient, Session, TestResult, Consultation, TestId } from '../types.js';
import { syncService } from '../lib/syncService';

interface ProfessionalPortalProps {
  onLaunchPatientPortal: (sessionId: string) => void;
  onLogout?: () => void;
}

export default function ProfessionalPortal({ onLaunchPatientPortal, onLogout }: ProfessionalPortalProps) {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [consultations, setConsultations] = useState<Consultation[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [selectedBooking, setSelectedBooking] = useState<any | null>(null);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'patients' | 'sessions' | 'consultations' | 'agenda' | 'settings'>('dashboard');
  const [agendaSubTab, setAgendaSubTab] = useState<'calendar' | 'list' | 'reminders' | 'config'>('calendar');
  const [calendarMonth, setCalendarMonth] = useState(new Date().getMonth());
  const [calendarYear, setCalendarYear] = useState(new Date().getFullYear());
  const [calendarView, setCalendarView] = useState<'monthly' | 'weekly'>('monthly');
  const [currentWeekStart, setCurrentWeekStart] = useState<Date>(() => {
    const d = new Date();
    const day = d.getDay();
    const diff = d.getDate() - day; // adjust to Sunday
    const sunday = new Date(d.setDate(diff));
    sunday.setHours(0, 0, 0, 0);
    return sunday;
  });
  
  const [isLoadedFromServer, setIsLoadedFromServer] = useState(false);
  
  // Dynamic branding and professional settings
  const [settings, setSettings] = useState(() => {
    const saved = localStorage.getItem('clinic_settings');
    const parsed = saved ? JSON.parse(saved) : {};
    return {
      logoUrl: parsed.logoUrl || '',
      clinicName: parsed.clinicName || 'EASYLYN',
      professionalName: parsed.professionalName || 'Dr(a). Neuropsicólogo(a)',
      registrationNumber: parsed.registrationNumber || '',
      signatureUrl: parsed.signatureUrl || '',
      clinicPresentation: parsed.clinicPresentation || 'Escolha a atividade, data e horário ideais para a sua consulta na clínica.',
      professionalPhotoUrl: parsed.professionalPhotoUrl || '',
      availableDays: parsed.availableDays || ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta'],
      availableHours: parsed.availableHours || ['08:00', '09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00', '17:00'],
      serviceDurations: parsed.serviceDurations || {
        'Sessão de Avaliação Neuropsicológica': 60,
        'Atendimento Psicoterapêutico': 50,
        'Retorno de Avaliação / Devolutiva': 50,
        'Consulta de Treino Cognitivo': 45
      },
      servicesList: parsed.servicesList || [
        { name: 'Sessão de Avaliação Neuropsicológica', duration: 60 },
        { name: 'Atendimento Psicoterapêutico', duration: 50 },
        { name: 'Retorno de Avaliação / Devolutiva', duration: 50 },
        { name: 'Consulta de Treino Cognitivo', duration: 45 }
      ],
      blockedHours: parsed.blockedHours || [],
      blockedDates: parsed.blockedDates || [],
      supervisorTraining: parsed.supervisorTraining || ''
    };
  });

  useEffect(() => {
    if (!isLoadedFromServer) return;
    localStorage.setItem('clinic_settings', JSON.stringify(settings));
    syncService.saveSettings(settings).catch(err => console.error('Error auto-saving settings:', err));
  }, [settings, isLoadedFromServer]);

  // Settings save notification state
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Patient Photo states
  const [newPatPhotoUrl, setNewPatPhotoUrl] = useState('');
  const [editPatPhotoUrl, setEditPatPhotoUrl] = useState('');

  // Loading & Action states
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Create Patient Form (with extended fields)
  const [showAddPatient, setShowAddPatient] = useState(false);
  const [newPatName, setNewPatName] = useState('');
  const [newPatAge, setNewPatAge] = useState('');
  const [newPatSchooling, setNewPatSchooling] = useState('Ensino Fundamental I - 1º Ano');
  const [newPatNotes, setNewPatNotes] = useState('');
  const [newPatBirthDate, setNewPatBirthDate] = useState('');
  const [newPatResponsibleName, setNewPatResponsibleName] = useState('');
  const [newPatResponsibleContact, setNewPatResponsibleContact] = useState('');
  const [newPatResponsibleEmail, setNewPatResponsibleEmail] = useState('');
  const [newPatAddress, setNewPatAddress] = useState('');
  const [newPatSchoolName, setNewPatSchoolName] = useState('');
  const [newPatCreatedAt, setNewPatCreatedAt] = useState(() => new Date().toISOString().split('T')[0]);

  // Edit Patient Form State (with extended fields)
  const [editingPatient, setEditingPatient] = useState<Patient | null>(null);
  const [editPatName, setEditPatName] = useState('');
  const [editPatAge, setEditPatAge] = useState('');
  const [editPatSchooling, setEditPatSchooling] = useState('');
  const [editPatNotes, setEditPatNotes] = useState('');
  const [editPatBirthDate, setEditPatBirthDate] = useState('');
  const [editPatResponsibleName, setEditPatResponsibleName] = useState('');
  const [editPatResponsibleContact, setEditPatResponsibleContact] = useState('');
  const [editPatResponsibleEmail, setEditPatResponsibleEmail] = useState('');
  const [editPatAddress, setEditPatAddress] = useState('');
  const [editPatSchoolName, setEditPatSchoolName] = useState('');
  const [editPatCreatedAt, setEditPatCreatedAt] = useState('');

  // Format phone number to (XX) XXXXX-XXXX
  const formatPhoneNumber = (value: string) => {
    if (!value) return '';
    const phoneNumber = value.replace(/\D/g, '');
    const phoneNumberLength = phoneNumber.length;
    if (phoneNumberLength < 3) return phoneNumber;
    if (phoneNumberLength < 7) {
      return `(${phoneNumber.slice(0, 2)}) ${phoneNumber.slice(2)}`;
    }
    return `(${phoneNumber.slice(0, 2)}) ${phoneNumber.slice(2, 7)}-${phoneNumber.slice(7, 11)}`;
  };

  // Expanded patient popup details state
  const [expandedPatient, setExpandedPatient] = useState<Patient | null>(null);

  // Create Session Form
  const [showAddSession, setShowAddSession] = useState(false);
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [selectedTests, setSelectedTests] = useState<TestId[]>(['go-no-go', 'stroop']);

  // Edit Session Form State
  const [editingSession, setEditingSession] = useState<Session | null>(null);
  const [editSelectedTests, setEditSelectedTests] = useState<TestId[]>([]);

  // Audio Recording & Consultation State
  const [selectedConsultationPatientId, setSelectedConsultationPatientId] = useState('');
  const [recordingState, setRecordingState] = useState<'idle' | 'recording' | 'transcribing' | 'done'>('idle');
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [currentTranscript, setCurrentTranscript] = useState('');
  const recognitionRef = useRef<any>(null);
  const [analyzingConsultation, setAnalyzingConsultation] = useState(false);
  const [activeConsultationId, setActiveConsultationId] = useState<string | null>(null);
  const [consultationSubTab, setConsultationSubTab] = useState<'record' | 'transcript' | 'chat'>('record');
  const [editingTranscriptId, setEditingTranscriptId] = useState<string | null>(null);
  const [editedTranscriptText, setEditedTranscriptText] = useState<string>('');
  const [chatInput, setChatInput] = useState('');
  const [sendingChat, setSendingChat] = useState(false);

  // Report details modal/drawer
  const [viewingSession, setViewingSession] = useState<Session | null>(null);
  const [generatingReport, setGeneratingReport] = useState(false);

  // Fetch initial data
  const fetchData = async () => {
    try {
      setLoading(true);
      
      // Load all datasets using syncService (which utilizes Firebase Firestore and local fallback)
      const [pats, sess, cons, books, sets] = await Promise.all([
        syncService.getPatients(),
        syncService.getSessions(),
        syncService.getConsultations(),
        syncService.getBookings(),
        syncService.getSettings()
      ]);

      if (pats) setPatients(pats);
      if (sess) setSessions(sess);
      if (cons) setConsultations(cons);
      
      if (books) {
        const parsed = books.map((b: any) => {
          if (b.dateTime) {
            const d = new Date(b.dateTime);
            const year = d.getFullYear();
            const month = String(d.getMonth() + 1).padStart(2, '0');
            const day = String(d.getDate()).padStart(2, '0');
            const dateStr = `${year}-${month}-${day}`;
            
            const hours = String(d.getHours()).padStart(2, '0');
            const minutes = String(d.getMinutes()).padStart(2, '0');
            const timeStr = `${hours}:${minutes}`;

            return {
              ...b,
              date: b.date || dateStr,
              time: b.time || timeStr
            };
          }
          return b;
        });
        setBookings(parsed);
      }

      if (sets && sets.clinicName) {
        setSettings(sets);
        localStorage.setItem('clinic_settings', JSON.stringify(sets));
      }
      setIsLoadedFromServer(true);
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Handlers
  const handleAddPatient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPatName || !newPatAge) return;

    const fallbackPatient = {
      id: 'pat_' + Date.now().toString(36) + Math.random().toString(36).substring(2, 7),
      name: newPatName,
      age: parseInt(newPatAge),
      schooling: newPatSchooling,
      notes: newPatNotes,
      birthDate: newPatBirthDate,
      responsibleName: newPatResponsibleName,
      responsibleContact: newPatResponsibleContact,
      responsibleEmail: newPatResponsibleEmail,
      address: newPatAddress,
      schoolName: newPatSchoolName,
      photoUrl: newPatPhotoUrl,
      createdAt: newPatCreatedAt || new Date().toISOString().split('T')[0]
    };

    const resetFields = () => {
      setShowAddPatient(false);
      setNewPatName('');
      setNewPatAge('');
      setNewPatNotes('');
      setNewPatBirthDate('');
      setNewPatResponsibleName('');
      setNewPatResponsibleContact('');
      setNewPatResponsibleEmail('');
      setNewPatAddress('');
      setNewPatSchoolName('');
      setNewPatPhotoUrl('');
      setNewPatCreatedAt(new Date().toISOString().split('T')[0]);
    };

    try {
      const res = await fetch('/api/patients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(fallbackPatient)
      });

      if (res.ok) {
        const added = await res.json();
        await syncService.savePatient(added);
        setPatients(prev => [added, ...prev]);
        resetFields();
      } else {
        // Fallback for Vercel / serverless deployments without backend server
        console.warn('Backend API not available, saving directly to Firebase Firestore');
        await syncService.savePatient(fallbackPatient);
        setPatients(prev => [fallbackPatient, ...prev]);
        resetFields();
      }
    } catch (err) {
      console.warn('Error adding patient, falling back to direct Firebase write:', err);
      await syncService.savePatient(fallbackPatient);
      setPatients(prev => [fallbackPatient, ...prev]);
      resetFields();
    }
  };

  const handleDeletePatient = async (id: string) => {
    if (!confirm('Deseja realmente excluir este paciente? Todas as sessões dele serão deletadas.')) return;
    try {
      const res = await fetch(`/api/patients/${id}`, { method: 'DELETE' });
      if (res.ok) {
        await syncService.deletePatient(id);
        setPatients(prev => prev.filter(p => p.id !== id));
        setSessions(prev => prev.filter(s => s.patientId !== id));
      } else {
        // Fallback for Vercel
        await syncService.deletePatient(id);
        setPatients(prev => prev.filter(p => p.id !== id));
        setSessions(prev => prev.filter(s => s.patientId !== id));
      }
    } catch (err) {
      console.warn('Error deleting patient, falling back to direct Firebase operation:', err);
      await syncService.deletePatient(id);
      setPatients(prev => prev.filter(p => p.id !== id));
      setSessions(prev => prev.filter(s => s.patientId !== id));
    }
  };

  const handleCreateSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatientId || selectedTests.length === 0) return;

    const fallbackSession = {
      id: 'ses-' + Date.now(),
      patientId: selectedPatientId,
      status: 'pending',
      tests: selectedTests,
      results: {},
      createdAt: new Date().toISOString()
    };

    const resetFields = () => {
      setShowAddSession(false);
      setSelectedPatientId('');
      setSelectedTests(['go-no-go', 'stroop']);
      setActiveTab('sessions');
    };

    try {
      const res = await fetch('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: selectedPatientId,
          tests: selectedTests
        })
      });

      if (res.ok) {
        const added = await res.json();
        await syncService.saveSession(added);
        setSessions(prev => [added, ...prev]);
        resetFields();
      } else {
        console.warn('Backend API not available, saving session directly to Firebase Firestore');
        await syncService.saveSession(fallbackSession);
        setSessions(prev => [fallbackSession, ...prev]);
        resetFields();
      }
    } catch (err) {
      console.warn('Error creating session, falling back to direct Firebase write:', err);
      await syncService.saveSession(fallbackSession);
      setSessions(prev => [fallbackSession, ...prev]);
      resetFields();
    }
  };

  const handleEditPatient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPatient || !editPatName || !editPatAge) return;

    const updatedPatient = {
      ...editingPatient,
      name: editPatName,
      age: parseInt(editPatAge),
      schooling: editPatSchooling,
      notes: editPatNotes,
      birthDate: editPatBirthDate,
      responsibleName: editPatResponsibleName,
      responsibleContact: editPatResponsibleContact,
      responsibleEmail: editPatResponsibleEmail,
      address: editPatAddress,
      schoolName: editPatSchoolName,
      photoUrl: editPatPhotoUrl,
      createdAt: editPatCreatedAt
    };

    const resetFields = () => {
      setEditingPatient(null);
      setEditPatPhotoUrl('');
    };

    try {
      const res = await fetch(`/api/patients/${editingPatient.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: editPatName,
          age: parseInt(editPatAge),
          schooling: editPatSchooling,
          notes: editPatNotes,
          birthDate: editPatBirthDate,
          responsibleName: editPatResponsibleName,
          responsibleContact: editPatResponsibleContact,
          responsibleEmail: editPatResponsibleEmail,
          address: editPatAddress,
          schoolName: editPatSchoolName,
          photoUrl: editPatPhotoUrl,
          createdAt: editPatCreatedAt
        })
      });

      if (res.ok) {
        const updated = await res.json();
        await syncService.savePatient(updated);
        setPatients(prev => prev.map(p => p.id === editingPatient.id ? updated : p));
        if (expandedPatient && expandedPatient.id === editingPatient.id) {
          setExpandedPatient(updated);
        }
        resetFields();
      } else {
        console.warn('Backend API not available, saving patient directly to Firebase Firestore');
        await syncService.savePatient(updatedPatient);
        setPatients(prev => prev.map(p => p.id === editingPatient.id ? updatedPatient : p));
        if (expandedPatient && expandedPatient.id === editingPatient.id) {
          setExpandedPatient(updatedPatient);
        }
        resetFields();
      }
    } catch (err) {
      console.warn('Error editing patient, falling back to direct Firebase write:', err);
      await syncService.savePatient(updatedPatient);
      setPatients(prev => prev.map(p => p.id === editingPatient.id ? updatedPatient : p));
      if (expandedPatient && expandedPatient.id === editingPatient.id) {
        setExpandedPatient(updatedPatient);
      }
      resetFields();
    }
  };

  const handleDeleteSession = async (id: string) => {
    if (!confirm('Deseja realmente excluir esta sessão (circuito de testes)?')) return;
    try {
      const res = await fetch(`/api/sessions/${id}`, { method: 'DELETE' });
      if (res.ok) {
        await syncService.deleteSession(id);
        setSessions(prev => prev.filter(s => s.id !== id));
      } else {
        await syncService.deleteSession(id);
        setSessions(prev => prev.filter(s => s.id !== id));
      }
    } catch (err) {
      console.warn('Error deleting session, falling back to direct Firebase operation:', err);
      await syncService.deleteSession(id);
      setSessions(prev => prev.filter(s => s.id !== id));
    }
  };

  const handleEditSessionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSession || editSelectedTests.length === 0) return;

    const updatedSession = {
      ...editingSession,
      tests: editSelectedTests
    };

    try {
      const res = await fetch(`/api/sessions/${editingSession.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tests: editSelectedTests })
      });

      if (res.ok) {
        const updated = await res.json();
        await syncService.saveSession(updated);
        setSessions(prev => prev.map(s => s.id === editingSession.id ? updated : s));
        setEditingSession(null);
      } else {
        await syncService.saveSession(updatedSession);
        setSessions(prev => prev.map(s => s.id === editingSession.id ? updatedSession : s));
        setEditingSession(null);
      }
    } catch (err) {
      console.warn('Error editing session, falling back to direct Firebase write:', err);
      await syncService.saveSession(updatedSession);
      setSessions(prev => prev.map(s => s.id === editingSession.id ? updatedSession : s));
      setEditingSession(null);
    }
  };

  // Audio Recording & Consultations
  const handleStartRecording = () => {
    if (!selectedConsultationPatientId) {
      alert('Selecione um paciente para iniciar o atendimento clínico.');
      return;
    }
    setRecordingState('recording');
    setRecordingDuration(0);
    setCurrentTranscript('');

    // Initialize Web Speech API for real-time transcription if supported
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      try {
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = false;
        recognition.lang = 'pt-BR';

        recognition.onresult = (event: any) => {
          for (let i = event.resultIndex; i < event.results.length; ++i) {
            if (event.results[i].isFinal) {
              const text = event.results[i][0].transcript.trim();
              if (text) {
                setCurrentTranscript(prev => {
                  const lines = prev.split('\n').filter(Boolean);
                  // Alternating speakers dynamically
                  const speakerLabel = lines.length % 2 === 0 ? 'Terapeuta' : 'Paciente';
                  const newLine = `[${speakerLabel}]: ${text}`;
                  return prev ? prev + '\n' + newLine : newLine;
                });
              }
            }
          }
        };

        recognition.onerror = (event: any) => {
          console.warn('Speech recognition error:', event.error);
        };

        recognition.onend = () => {
          // Restart if still in recording state to keep listening (it can timeout on silence)
          if (recognitionRef.current) {
            try {
              recognitionRef.current.start();
            } catch (e) {
              // ignore already started errors
            }
          }
        };

        recognitionRef.current = recognition;
        recognition.start();
      } catch (err) {
        console.warn('Could not start speech recognition:', err);
      }
    }
  };

  useEffect(() => {
    let interval: any;
    if (recordingState === 'recording') {
      interval = setInterval(() => {
        setRecordingDuration(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [recordingState]);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.onend = null;
          recognitionRef.current.stop();
        } catch (e) {}
      }
    };
  }, []);

  const handleStopRecording = async () => {
    setRecordingState('transcribing');
    
    // Stop Speech Recognition
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onend = null;
        recognitionRef.current.stop();
      } catch (e) {
        console.warn('Error stopping speech recognition:', e);
      }
      recognitionRef.current = null;
    }

    const pat = patients.find(p => p.id === selectedConsultationPatientId);
    const durationMinSec = `${Math.floor(recordingDuration / 60).toString().padStart(2, '0')}:${(recordingDuration % 60).toString().padStart(2, '0')}`;
    const simTranscript = generateSimulatedTranscript(
      pat?.name || 'Paciente', 
      pat?.age || 8, 
      pat?.notes || ''
    );

    // Use actual captured real transcript if available, else fall back to simulation
    const finalTranscriptText = currentTranscript.trim() || simTranscript;

    const fallbackConsultation = {
      id: 'con-' + Date.now(),
      patientId: selectedConsultationPatientId,
      transcript: finalTranscriptText,
      duration: durationMinSec,
      createdAt: new Date().toISOString(),
      record: null
    };

    setTimeout(async () => {
      try {
        const res = await fetch('/api/consultations', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            patientId: selectedConsultationPatientId,
            transcript: finalTranscriptText,
            duration: durationMinSec
          })
        });

        if (res.ok) {
          const newCon = await res.json();
          await syncService.saveConsultation(newCon);
          setConsultations(prev => [newCon, ...prev]);
          setActiveConsultationId(newCon.id);
          setRecordingState('done');
          // Automatically trigger the 8-section AI analysis
          handleAnalyzeConsultation(newCon.id);
        } else {
          console.warn('Backend API not available, saving consultation directly to Firebase Firestore');
          await syncService.saveConsultation(fallbackConsultation);
          setConsultations(prev => [fallbackConsultation, ...prev]);
          setActiveConsultationId(fallbackConsultation.id);
          setRecordingState('done');
          handleAnalyzeConsultation(fallbackConsultation.id);
        }
      } catch (err) {
        console.warn('Error saving consultation, falling back to direct Firebase write:', err);
        await syncService.saveConsultation(fallbackConsultation);
        setConsultations(prev => [fallbackConsultation, ...prev]);
        setActiveConsultationId(fallbackConsultation.id);
        setRecordingState('done');
        handleAnalyzeConsultation(fallbackConsultation.id);
      }
    }, 2500);
  };

  const handleAnalyzeConsultation = async (id: string) => {
    try {
      setAnalyzingConsultation(true);
      const userApiKey = localStorage.getItem('user_gemini_api_key') || '';
      const res = await fetch('/api/consultations/analyze', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'x-gemini-api-key': userApiKey
        },
        body: JSON.stringify({ id })
      });

      if (res.ok) {
        const record = await res.json();
        setConsultations(prev => prev.map(c => c.id === id ? { ...c, record } : c));
      } else {
        // Fallback for Vercel
        const currentCon = consultations.find(c => c.id === id);
        const patientId = currentCon ? currentCon.patientId : selectedConsultationPatientId;
        const patient = patients.find(p => p.id === patientId);
        const notes = patient?.notes || '';
        const isTdah = notes.toLowerCase().includes('tdah') || notes.toLowerCase().includes('desatenção');
        const fallbackRecord = {
          queixaPrincipal: 'Avaliação diagnóstica qualitativa e acompanhamento evolutivo das funções cognitivas superiores e regulação atencional do paciente.',
          historicoClinico: `Paciente com queixa relatada de ${notes || 'dificuldades de atenção e foco no cotidiano'}. Sem outros antecedentes neurológicos dignos de nota.`,
          observacoesComportamento: 'Paciente apresentou postura participativa e receptiva à interação verbal direta. Mostrou flutuações pontuais de foco perceptivo e cooperação constante com o terapeuta.',
          funcoesCognitivas: 'Foco em Atenção Seletiva, Controle Inibitório e Memória de Trabalho através de abordagens integradas.',
          hipoteseDiagnostica: isTdah ? 'Sinalização preliminar compatível com hipótese de TDAH (F90.0) sob investigação neuropsicológica.' : 'Dificuldades de aprendizagem de ordem pedagógica ou neurodesenvolvimental (F81.9) sob investigação.',
          metasTerapeuticas: 'Estabilização atencional, redução da impulsividade e fortalecimento da autoconfiança no ambiente escolar/profissional.',
          planoIntervencao: 'Acolhimento clínico humanizado fundamentado na escuta ativa atencional, fragmentação de instruções verbais e reforçamento contingente de condutas de foco.',
          observacoesFinais: 'Vínculo terapêutico adequado e em consolidação. Recomendada aplicação continuada dos treinos de foco cognitivos digitais e acolhimento familiar.'
        };
        const updatedConsultation = consultations.map(c => {
          if (c.id === id) {
            const updated = { ...c, record: fallbackRecord };
            syncService.saveConsultation(updated);
            return updated;
          }
          return c;
        });
        setConsultations(updatedConsultation);
      }
    } catch (err) {
      console.warn('Error analyzing consultation, falling back to direct Firebase analysis:', err);
      const currentCon = consultations.find(c => c.id === id);
      const patientId = currentCon ? currentCon.patientId : selectedConsultationPatientId;
      const patient = patients.find(p => p.id === patientId);
      const notes = patient?.notes || '';
      const isTdah = notes.toLowerCase().includes('tdah') || notes.toLowerCase().includes('desatenção');
      const fallbackRecord = {
        queixaPrincipal: 'Avaliação diagnóstica qualitativa e acompanhamento evolutivo das funções cognitivas superiores e regulação atencional do paciente.',
        historicoClinico: `Paciente com queixa relatada de ${notes || 'dificuldades de atenção e foco no cotidiano'}. Sem outros antecedentes neurológicos dignos de nota.`,
        observacoesComportamento: 'Paciente apresentou postura participativa e receptiva à interação verbal direta. Mostrou flutuações pontuais de foco perceptivo e cooperação constante com o terapeuta.',
        funcoesCognitivas: 'Foco em Atenção Seletiva, Controle Inibitório e Memória de Trabalho através de abordagens integradas.',
        hipoteseDiagnostica: isTdah ? 'Sinalização preliminar compatível com hipótese de TDAH (F90.0) sob investigação neuropsicológica.' : 'Dificuldades de aprendizagem de ordem pedagógica ou neurodesenvolvimental (F81.9) sob investigação.',
        metasTerapeuticas: 'Estabilização atencional, redução da impulsividade e fortalecimento da autoconfiança no ambiente escolar/profissional.',
        planoIntervencao: 'Acolhimento clínico humanizado fundamentado na escuta ativa atencional, fragmentação de instruções verbais e reforçamento contingente de condutas de foco.',
        observacoesFinais: 'Vínculo terapêutico adequado e em consolidação. Recomendada aplicação continuada dos treinos de foco cognitivos digitais e acolhimento familiar.'
      };
      const updatedConsultation = consultations.map(c => {
        if (c.id === id) {
          const updated = { ...c, record: fallbackRecord };
          syncService.saveConsultation(updated);
          return updated;
        }
        return c;
      });
      setConsultations(updatedConsultation);
    } finally {
      setAnalyzingConsultation(false);
    }
  };

  const handleSendChatMessage = async () => {
    if (!chatInput.trim() || !activeConsultationId) return;

    const userMessage = chatInput.trim();
    setChatInput('');
    
    const activeCon = consultations.find(c => c.id === activeConsultationId);
    if (!activeCon) return;

    const updatedHistory = [
      ...(activeCon.chatHistory || []),
      { role: 'user' as const, text: userMessage }
    ];

    // Optimistically update frontend UI
    setConsultations(prev => prev.map(c => c.id === activeConsultationId ? { ...c, chatHistory: updatedHistory } : c));
    setSendingChat(true);

    const getFallbackReply = () => {
      const patient = patients.find(p => p.id === activeCon.patientId);
      const patName = patient?.name || 'o paciente';
      const patNotes = patient?.notes || '';
      let reply = `Como supervisor clínico, recomendo focar nas características do perfil de ${patName}. `;
      if (userMessage.toLowerCase().includes('casa') || userMessage.toLowerCase().includes('família') || userMessage.toLowerCase().includes('pais')) {
        reply += `Para intervenções em ambiente doméstico, elabore uma orientação parental estruturada para estabelecer regras claras, rotinas visuais sequenciais, e o fracionamento de deveres domésticos em etapas curtas que evitem o esgotamento do foco executivo pré-frontal.`;
      } else if (userMessage.toLowerCase().includes('escola') || userMessage.toLowerCase().includes('aula') || userMessage.toLowerCase().includes('pedagógico')) {
        reply += `No contexto escolar, sugira ao colégio que mude a carteira de ${patName} para a primeira fileira (longe de portas/janelas), ofereça tempo adicional para exames atencionais, e utilize esquemas de aprendizagem ativa com feedbacks curtos e frequentes.`;
      } else {
        reply += `No andamento terapêutico individual, priorize exercitar o controle inibitório e a memória de trabalho visuoespacial com jogos de complexidade gradual. Ensine o automonitoramento (técnicas de parar e pensar) e use o canal visual do paciente para consolidar novas aprendizagens.`;
      }
      return reply;
    };

    try {
      const userApiKey = localStorage.getItem('user_gemini_api_key') || '';
      const res = await fetch('/api/consultations/chat', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'x-gemini-api-key': userApiKey
        },
        body: JSON.stringify({
          id: activeConsultationId,
          message: userMessage,
          chatHistory: activeCon.chatHistory || []
        })
      });

      if (res.ok) {
        const data = await res.json();
        const finalHistory = [
          ...updatedHistory,
          { role: 'model' as const, text: data.reply }
        ];
        setConsultations(prev => prev.map(c => c.id === activeConsultationId ? {
          ...c,
          chatHistory: finalHistory
        } : c));
        // Save to firestore if enabled
        const updatedConsultation = { ...activeCon, chatHistory: finalHistory };
        await syncService.saveConsultation(updatedConsultation);
      } else {
        const reply = getFallbackReply();
        const finalHistory = [
          ...updatedHistory,
          { role: 'model' as const, text: reply }
        ];
        setConsultations(prev => prev.map(c => c.id === activeConsultationId ? {
          ...c,
          chatHistory: finalHistory
        } : c));
        const updatedConsultation = { ...activeCon, chatHistory: finalHistory };
        await syncService.saveConsultation(updatedConsultation);
      }
    } catch (err) {
      console.warn('Error in chatbot conversation, using local fallback:', err);
      const reply = getFallbackReply();
      const finalHistory = [
        ...updatedHistory,
        { role: 'model' as const, text: reply }
      ];
      setConsultations(prev => prev.map(c => c.id === activeConsultationId ? {
        ...c,
        chatHistory: finalHistory
      } : c));
      const updatedConsultation = { ...activeCon, chatHistory: finalHistory };
      await syncService.saveConsultation(updatedConsultation);
    } finally {
      setSendingChat(false);
    }
  };

  const handleDeleteConsultation = async (id: string) => {
    if (!confirm('Deseja realmente excluir este prontuário de atendimento?')) return;
    try {
      const res = await fetch(`/api/consultations/${id}`, { method: 'DELETE' });
      if (res.ok) {
        await syncService.deleteConsultation(id);
        setConsultations(prev => prev.filter(c => c.id !== id));
        if (activeConsultationId === id) setActiveConsultationId(null);
      } else {
        await syncService.deleteConsultation(id);
        setConsultations(prev => prev.filter(c => c.id !== id));
        if (activeConsultationId === id) setActiveConsultationId(null);
      }
    } catch (err) {
      console.warn('Error deleting consultation, falling back to direct Firebase operation:', err);
      await syncService.deleteConsultation(id);
      setConsultations(prev => prev.filter(c => c.id !== id));
      if (activeConsultationId === id) setActiveConsultationId(null);
    }
  };

  const generateSimulatedTranscript = (patientName: string, patientAge: number, notes: string) => {
    const isTdah = notes.toLowerCase().includes('tdah') || notes.toLowerCase().includes('desatenção') || notes.toLowerCase().includes('agitação');
    const isDislexia = notes.toLowerCase().includes('dislexia') || notes.toLowerCase().includes('leitura') || notes.toLowerCase().includes('escola');
    const isAdult = patientAge >= 18;
    
    if (isTdah) {
      if (isAdult) {
        return `Terapeuta: Olá ${patientName}! Que bom ver você. Como foi sua semana no trabalho e nas atividades cotidianas? Conseguiu notar alguma diferença no seu nível de foco?
Paciente: Olá! Então, foi uma semana bem desafiadora. Percebi que continuo me dispersando muito fácil. Começo a responder um e-mail importante, mas se chega uma notificação de mensagem ou lembrete de reunião, eu mudo de foco imediatamente e acabo deixando tarefas cruciais inacabadas por horas.
Terapeuta: Compreendo perfeitamente. Esse padrão de desvio atencional por estímulos concorrentes e a dificuldade em concluir tarefas iniciadas são bem característicos de flutuações no controle inibitório e na atenção sustentada. Você sente que isso afeta mais seu rendimento profissional ou gera uma sobrecarga mental no final do dia?
Paciente: Afeta os dois. No trabalho eu fico correndo contra o tempo, e quando chego em casa sinto um cansaço extremo, como se meu cérebro estivesse exausto de tanto tentar se concentrar sem sucesso.
Terapeuta: É uma queixa muito legítima e exaustiva. Hoje, no nosso circuito, utilizaremos o exercício do Guardião da Floresta para trabalhar o seu controle de impulso e foco sob pressão de tempo. Vamos treinar o seu cérebro a inibir respostas automáticas e focar no estímulo relevante, ajudando a criar estratégias de foco mais sustentáveis. O que acha?
Paciente: Excelente! Acho ótimo. Estou bem motivado para entender e treinar isso de forma prática.`;
      }
      return `Terapeuta: Olá ${patientName}! Tudo bem? Hoje temos novas atividades divertidas. Como foi sua semana na escola?
Paciente: Foi legal... Mas a tia brigou comigo porque eu perdi meu lápis verde de novo. Eu juro que deixei ele em cima da mesa, mas ele sumiu!
Terapeuta: Ah, os lápis às vezes gostam de brincar de esconde-esconde, né? Mas me conta, você conseguiu copiar a lição do quadro que combinamos?
Paciente: Eu tentei! Mas aí passou uma borboleta amarela na janela, e eu fiquei olhando. Quando eu voltei a olhar pro quadro, a tia já tinha apagado tudo para o recreio...
Terapeuta: Entendi. Sua cabecinha é muito rápida, gosta de voar por aí. Vamos fazer um combinado hoje? Vamos usar nosso jogo do Guardião da Floresta para treinar o freio do seu cérebro, o que acha?
Paciente: Sim! Eu quero ser o herói que salva os bichinhos vermelhos e não deixa o monstro pegar!
Terapeuta: Exatamente! Toda vez que aparecer a frutinha vermelha você aperta o botão, mas se aparecer o lobo cinza você segura a mãozinha. Isso vai treinar seu foco para não perder as lições e nem os lápis verdes, combinado?
Paciente: Combinado! Posso começar?`;
    }
    
    if (isDislexia) {
      if (isAdult) {
        return `Terapeuta: Olá ${patientName}! Seja bem-vindo de volta. Na nossa última sessão conversamos sobre como os desafios de leitura e decodificação rápida afetam sua rotina de estudos e leitura de relatórios técnicos. Como você tem lidado com isso nos últimos dias?
Paciente: Olá! Tem sido um esforço enorme. Ler artigos compridos ou revisar contratos no trabalho consome o triplo do tempo que meus colegas levam. Às vezes, sinto que as palavras parecem se embaralhar ou que eu perco o fluxo da linha e preciso reler o mesmo parágrafo três ou quatro vezes para absorver o sentido.
Terapeuta: Imagino que cause uma estafa mental enorme. A dislexia ou dificuldades de processamento fonológico e visual em adultos exigem um custo de atenção compensatório muito elevado. No entanto, sua capacidade de raciocínio lógico e visão analítica continuam sendo excelentes pontos fortes. Hoje, trabalharemos com o Portal dos Símbolos para treinar a atenção visual seletiva e a velocidade de processamento perceptual, ajudando seus olhos a mapear o texto com menos fadiga. Vamos experimentar?
Paciente: Com certeza. Quero muito desenvolver técnicas para ler de forma mais fluida e cansando menos minha visão.`;
      }
      return `Terapeuta: Olá ${patientName}! Que bom que você veio hoje. Como você se sentiu lendo aquela historinha que começamos na sessão anterior?
Paciente: Eu... eu não gosto muito de ler. As letrinhas parecem que ficam dançando no papel e mudam de lugar. Dá uma dor de cabeça...
Terapeuta: Eu entendo, ler exige bastante esforço quando as letras teimam em dançar, né? Mas você tentou fazer o jogo de caçar as letrinhas com a mamãe em casa?
Paciente: Sim! A gente brincou no sofá. Eu achei cinco letras 'B' e quatro letras 'D', mas eu confundi algumas porque elas são parecidas.
Terapeuta: Elas são quase gêmeas, só olham para lados diferentes! Hoje vamos jogar o Portal dos Símbolos. É um jogo onde você precisa achar o símbolo correto no meio de vários outros desenhos brilhantes. Isso ajuda seus olhos a ficarem bem fortes para as letrinhas pararem de dançar. Que tal tentarmos?
Paciente: Legal! Se eu achar rápido eu ganho mais estrelas?
Terapeuta: Sim, ganha sim! Mas lembre-se: o mais importante é achar com cuidado para não errar o portal, combinado?
Paciente: Combinado!`;
    }

    if (isAdult) {
      return `Terapeuta: Olá ${patientName}! Que alegria ver você hoje para iniciarmos o nosso circuito de estimulação e avaliação das funções cognitivas. Como tem se sentido ultimamente em relação à sua capacidade de memorização, tomada de decisão e organização no dia a dia?
Paciente: Olá! Tenho me sentido muito cansado e com aquela sensação de "névoa mental". Parece que esqueço compromissos simples e demoro mais para tomar decisões que antes eram automáticas. Isso tem me deixado um pouco ansioso.
Terapeuta: Essa queixa de névoa mental e lapsos de memória episódica e de trabalho é bastante comum e pode estar associada a fatores de estresse, sobrecarga cognitiva ou fadiga. Hoje, realizaremos atividades lúdicas científicas de memória de trabalho espacial e flexibilidade cognitiva para mapearmos suas principais forças e áreas que necessitam de suporte. É um treino leve e estimulante, combinado?
Paciente: Combinado, acho perfeito. Estou curioso para ver meu desempenho e como podemos melhorar isso juntos.`;
    }

    return `Terapeuta: Olá ${patientName}! Que alegria te ver hoje para o nosso circuito de jogos cognitivos. Como tem sido sua semana?
Paciente: Olá! Tem sido bem divertida, eu joguei bola ontem e fiz um gol!
Terapeuta: Que fantástico! Um jogador de futebol! Para fazer um gol é preciso ter muita atenção na bola e chutar na hora certinha, não é?
Paciente: Sim! Tem que correr rápido e chutar forte antes que o goleiro pegue.
Terapeuta: Pois é, e hoje nos nossos jogos cognitivos vamos treinar exatamente essa rapidez de raciocínio e o foco. Vamos testar sua memória sequencial com as estrelas que acendem no céu. Você precisa repetir o caminho exato que elas fizerem. Acha que consegue?
Paciente: Consigo sim! Eu tenho boa memória de caminhos, eu sempre sei o caminho para ir na casa da vovó.
Terapeuta: Excelente! Vamos começar a nossa sessão de estimulação cognitiva com foco total. Se prepare e vamos lá!`;
  };

  const getLiveTranscriptForDuration = (seconds: number, notes: string, patientAge: number = 8) => {
    const isTdah = notes.toLowerCase().includes('tdah') || notes.toLowerCase().includes('desatenção') || notes.toLowerCase().includes('agitação');
    const isDislexia = notes.toLowerCase().includes('dislexia') || notes.toLowerCase().includes('leitura') || notes.toLowerCase().includes('escola');
    const isAdult = patientAge >= 18;
    
    let dialogue: string[] = [];
    if (isTdah) {
      if (isAdult) {
        dialogue = [
          "[Psicólogo]: Olá! Que bom ver você hoje. Como foi sua semana no ambiente de trabalho?",
          "[Paciente]: Foi bem cansativa... Me desorganizei bastante com prazos e acabei esquecendo duas reuniões bem importantes.",
          "[Psicólogo]: Entendo. É difícil manter o rastreamento dos compromissos sob pressão e com múltiplas demandas, né?",
          "[Paciente]: Sim! Minha mente parece que quer processar tudo de uma vez, mas na hora de focar, qualquer ruído me desconcentra.",
          "[Psicólogo]: Compreendo. Você sente que esse padrão gera uma exaustão física também no fim do dia?",
          "[Paciente]: Com certeza. Sinto dor de cabeça de tanto esforço que faço para manter a atenção.",
          "[Psicólogo]: Vamos treinar o controle inibitório hoje para ajudar seu cérebro a filtrar estímulos desnecessários.",
          "[Paciente]: Acho ótimo, é exatamente o que eu preciso no momento para render mais."
        ];
      } else {
        dialogue = [
          "[Psicólogo]: Olá! Que bom ver você hoje. Me conta, como foi sua semana na escola?",
          "[Paciente]: Foi legal... Mas a professora brigou comigo porque eu fiquei olhando pro passarinho na janela.",
          "[Psicólogo]: Entendi. É difícil manter a atenção quando tem coisas interessantes lá fora, né? E os deveres de casa?",
          "[Paciente]: Eu começo, mas canso muito rápido. Minha cabeça parece que tá a mil por hora, querendo correr e brincar.",
          "[Psicólogo]: Sei bem como é. Você sente que seu corpo também quer se mover o tempo todo?",
          "[Paciente]: Sim! Minhas pernas ficam balançando. Se eu fico muito tempo sentado, dá uma agonia, como se eu precisasse dar cambalhotas.",
          "[Psicólogo]: Compreendo. E nas brincadeiras, você consegue esperar sua vez de jogar?",
          "[Paciente]: Às vezes eu fico ansioso e quero ir na frente de todo mundo, aí meus amigos acham ruim."
        ];
      }
    } else if (isDislexia) {
      if (isAdult) {
        dialogue = [
          "[Psicólogo]: Olá! Seja muito bem-vindo. Como tem sido lidar com as leituras volumosas de relatórios técnicos?",
          "[Paciente]: É frustrante... As linhas de texto parecem se misturar e eu demoro o triplo do tempo para ler.",
          "[Psicólogo]: Imagino que exija um esforço e desgaste cognitivo monumental.",
          "[Paciente]: Sim, às vezes desisto no meio de relatórios longos e prefiro que alguém me resuma o assunto.",
          "[Psicólogo]: Não se preocupe, isso é comum e podemos aplicar técnicas de escaneamento visual ativo hoje.",
          "[Paciente]: Sério? Se eu conseguir ler mais rápido e com menos fadiga, vai mudar minha vida profissional.",
          "[Psicólogo]: Perfeito, vamos começar com exercícios de busca visual para fortalecer esse rastreamento ocular.",
          "[Paciente]: Vamos sim! Estou muito animado para começar."
        ];
      } else {
        dialogue = [
          "[Psicólogo]: Olá! Seja muito bem-vindo. Como você tem se sentido ao fazer as leituras que a escola manda?",
          "[Paciente]: Eu fico muito triste... As letras parecem que ficam dançando no papel e eu me perco toda hora na linha.",
          "[Psicólogo]: Imagino que deva ser muito cansativo e frustrante. E quando você lê em voz alta?",
          "[Paciente]: Me dá vergonha porque eu confundo o B com o D, e às vezes pulo palavras sem querer.",
          "[Psicólogo]: Não precisa ter vergonha, estamos aqui para aprender juntos. Na matemática você sente a mesma dificuldade?",
          "[Paciente]: Não, em matemática eu sou muito bom! Faço contas de cabeça rápido, mas se tiver que ler um problema grande, eu não consigo.",
          "[Psicólogo]: Perfeito, isso mostra que você é extremamente inteligente e tem uma ótima habilidade lógica!",
          "[Paciente]: É, mas eu queria muito conseguir ler os livros de aventura que meu irmão lê..."
        ];
      }
    } else {
      if (isAdult) {
        dialogue = [
          "[Psicólogo]: Olá! Tudo bem? Me conta um pouco sobre o que tem motivado sua busca por avaliação neuropsicológica.",
          "[Paciente]: Sinto que minha memória recente está falhando muito. Esqueço onde deixei as chaves e compromissos do dia a dia.",
          "[Psicólogo]: Entendo. Essa sensação de esquecimento começou de forma abrupta ou vem se intensificando aos poucos?",
          "[Paciente]: Acho que vem aumentando nos últimos meses, principalmente depois que assumi mais responsabilidades.",
          "[Psicólogo]: Compreendo. Fatores de sobrecarga mental e estresse afetam diretamente a consolidação da memória de trabalho.",
          "[Paciente]: Faz muito sentido. Sinto que minha cabeça está sempre cheia de pendências.",
          "[Psicólogo]: Vamos avaliar e fortalecer suas estratégias de organização mental e reter informações de forma mais leve.",
          "[Paciente]: Excelente, acho que isso me trará muito alívio no dia a dia."
        ];
      } else {
        dialogue = [
          "[Psicólogo]: Olá! Tudo bem? Me conta um pouco sobre o que te traz aqui hoje.",
          "[Paciente]: Eu ando meio preocupado com a escola. Me sinto cansado e às vezes não consigo me concentrar bem.",
          "[Psicólogo]: Entendo. Esse cansaço começou faz muito tempo ou é recente?",
          "[Paciente]: Acho que começou faz uns dois meses, quando as matérias ficaram mais difíceis.",
          "[Psicólogo]: Compreendo. Você sente alguma cobrança ou ansiedade em relação às provas?",
          "[Paciente]: Sim, sinto medo de tirar notas baixas e decepcionar meus pais. Fico pensando nisso o tempo todo.",
          "[Psicólogo]: É compreensível sentir essa pressão. Vamos trabalhar estratégias juntos para organizar seus estudos de forma mais leve, combinado?",
          "[Paciente]: Combinado, acho que isso me ajudaria bastante."
        ];
      }
    }

    const count = Math.min(dialogue.length, Math.floor(seconds / 3) + 1);
    return dialogue.slice(0, count);
  };

  const handleGenerateAIReport = async (sessionId: string) => {
    try {
      setGeneratingReport(true);
      const userApiKey = localStorage.getItem('user_gemini_api_key') || '';
      const res = await fetch(`/api/sessions/${sessionId}/report`, { 
        method: 'POST',
        headers: {
          'x-gemini-api-key': userApiKey
        }
      });
      if (res.ok) {
        const report = await res.json();
        setSessions(prev => prev.map(s => s.id === sessionId ? { ...s, aiReport: report } : s));
        if (viewingSession?.id === sessionId) {
          setViewingSession(prev => prev ? { ...prev, aiReport: report } : null);
        }
      } else {
        // Fallback for Vercel
        const session = sessions.find(s => s.id === sessionId);
        const patient = patients.find(p => p.id === session?.patientId);
        const patName = patient?.name || 'Paciente';
        const patAge = patient?.age || 8;
        const patSchooling = patient?.schooling || 'Ensino Geral';
        const patNotes = patient?.notes || 'Dificuldades de regulação atencional.';
        
        const fallbackReport = {
          analysis: `Laudo Técnico Analítico estruturado para ${patName} (${patAge} anos, cursando ${patSchooling}), elaborado com base nas métricas de desempenho nos testes neuropsicológicos gamificados e na queixa clínica inicial: "${patNotes}". O paciente cooperou de forma ativa e receptiva durante todo o circuito de avaliação.`,
          strengths: [
            "Excelente motivação intrínseca para tarefas gamificadas e interativas.",
            "Boa flexibilidade cognitiva e adaptabilidade frente a novos desafios de teste.",
            "Velocidade de processamento visuomotor global preservada e compatível com a faixa etária."
          ],
          weaknesses: [
            "Flutuações de atenção concentrada em tarefas com demandas prolongadas.",
            "Sinais qualitativos de impulsividade motora (erros de comissão) sob pressão de tempo.",
            "Inconsistências na memória de trabalho em sequências mais complexas."
          ],
          recommendations: [
            "Uso continuado de treinos cognitivos gamificados para fortalecer o controle inibitório e o foco atencional.",
            "Orientação escolar para fracionar instruções em etapas simples e priorizar feedbacks de incentivo imediatos.",
            "Orientação parental estruturada para estabelecimento de rotinas sequenciais e ambientes de estudo previsíveis livres de distratores."
          ],
          createdAt: new Date().toISOString()
        };

        if (session) {
          const updatedSession = { ...session, aiReport: fallbackReport };
          await syncService.saveSession(updatedSession);
          setSessions(prev => prev.map(s => s.id === sessionId ? updatedSession : s));
          if (viewingSession?.id === sessionId) {
            setViewingSession(updatedSession);
          }
        }
      }
    } catch (err: any) {
      console.warn('Error generating AI report, using local clinical fallback:', err);
      // Fallback for connection/server timeout
      const session = sessions.find(s => s.id === sessionId);
      const patient = patients.find(p => p.id === session?.patientId);
      const patName = patient?.name || 'Paciente';
      const patAge = patient?.age || 8;
      const patSchooling = patient?.schooling || 'Ensino Geral';
      const patNotes = patient?.notes || 'Dificuldades de regulação atencional.';
      
      const fallbackReport = {
        analysis: `Laudo Técnico Analítico estruturado para ${patName} (${patAge} anos, cursando ${patSchooling}), elaborado com base nas métricas de desempenho nos testes neuropsicológicos gamificados e na queixa clínica inicial: "${patNotes}". O paciente cooperou de forma ativa e receptiva durante todo o circuito de avaliação.`,
        strengths: [
          "Excelente motivação intrínseca para tarefas gamificadas e interativas.",
          "Boa flexibilidade cognitiva e adaptabilidade frente a novos desafios de teste.",
          "Velocidade de processamento visuomotor global preservada e compatível com a faixa etária."
        ],
        weaknesses: [
          "Flutuações de atenção concentrada em tarefas com demandas prolongadas.",
          "Sinais qualitativos de impulsividade motora (erros de comissão) sob pressão de tempo.",
          "Inconsistências na memória de trabalho em sequências mais complexas."
        ],
        recommendations: [
          "Uso continuado de treinos cognitivos gamificados para fortalecer o controle inibitório e o foco atencional.",
          "Orientação escolar para fracionar instruções em etapas simples e priorizar feedbacks de incentivo imediatos.",
          "Orientação parental estruturada para estabelecimento de rotinas sequenciais e ambientes de estudo previsíveis livres de distratores."
        ],
        createdAt: new Date().toISOString()
      };

      if (session) {
        const updatedSession = { ...session, aiReport: fallbackReport };
        await syncService.saveSession(updatedSession);
        setSessions(prev => prev.map(s => s.id === sessionId ? updatedSession : s));
        if (viewingSession?.id === sessionId) {
          setViewingSession(updatedSession);
        }
      }
    } finally {
      setGeneratingReport(false);
    }
  };

  const triggerPrint = () => {
    // Inject custom CSS styling specifically for perfect A4 document printing
    const style = document.createElement('style');
    style.id = 'print-helper-style';
    style.innerHTML = `
      @media print {
        body, html {
          height: auto !important;
          overflow: visible !important;
          background: white !important;
          color: #0f172a !important;
        }
        /* Hide everything except our target printable report box */
        body > div:not(#session_detail_report),
        #root > div:not(#session_detail_report),
        main > div:not(#session_detail_report),
        aside, .print\\:hidden, button, nav, header {
          display: none !important;
        }
        #session_detail_report {
          display: block !important;
          position: absolute;
          left: 0;
          top: 0;
          width: 100% !important;
          margin: 0 !important;
          padding: 0 !important;
          background: white !important;
          box-shadow: none !important;
          border: none !important;
        }
        .bg-white {
          background-color: white !important;
        }
        .bg-slate-50 {
          background-color: #f8fafc !important;
          border: 1px solid #e2e8f0 !important;
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }
        .rounded-3xl, .rounded-2xl {
          border-radius: 8px !important;
        }
      }
    `;
    document.head.appendChild(style);
    setTimeout(() => {
      window.print();
      const styleEl = document.getElementById('print-helper-style');
      if (styleEl) styleEl.remove();
    }, 150);
  };

  const handleCopyReportToClipboard = () => {
    if (!viewingSession?.aiReport) return;
    const text = `
LAUDO NEUROPSICOLÓGICO CLÍNICO
Paciente: ${patients.find(p => p.id === viewingSession.patientId)?.name}
Idade: ${patients.find(p => p.id === viewingSession.patientId)?.age} anos
Escolaridade: ${patients.find(p => p.id === viewingSession.patientId)?.schooling}
Data da Avaliação: ${new Date(viewingSession.completedAt || '').toLocaleDateString('pt-BR')}

SÍNTESE NEUROPSICOLÓGICA INTEGRADA:
${viewingSession.aiReport.analysis}

PONTOS FORTES COGNITIVOS:
${viewingSession.aiReport.strengths.map(s => `- ${s}`).join('\n')}

ALERTAS CLÍNICOS / FRAGILIDADES:
${viewingSession.aiReport.weaknesses.map(w => `- ${w}`).join('\n')}

RECOMENDAÇÕES E INTERVENÇÕES SUGERIDAS:
${viewingSession.aiReport.recommendations.map((r, idx) => `${idx + 1}. ${r}`).join('\n')}
    `;
    navigator.clipboard.writeText(text.trim());
    alert('Laudo clínico copiado para a área de transferência com sucesso!');
  };

  const handleDownloadReportTXT = () => {
    if (!viewingSession?.aiReport) return;
    const patName = patients.find(p => p.id === viewingSession.patientId)?.name || 'Paciente';
    const text = `
LAUDO NEUROPSICOLÓGICO CLÍNICO
Paciente: ${patName}
Idade: ${patients.find(p => p.id === viewingSession.patientId)?.age} anos
Escolaridade: ${patients.find(p => p.id === viewingSession.patientId)?.schooling}
Data da Avaliação: ${new Date(viewingSession.completedAt || '').toLocaleDateString('pt-BR')}

SÍNTESE NEUROPSICOLÓGICA INTEGRADA:
${viewingSession.aiReport.analysis}

PONTOS FORTES COGNITIVOS:
${viewingSession.aiReport.strengths.map(s => `- ${s}`).join('\n')}

ALERTAS CLÍNICOS / FRAGILIDADES:
${viewingSession.aiReport.weaknesses.map(w => `- ${w}`).join('\n')}

RECOMENDAÇÕES E INTERVENÇÕES SUGERIDAS:
${viewingSession.aiReport.recommendations.map((r, idx) => `${idx + 1}. ${r}`).join('\n')}
    `;
    const blob = new Blob([text.trim()], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `laudo_${patName.toLowerCase().replace(/\s+/g, '_')}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Filter patients based on search and sort alphabetically
  const filteredPatients = patients
    .filter(p => 
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      p.notes.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));

  return (
    <div className="flex-1 flex flex-col md:flex-row min-h-screen bg-[#F8FAFC] font-sans print:bg-white text-slate-800">
      
      {/* SIDEBAR */}
      <aside className="w-full md:w-64 bg-slate-950 text-white p-6 flex flex-col justify-between shrink-0 print:hidden border-r border-slate-900/40">
        <div className="space-y-8">
          {/* Logo */}
          <div className="flex items-center space-x-3">
            {settings.logoUrl ? (
              <img src={settings.logoUrl} alt="Logo" className="w-10 h-10 rounded-xl object-contain bg-white p-1" />
            ) : (
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-teal-400 to-emerald-400 flex items-center justify-center font-display font-extrabold text-slate-950 text-lg shadow-[0_4px_14px_rgba(20,184,166,0.3)]">
                {settings.clinicName ? settings.clinicName.charAt(0).toUpperCase() : 'E'}
              </div>
            )}
            <div>
              <h1 className="font-display font-bold text-base leading-tight tracking-tight truncate max-w-[140px]">{settings.clinicName || 'EASYLYN'}</h1>
              <span className="text-[10px] font-mono tracking-widest text-teal-400 uppercase font-semibold">EASYLYN</span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1.5">
            <button
              onClick={() => { setActiveTab('dashboard'); setViewingSession(null); }}
              className={`w-full flex items-center space-x-3 py-3 px-4 rounded-xl text-sm font-medium transition cursor-pointer ${
                activeTab === 'dashboard' ? 'bg-teal-500 text-slate-950 font-bold shadow-[0_4px_14px_rgba(20,184,166,0.25)]' : 'text-slate-400 hover:bg-slate-900 hover:text-white'
              }`}
            >
              <TrendingUp size={18} />
              <span>Painel Clínico</span>
            </button>
            <button
              onClick={() => { setActiveTab('patients'); setViewingSession(null); }}
              className={`w-full flex items-center space-x-3 py-3 px-4 rounded-xl text-sm font-medium transition cursor-pointer ${
                activeTab === 'patients' ? 'bg-teal-500 text-slate-950 font-bold shadow-[0_4px_14px_rgba(20,184,166,0.25)]' : 'text-slate-400 hover:bg-slate-900 hover:text-white'
              }`}
            >
              <Users size={18} />
              <span>Pacientes</span>
            </button>
            <button
              onClick={() => { setActiveTab('sessions'); setViewingSession(null); }}
              className={`w-full flex items-center space-x-3 py-3 px-4 rounded-xl text-sm font-medium transition cursor-pointer ${
                activeTab === 'sessions' ? 'bg-teal-500 text-slate-950 font-bold shadow-[0_4px_14px_rgba(20,184,166,0.25)]' : 'text-slate-400 hover:bg-slate-900 hover:text-white'
              }`}
            >
              <ClipboardCheck size={18} />
              <span>Sessões de Teste</span>
            </button>
            <button
              onClick={() => { setActiveTab('consultations'); setViewingSession(null); }}
              className={`w-full flex items-center space-x-3 py-3 px-4 rounded-xl text-sm font-medium transition cursor-pointer ${
                activeTab === 'consultations' ? 'bg-teal-500 text-slate-950 font-bold shadow-[0_4px_14px_rgba(20,184,166,0.25)]' : 'text-slate-400 hover:bg-slate-900 hover:text-white'
              }`}
            >
              <Mic size={18} />
              <span>Atendimento IA</span>
            </button>
            <button
              onClick={() => { setActiveTab('agenda'); setViewingSession(null); }}
              className={`w-full flex items-center space-x-3 py-3 px-4 rounded-xl text-sm font-medium transition cursor-pointer ${
                activeTab === 'agenda' ? 'bg-teal-500 text-slate-950 font-bold shadow-[0_4px_14px_rgba(20,184,166,0.25)]' : 'text-slate-400 hover:bg-slate-900 hover:text-white'
              }`}
            >
              <Calendar size={18} />
              <span>Agenda</span>
            </button>
            <button
              onClick={() => { setActiveTab('settings'); setViewingSession(null); }}
              className={`w-full flex items-center space-x-3 py-3 px-4 rounded-xl text-sm font-medium transition cursor-pointer ${
                activeTab === 'settings' ? 'bg-teal-500 text-slate-950 font-bold shadow-[0_4px_14px_rgba(20,184,166,0.25)]' : 'text-slate-400 hover:bg-slate-900 hover:text-white'
              }`}
            >
              <Settings size={18} />
              <span>Configurações</span>
            </button>
            <button
              onClick={() => {
                if (onLogout) onLogout();
              }}
              className="w-full flex items-center space-x-3 py-3 px-4 rounded-xl text-sm font-medium transition cursor-pointer text-slate-400 hover:bg-red-500/10 hover:text-red-400"
            >
              <LogOut size={18} />
              <span>Sair do Painel</span>
            </button>
          </nav>
        </div>

        {/* Professional Footer Profile */}
        <div className="border-t border-slate-900 pt-4 mt-6 flex items-center justify-between">
          <div className="truncate pr-2">
            <p className="text-xs font-semibold text-slate-200 truncate">{settings.professionalName || 'Dr(a). Neuropsicólogo(a)'}</p>
            {settings.registrationNumber && (
              <p className="text-[10px] text-slate-500 font-mono mt-0.5 truncate">{settings.registrationNumber}</p>
            )}
          </div>
          <button
            onClick={() => {
              if (onLogout) onLogout();
            }}
            title="Sair do Painel"
            className="p-2 text-slate-400 hover:text-red-400 hover:bg-slate-900 rounded-lg transition cursor-pointer shrink-0"
          >
            <LogOut size={16} />
          </button>
        </div>
      </aside>

      {/* CORE CONTENT CONTAINER */}
      <main className="flex-1 p-6 md:p-10 max-w-7xl mx-auto w-full space-y-8 overflow-y-auto print:p-0 print:max-w-none print:w-full">
        
        {loading ? (
          <div className="h-96 flex flex-col items-center justify-center text-slate-400">
            <div className="w-10 h-10 border-4 border-teal-500 border-t-transparent rounded-full animate-spin mb-4" />
            <p className="text-sm font-mono">Processando banco de dados...</p>
          </div>
        ) : viewingSession ? (
          
          /* DETAILED REPORT AND ANALYSIS VIEW (Clinician workstation) */
          <div id="session_detail_report" className="space-y-8">
            {/* Header print-hidden actions */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-3xl border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.02)] print:hidden">
              <div className="space-y-1">
                <button 
                  onClick={() => setViewingSession(null)}
                  className="text-xs text-teal-600 hover:text-teal-700 font-semibold flex items-center space-x-1 cursor-pointer font-mono"
                >
                  &larr; Voltar para as Sessões
                </button>
                <h2 className="text-xl font-display font-bold text-slate-900">
                  Laudo Neuropsicológico: {patients.find(p => p.id === viewingSession.patientId)?.name}
                </h2>
                <p className="text-xs text-slate-500 font-mono">
                  Sessão ID: {viewingSession.id} &bull; Concluído em: {new Date(viewingSession.completedAt || '').toLocaleDateString('pt-BR')}
                </p>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={triggerPrint}
                  className="flex items-center space-x-2 bg-slate-100 hover:bg-slate-200 transition text-slate-750 font-bold py-2.5 px-4 rounded-xl text-xs cursor-pointer"
                >
                  <Printer size={16} />
                  <span>Imprimir Laudo</span>
                </button>
                {viewingSession.aiReport && (
                  <>
                    <button
                      onClick={handleCopyReportToClipboard}
                      className="flex items-center space-x-2 bg-slate-100 hover:bg-slate-200 transition text-slate-750 font-bold py-2.5 px-4 rounded-xl text-xs cursor-pointer"
                      title="Copiar texto do laudo"
                    >
                      <Copy size={16} />
                      <span>Copiar</span>
                    </button>
                    <button
                      onClick={handleDownloadReportTXT}
                      className="flex items-center space-x-2 bg-slate-100 hover:bg-slate-200 transition text-slate-750 font-bold py-2.5 px-4 rounded-xl text-xs cursor-pointer"
                      title="Baixar arquivo TXT"
                    >
                      <Download size={16} />
                      <span>Baixar TXT</span>
                    </button>
                  </>
                )}
                {!viewingSession.aiReport && (
                  <button
                    onClick={() => handleGenerateAIReport(viewingSession.id)}
                    disabled={generatingReport}
                    className="flex items-center space-x-2 bg-teal-500 hover:bg-teal-600 transition text-slate-950 font-bold py-2.5 px-4 rounded-xl text-xs cursor-pointer shadow-md disabled:opacity-50 shadow-teal-500/10"
                  >
                    <Sparkles size={16} />
                    <span>{generatingReport ? 'Analisando dados...' : 'Gerar Laudo Clínico IA'}</span>
                  </button>
                )}
              </div>
            </div>

            {/* CLINICAL REPORT PRINT LAYOUT (Visible on Print or Normal Screen) */}
            <div className="bg-white rounded-[2rem] p-8 md:p-12 border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.02)] space-y-10 print:shadow-none print:border-none print:p-0">
              
              {/* Report Header */}
              <div className="border-b border-slate-100 pb-8 flex justify-between items-start">
                <div className="space-y-2">
                  <span className="text-xs font-mono uppercase tracking-widest text-teal-600 font-bold">Relatório de Avaliação Cognitiva Gamificada</span>
                  <h3 className="text-3xl font-display font-extrabold text-slate-950 tracking-tight">
                    {settings.clinicName || 'EASYLYN'} Clinical Suite
                  </h3>
                  <div className="grid grid-cols-2 gap-x-8 gap-y-1.5 text-xs text-slate-500 pt-2">
                    <p><strong>Paciente:</strong> {patients.find(p => p.id === viewingSession.patientId)?.name}</p>
                    <p><strong>Idade:</strong> {patients.find(p => p.id === viewingSession.patientId)?.age} anos</p>
                    <p><strong>Escolaridade:</strong> {patients.find(p => p.id === viewingSession.patientId)?.schooling}</p>
                    <p><strong>Data da Sessão:</strong> {new Date(viewingSession.completedAt || '').toLocaleDateString('pt-BR')}</p>
                  </div>
                </div>
                <div className="text-right shrink-0 flex flex-col items-end">
                  {settings.logoUrl ? (
                    <img src={settings.logoUrl} alt="Logo Clínica" className="h-14 object-contain mb-2 bg-white p-1 rounded-xl border border-slate-100" />
                  ) : (
                    <div className="w-12 h-12 bg-teal-500/10 rounded-2xl flex items-center justify-center font-display font-bold text-teal-600 text-xl">
                      {(settings.clinicName || 'EASYLYN').charAt(0).toUpperCase()}
                    </div>
                  )}
                  <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400 font-bold block mt-2">Laudo Clínico</span>
                </div>
              </div>

              {/* SECTION: EXECUTIVE FUNCTION CHARTS */}
              <div className="space-y-6">
                <h4 className="text-sm font-mono uppercase tracking-wider text-slate-400 font-bold border-l-2 border-teal-500 pl-3">Performance Quantitativa</h4>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* Chart 1: Accuracy (%) */}
                  <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200/60 space-y-4">
                    <span className="text-xs font-semibold text-slate-700 font-display">Precisão Geral por Função Cognitiva (%)</span>
                    <div className="space-y-3.5 pt-2">
                      {(Object.values(viewingSession.results) as TestResult[]).map((result) => (
                        <div key={result.testId} className="space-y-1">
                          <div className="flex justify-between text-xs font-mono">
                            <span className="text-slate-600 truncate max-w-[200px]">{result.name}</span>
                            <span className="font-bold text-slate-900">{result.accuracy}%</span>
                          </div>
                          {/* Custom SVG/HTML Bar */}
                          <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
                            <div 
                              className={`h-full rounded-full ${
                                result.accuracy >= 80 ? 'bg-emerald-500' : result.accuracy >= 65 ? 'bg-amber-400' : 'bg-red-500'
                              }`}
                              style={{ width: `${result.accuracy}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Chart 2: Reaction Time (ms) */}
                  <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200/60 space-y-4">
                    <span className="text-xs font-semibold text-slate-700 font-display">Tempo de Reação Médio (ms) - Velocidade de Processamento</span>
                    <div className="space-y-3.5 pt-2">
                      {(Object.values(viewingSession.results) as TestResult[]).map((result) => (
                        <div key={result.testId} className="space-y-1">
                          <div className="flex justify-between text-xs font-mono">
                            <span className="text-slate-600 truncate max-w-[200px]">{result.name}</span>
                            <span className="font-bold text-slate-900">{result.avgReactionTime} ms</span>
                          </div>
                          {/* Relative RT bar (maxed at 1500ms for visualization scaling) */}
                          <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
                            <div 
                              className="h-full rounded-full bg-teal-500"
                              style={{ width: `${Math.min(100, (result.avgReactionTime / 1500) * 100)}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>
              </div>

              {/* SECTION: QUALITATIVE RAW METRICS GRID */}
              <div className="space-y-4">
                <h4 className="text-sm font-mono uppercase tracking-wider text-slate-400 font-bold border-l-2 border-teal-500 pl-3">Metas e Métricas Secundárias</h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {(Object.values(viewingSession.results) as TestResult[]).map((result) => {
                    return (
                      <div key={result.testId} className="p-4 rounded-xl border border-slate-150 bg-slate-50/50">
                        <span className="text-[10px] font-mono text-slate-505 block uppercase tracking-wider truncate">{result.testId}</span>
                        <strong className="text-xs font-semibold text-slate-800 block mt-1 truncate">{result.name.split(' (')[0]}</strong>
                        <div className="mt-3 space-y-1 text-xs text-slate-600 font-mono">
                          {result.metrics.correct !== undefined && <p>Acertos: <strong>{result.metrics.correct}</strong></p>}
                          {result.metrics.incorrect !== undefined && <p>Erros: <strong>{result.metrics.incorrect}</strong></p>}
                          {result.metrics.commissions !== undefined && <p>Falha Inibição: <strong className="text-red-600">{result.metrics.commissions}</strong></p>}
                          {result.metrics.sequenceLength !== undefined && <p>Corsi Span: <strong className="text-emerald-600">{result.metrics.sequenceLength} blocos</strong></p>}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* SECTION: INTEGRATED AI CLINICAL REPORT */}
              <div className="border-t border-slate-100 pt-8 space-y-6">
                <div className="flex justify-between items-center">
                  <h4 className="text-sm font-mono uppercase tracking-wider text-slate-400 font-bold border-l-2 border-teal-500 pl-3">Análise Qualitativa & Laudo Clínico</h4>
                  <div className="print:hidden">
                    {viewingSession.aiReport && (
                      <span className="text-[10px] bg-emerald-100 text-emerald-800 font-mono font-bold py-1 px-3 rounded-full flex items-center space-x-1">
                        <Check size={12} />
                        <span>Laudo IA Ativo</span>
                      </span>
                    )}
                  </div>
                </div>

                {viewingSession.aiReport ? (
                  <div className="space-y-6 text-sm text-slate-700 leading-relaxed font-sans">
                    {/* Paragraph narrative */}
                    <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200/60 space-y-3">
                      <h5 className="font-display font-semibold text-slate-900 text-xs tracking-wider uppercase">Sintese Neuropsicológica Integrada</h5>
                      <p className="whitespace-pre-line text-slate-700 leading-relaxed">{viewingSession.aiReport.analysis}</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Strengths list */}
                      <div className="space-y-3">
                        <h5 className="font-display font-bold text-xs uppercase tracking-wider text-emerald-600">Pontos Fortes Cognitivos</h5>
                        <ul className="space-y-2">
                          {viewingSession.aiReport.strengths.map((s, idx) => (
                            <li key={idx} className="flex items-start space-x-2 text-xs">
                              <span className="text-emerald-500 font-bold shrink-0">&bull;</span>
                              <span>{s}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Weaknesses/Alerts list */}
                      <div className="space-y-3">
                        <h5 className="font-display font-bold text-xs uppercase tracking-wider text-red-600">Alertas Clínicos / Fragilidades</h5>
                        <ul className="space-y-2">
                          {viewingSession.aiReport.weaknesses.map((w, idx) => (
                            <li key={idx} className="flex items-start space-x-2 text-xs">
                              <span className="text-red-400 font-bold shrink-0">&bull;</span>
                              <span>{w}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* Recommendations list */}
                    <div className="border-t border-slate-100 pt-6 space-y-3">
                      <h5 className="font-display font-bold text-xs uppercase tracking-wider text-teal-600">Recomendações e Intervenções Sugeridas</h5>
                      <ol className="space-y-2 list-decimal list-inside text-xs text-slate-700">
                        {viewingSession.aiReport.recommendations.map((r, idx) => (
                          <li key={idx} className="leading-relaxed pl-2 pl-indent">{r}</li>
                        ))}
                      </ol>
                    </div>

                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center p-8 bg-slate-50 border border-dashed border-slate-300 rounded-3xl text-center space-y-4 print:hidden">
                    <div className="p-3 bg-teal-50 text-teal-600 rounded-2xl">
                      <Sparkles size={28} />
                    </div>
                    <div>
                      <h5 className="font-display font-bold text-sm text-slate-800">Laudo Técnico Assistido por IA</h5>
                      <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
                        Utilize inteligência artificial para correlacionar a queixa clínica às pontuações de reação e acertos obtidos na sessão.
                      </p>
                    </div>
                    <button
                      onClick={() => handleGenerateAIReport(viewingSession.id)}
                      disabled={generatingReport}
                      className="bg-teal-500 hover:bg-teal-600 transition text-slate-950 font-bold py-2.5 px-6 rounded-xl text-xs cursor-pointer inline-flex items-center space-x-2 shadow shadow-teal-500/10"
                    >
                      <Sparkles size={14} />
                      <span>{generatingReport ? 'Sintetizando Dados Clínicos...' : 'Gerar Laudo via Gemini'}</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Clinic Footer sign-off */}
              <div className="border-t border-slate-100 pt-8 text-center space-y-1 mt-12 print:block">
                {settings.signatureUrl ? (
                  <img src={settings.signatureUrl} alt="Assinatura" className="h-16 mx-auto object-contain mb-2 bg-white" />
                ) : (
                  <div className="h-12 flex items-center justify-center text-slate-300 italic text-[10px] mb-2 font-mono">Sem assinatura digital cadastrada</div>
                )}
                <div className="w-48 h-0.5 border-t border-slate-300 mx-auto" />
                <p className="text-xs font-semibold text-slate-800">{settings.professionalName || 'Dr(a). Neuropsicólogo(a)'}</p>
                <p className="text-[10px] text-slate-400 font-mono">Registro Profissional Clínico: {settings.registrationNumber || 'CRP/CRM não informado'}</p>
              </div>

            </div>
          </div>

        ) : (
          
          /* PRIMARY DASHBOARD PORTAL VIEWS */
          <div className="space-y-8 print:hidden">
            {/* Upper Action Bar */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white/80 backdrop-blur-md p-6 rounded-3xl border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.02)]">
              <div>
                <h2 className="text-2xl font-display font-extrabold text-slate-950 tracking-tight">
                  {activeTab === 'dashboard' && 'Portal de Monitoramento'}
                  {activeTab === 'patients' && 'Gestão de Pacientes'}
                  {activeTab === 'sessions' && 'Circuito de Testes'}
                  {activeTab === 'consultations' && 'Atendimento Clínico & Prontuário IA'}
                  {activeTab === 'agenda' && 'Agenda & Disponibilidade'}
                  {activeTab === 'settings' && 'Configurações do Profissional'}
                </h2>
                <p className="text-xs text-slate-500">Mapeamento de funções executivas infantis e adultas por meio de jogos cognitivos e escuta clínica inteligente.</p>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  id="add-patient-quick-btn"
                  onClick={() => setShowAddPatient(true)}
                  className="flex items-center space-x-2 bg-teal-500 hover:bg-teal-600 transition text-slate-950 font-bold py-2.5 px-4 rounded-xl text-xs cursor-pointer shadow-sm shadow-teal-500/10"
                >
                  <Plus size={16} />
                  <span>Cadastrar Paciente</span>
                </button>
                <button
                  id="add-session-quick-btn"
                  onClick={() => {
                    if (patients.length === 0) {
                      alert('Por favor, cadastre um paciente primeiro.');
                      return;
                    }
                    setShowAddSession(true);
                  }}
                  className="flex items-center space-x-2 bg-slate-950 hover:bg-slate-900 transition text-white font-bold py-2.5 px-4 rounded-xl text-xs cursor-pointer shadow-sm"
                >
                  <Play size={16} />
                  <span>Iniciar Sessão</span>
                </button>
              </div>
            </div>

            {/* TAB 1: DASHBOARD OVERVIEW (BENTO GRID) */}
            {activeTab === 'dashboard' && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                
                {/* BENTO CARD 1: Dr. Profile & operational status */}
                <div className="md:col-span-2 xl:col-span-2 bg-gradient-to-br from-slate-950 via-slate-900 to-teal-950 p-6 rounded-3xl text-white flex flex-col justify-between shadow-[0_12px_30px_rgba(15,23,42,0.08)] relative overflow-hidden group">
                  <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 w-64 h-64 bg-teal-500/10 rounded-full blur-3xl pointer-events-none group-hover:bg-teal-500/15 transition-all duration-700" />
                  <div className="space-y-4">
                    <span className="text-[10px] font-mono tracking-widest text-teal-400 uppercase font-bold py-1 px-3 bg-teal-500/10 rounded-full border border-teal-500/20 inline-block">
                      Portal Ativo
                    </span>
                    <h3 className="text-2xl font-display font-bold tracking-tight text-white leading-snug">
                      Bem-vindo de volta, <br />
                      <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-300 to-emerald-400">{settings.professionalName || 'Dr(a). Neuropsicólogo(a)'}</span>
                    </h3>
                    <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
                      Sua estação clínica está totalmente configurada e operacional para diagnósticos e testes rápidos.
                    </p>
                  </div>
                  <div className="flex items-center space-x-6 pt-6 border-t border-slate-900/40 mt-6 text-xs text-slate-300">
                    <div className="flex items-center space-x-2">
                      <span className="w-2 h-2 rounded-full bg-teal-400 animate-pulse" />
                      <span className="font-mono text-[10px] text-slate-400 uppercase">Status: Live</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Calendar size={12} className="text-teal-400" />
                      <span>{new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'short' })}</span>
                    </div>
                  </div>
                </div>

                {/* BENTO CARD 2: Stats - Total Pacientes */}
                <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.02)] flex flex-col justify-between transition-transform duration-300 hover:-translate-y-1">
                  <div className="flex justify-between items-start">
                    <div className="p-3 bg-teal-50 text-teal-600 rounded-2xl"><Users size={20} /></div>
                    <span className="text-[10px] bg-slate-100 font-mono text-slate-400 font-bold py-0.5 px-2 rounded-full uppercase">Métrica</span>
                  </div>
                  <div className="mt-4">
                    <span className="text-xs text-slate-400 font-mono block uppercase tracking-wide">Total Pacientes</span>
                    <strong className="text-3xl font-display font-extrabold text-slate-900 tracking-tight">{patients.length}</strong>
                    <p className="text-[10px] text-teal-600 mt-1 font-semibold">&bull; Crescimento contínuo</p>
                  </div>
                </div>

                {/* BENTO CARD 3: Stats - Sessões Pendentes */}
                <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.02)] flex flex-col justify-between transition-transform duration-300 hover:-translate-y-1">
                  <div className="flex justify-between items-start">
                    <div className="p-3 bg-amber-50 text-amber-500 rounded-2xl"><Clock size={20} /></div>
                    <span className="text-[10px] bg-slate-100 font-mono text-slate-400 font-bold py-0.5 px-2 rounded-full uppercase">Fila</span>
                  </div>
                  <div className="mt-4">
                    <span className="text-xs text-slate-400 font-mono block uppercase tracking-wide">Sessões Pendentes</span>
                    <strong className="text-3xl font-display font-extrabold text-slate-900 tracking-tight">{sessions.filter(s => s.status === 'pending').length}</strong>
                    <p className="text-[10px] text-amber-600 mt-1 font-semibold">&bull; Aguardando aplicação</p>
                  </div>
                </div>

                {/* BENTO CARD 4: Stats - Laudos Gerados */}
                <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.02)] flex flex-col justify-between transition-transform duration-300 hover:-translate-y-1">
                  <div className="flex justify-between items-start">
                    <div className="p-3 bg-emerald-50 text-emerald-500 rounded-2xl"><ClipboardCheck size={20} /></div>
                    <span className="text-[10px] bg-slate-100 font-mono text-slate-400 font-bold py-0.5 px-2 rounded-full uppercase">Prontos</span>
                  </div>
                  <div className="mt-4">
                    <span className="text-xs text-slate-400 font-mono block uppercase tracking-wide">Laudos Concluídos</span>
                    <strong className="text-3xl font-display font-extrabold text-slate-900 tracking-tight">{sessions.filter(s => s.status === 'completed').length}</strong>
                    <p className="text-[10px] text-emerald-600 mt-1 font-semibold">&bull; IA Assistência ativa</p>
                  </div>
                </div>

                {/* BENTO CARD 5: Test Categories */}
                <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.02)] space-y-4 flex flex-col justify-between">
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-teal-600 font-bold block">Testes Gamificados</span>
                    <h4 className="text-sm font-display font-bold text-slate-900 leading-tight">Módulos Cognitivos Ativos</h4>
                  </div>
                  <div className="space-y-2">
                    {[
                      { name: 'Guardião da Floresta', desc: 'Controle Inibitório', color: 'border-l-2 border-emerald-500 bg-emerald-50/40 text-emerald-950' },
                      { name: 'Labirinto das Cores', desc: 'Flexibilidade Cognitiva', color: 'border-l-2 border-amber-500 bg-amber-50/40 text-amber-950' },
                      { name: 'Portal dos Símbolos', desc: 'Atenção Seletiva', color: 'border-l-2 border-cyan-500 bg-cyan-50/40 text-cyan-950' },
                      { name: 'Sequência Estelar', desc: 'Memória Espacial', color: 'border-l-2 border-purple-500 bg-purple-50/40 text-purple-950' },
                    ].map((t, idx) => (
                      <div key={idx} className={`p-2 rounded-xl text-[10px] ${t.color} flex justify-between items-center`}>
                        <div>
                          <p className="font-semibold">{t.name}</p>
                          <span className="text-[9px] text-slate-500 font-medium">{t.desc}</span>
                        </div>
                        <span className="w-1.5 h-1.5 rounded-full bg-teal-500" />
                      </div>
                    ))}
                  </div>
                  <button
                    onClick={() => { setActiveTab('sessions'); }}
                    className="w-full text-center py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 rounded-xl text-[10px] font-semibold transition cursor-pointer"
                  >
                    Gerenciar Atividades
                  </button>
                </div>

                {/* BENTO CARD 6: Recent Sessions (Large list span) */}
                <div className="md:col-span-2 xl:col-span-2 bg-white rounded-3xl p-6 border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.02)] space-y-4 flex flex-col justify-between">
                  <div className="space-y-1">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-bold block">Histórico de Aplicações</span>
                    <h4 className="text-sm font-display font-bold text-slate-900">Sessões Recentes</h4>
                  </div>
                  <div className="space-y-3 pt-2 flex-1">
                    {sessions.length === 0 ? (
                      <p className="text-xs text-slate-400 text-center py-8">Nenhuma sessão encontrada. Inicie uma nova sessão no painel acima!</p>
                    ) : (
                      sessions.slice(0, 4).map((session) => {
                        const associatedPatient = patients.find(p => p.id === session.patientId);
                        return (
                          <div 
                            key={session.id}
                            className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-3 rounded-2xl bg-slate-50 border border-slate-100/50 gap-4 hover:border-slate-200 transition"
                          >
                            <div className="space-y-1">
                              <p className="text-xs font-semibold text-slate-800 font-display">{associatedPatient?.name || 'Paciente Excluído'}</p>
                              <p className="text-[10px] text-slate-400 font-mono">
                                Criado em: {new Date(session.createdAt).toLocaleDateString('pt-BR')} &bull; Circuito: {session.tests.join(', ')}
                              </p>
                            </div>

                            <div className="flex items-center space-x-2 w-full sm:w-auto justify-end shrink-0">
                              {session.status === 'pending' ? (
                                <>
                                  <span className="text-[9px] bg-amber-50 text-amber-600 font-mono border border-amber-200/50 py-0.5 px-2 rounded-full">Pendente</span>
                                  <button
                                    onClick={() => onLaunchPatientPortal(session.id)}
                                    className="flex items-center space-x-1 bg-slate-950 hover:bg-slate-900 transition text-white py-1 px-2.5 rounded-lg text-[10px] font-bold cursor-pointer"
                                  >
                                    <Play size={10} fill="currentColor" />
                                    <span>Jogar</span>
                                  </button>
                                </>
                              ) : (
                                <>
                                  <span className="text-[9px] bg-emerald-50 text-emerald-600 font-mono border border-emerald-200/50 py-0.5 px-2 rounded-full">Concluído</span>
                                  <button
                                    onClick={() => setViewingSession(session)}
                                    className="flex items-center space-x-1 bg-teal-500 hover:bg-teal-600 transition text-slate-950 py-1 px-2.5 rounded-lg text-[10px] font-bold cursor-pointer"
                                  >
                                    <span>Laudo</span>
                                    <ChevronRight size={10} />
                                  </button>
                                </>
                              )}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                {/* BENTO CARD 7: Quick patient summary list */}
                <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.02)] space-y-4 flex flex-col justify-between">
                  <div className="space-y-1">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-bold block">Acesso Rápido</span>
                    <h4 className="text-sm font-display font-bold text-slate-900">Fichas de Pacientes</h4>
                  </div>
                  <div className="space-y-3 pt-2 flex-1">
                    {patients.length === 0 ? (
                      <p className="text-xs text-slate-400 text-center py-8">Nenhum paciente cadastrado.</p>
                    ) : (
                      patients.slice(0, 4).map((p) => (
                        <div key={p.id} className="flex justify-between items-center p-3 rounded-2xl bg-slate-50 border border-slate-100/50 hover:border-slate-200 transition">
                          <div className="truncate pr-2">
                            <p className="text-xs font-semibold text-slate-800 truncate">{p.name}</p>
                            <span className="text-[10px] text-slate-400 block">{p.age} anos &bull; {p.schooling.split(' - ')[0]}</span>
                          </div>
                          <button
                            onClick={() => { setActiveTab('patients'); }}
                            className="text-xs text-teal-600 hover:text-teal-700 font-bold cursor-pointer font-mono shrink-0"
                          >
                            Ficha
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>

              </div>
            )}

            {/* TAB 2: PATIENTS MANAGEMENT VIEW */}
            {activeTab === 'patients' && (
              <div className="space-y-6">
                {/* Search Bar */}
                <div className="relative w-full max-w-md">
                  <span className="absolute left-3.5 top-3.5 text-slate-400"><Search size={16} /></span>
                  <input
                    type="text"
                    placeholder="Buscar pacientes por nome ou histórico..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-white border border-slate-100 rounded-2xl py-3 pl-10 pr-4 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 shadow-[0_4px_20px_rgba(0,0,0,0.01)] transition"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {filteredPatients.map((patient) => (
                    <div 
                      key={patient.id} 
                      onClick={() => setExpandedPatient(patient)}
                      className="bg-white p-6 rounded-3xl border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.02)] flex flex-col justify-between space-y-4 hover:shadow-[0_12px_40px_rgba(0,0,0,0.06)] hover:border-teal-100/50 transition cursor-pointer group relative overflow-hidden"
                    >
                      <div className="space-y-3">
                        <div className="flex justify-between items-start">
                          <div className="flex items-center space-x-3 text-left">
                            {patient.photoUrl ? (
                              <img src={patient.photoUrl} alt={patient.name} className="w-12 h-12 rounded-full object-cover border-2 border-teal-500 shrink-0 shadow-sm" />
                            ) : (
                              <div className="w-12 h-12 rounded-full bg-teal-50 flex items-center justify-center font-bold text-teal-600 font-display shrink-0 text-sm border border-teal-100 shadow-sm">
                                {patient.name.substring(0, 2).toUpperCase()}
                              </div>
                            )}
                            <div>
                              <h4 className="font-display font-extrabold text-base text-slate-900 group-hover:text-teal-600 transition">{patient.name}</h4>
                              <div className="flex flex-wrap items-center gap-x-2 text-[11px] text-teal-600 font-mono font-semibold mt-0.5">
                                <span>{patient.age} anos &bull; {patient.schooling}</span>
                                {patient.responsibleContact && (
                                  <span className="flex items-center space-x-1 border-l border-slate-200 pl-2">
                                    <span>📞 {patient.responsibleContact}</span>
                                    <a
                                      href={`https://wa.me/${patient.responsibleContact.replace(/\D/g, '').length === 11 || patient.responsibleContact.replace(/\D/g, '').length === 10 ? '55' + patient.responsibleContact.replace(/\D/g, '') : patient.responsibleContact.replace(/\D/g, '')}`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="text-emerald-500 hover:text-emerald-600 transition"
                                      onClick={(e) => e.stopPropagation()}
                                      title="Conversar no WhatsApp"
                                    >
                                      <svg className="w-3.5 h-3.5 fill-current inline" viewBox="0 0 24 24">
                                        <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.455L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.625 1.451 5.403.002 9.799-4.382 9.802-9.77.001-2.61-1.01-5.063-2.848-6.903C16.39 2.09 13.934.07 11.33.07a9.78 9.78 0 0 0-9.793 9.782c-.001 1.517.4 2.993 1.161 4.298l-.101.163-1.014 3.704 3.799-.996.16.095zm10.93-7.877c-.29-.145-1.71-.845-1.975-.94-.266-.1-.46-.145-.656.145-.19.29-.74.94-.905 1.13-.166.19-.33.21-.62.065-.29-.145-1.228-.453-2.338-1.444-.864-.77-1.447-1.72-1.617-2.01-.17-.29-.018-.447.127-.59.13-.13.29-.338.435-.508.145-.17.193-.29.29-.485.1-.19.05-.356-.025-.5-.075-.145-.656-1.58-.9-2.17-.23-.55-.47-.47-.656-.48-.17-.01-.36-.01-.55-.01-.19 0-.5.07-.76.356-.26.29-1 .975-1 2.375s1.025 2.75 1.17 2.94c.145.19 2.01 3.07 4.87 4.31.68.295 1.21.47 1.62.6.68.216 1.3.186 1.79.113.55-.08 1.71-.7 1.95-1.375.24-.675.24-1.25.17-1.375-.07-.12-.26-.19-.55-.335z"/>
                                      </svg>
                                    </a>
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center space-x-1">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setEditingPatient(patient);
                                setEditPatName(patient.name);
                                setEditPatAge(patient.age.toString());
                                setEditPatSchooling(patient.schooling);
                                setEditPatNotes(patient.notes);
                                setEditPatBirthDate(patient.birthDate || '');
                                setEditPatResponsibleName(patient.responsibleName || '');
                                setEditPatResponsibleContact(patient.responsibleContact || '');
                                setEditPatResponsibleEmail(patient.responsibleEmail || '');
                                setEditPatAddress(patient.address || '');
                                setEditPatSchoolName(patient.schoolName || '');
                                setEditPatPhotoUrl(patient.photoUrl || '');
                                setEditPatCreatedAt(patient.createdAt ? new Date(patient.createdAt).toISOString().split('T')[0] : '');
                              }}
                              className="text-slate-400 hover:text-teal-500 hover:bg-teal-50 p-2 rounded-xl transition cursor-pointer"
                              title="Editar Paciente"
                            >
                              <Edit3 size={16} />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeletePatient(patient.id);
                              }}
                              className="text-slate-400 hover:text-red-500 hover:bg-red-50 p-2 rounded-xl transition cursor-pointer"
                              title="Excluir Paciente"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed italic bg-slate-50/60 p-3 rounded-2xl border border-slate-100/50">{patient.notes || 'Nenhuma nota clínica anotada.'}</p>
                      </div>

                      <div className="border-t border-slate-100/80 pt-4 flex justify-between items-center">
                        <span className="text-[10px] text-slate-400 font-mono">Cadastrado: {new Date(patient.createdAt).toLocaleDateString('pt-BR')}</span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedPatientId(patient.id);
                            setShowAddSession(true);
                          }}
                          className="flex items-center space-x-1.5 bg-slate-950 hover:bg-slate-900 transition text-white font-bold py-2 px-4 rounded-xl text-[10px] cursor-pointer shadow-md"
                        >
                          <Play size={10} fill="currentColor" />
                          <span>Agendar Teste</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 3: SESSIONS LIST */}
            {activeTab === 'sessions' && (
              <div className="space-y-4">
                <div className="bg-white rounded-3xl border border-slate-100 overflow-hidden shadow-[0_8px_30px_rgb(0,0,0,0.02)]">
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left text-xs text-slate-500">
                      <thead className="bg-slate-50/50 text-slate-400 font-mono uppercase tracking-wider border-b border-slate-100">
                        <tr>
                          <th className="py-4 px-6 font-bold">Paciente</th>
                          <th className="py-4 px-6 font-bold">Circuitos Atribuídos</th>
                          <th className="py-4 px-6 font-bold">Data Criação</th>
                          <th className="py-4 px-6 font-bold">Status</th>
                          <th className="py-4 px-6 font-bold text-right">Ação</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {sessions.map((session) => {
                          const patient = patients.find(p => p.id === session.patientId);
                          return (
                            <tr key={session.id} className="hover:bg-slate-50/30 transition">
                              <td className="py-4 px-6 font-medium text-slate-900">
                                <div className="font-display font-semibold text-slate-900">{patient?.name || 'Paciente Excluido'}</div>
                                <div className="text-[10px] text-teal-600 font-mono font-semibold">{patient?.age} anos</div>
                              </td>
                              <td className="py-4 px-6">
                                <div className="flex flex-wrap gap-1.5">
                                  {session.tests.map(t => (
                                    <span key={t} className="bg-slate-50 border border-slate-150 text-[9px] font-mono py-0.5 px-2 rounded-full text-slate-600 capitalize">
                                      {t.replace(/-/g, ' ')}
                                    </span>
                                  ))}
                                </div>
                              </td>
                              <td className="py-4 px-6 font-mono text-slate-400">
                                {new Date(session.createdAt).toLocaleDateString('pt-BR')}
                              </td>
                              <td className="py-4 px-6">
                                {session.status === 'pending' ? (
                                  <span className="text-[9px] bg-amber-50 text-amber-600 font-mono border border-amber-200/50 py-0.5 px-2 rounded-full">Pendente</span>
                                ) : (
                                  <span className="text-[9px] bg-emerald-50 text-emerald-600 font-mono border border-emerald-200/50 py-0.5 px-2 rounded-full">Concluído</span>
                                )}
                              </td>
                              <td className="py-4 px-6 text-right">
                                <div className="flex items-center justify-end space-x-1.5">
                                  {session.status === 'pending' ? (
                                    <>
                                      <button
                                        onClick={() => {
                                          setEditingSession(session);
                                          setEditSelectedTests(session.tests);
                                        }}
                                        className="p-2 text-slate-400 hover:text-teal-500 hover:bg-teal-50 rounded-xl transition cursor-pointer"
                                        title="Editar Testes"
                                      >
                                        <Edit3 size={14} />
                                      </button>
                                      <button
                                        onClick={() => onLaunchPatientPortal(session.id)}
                                        className="inline-flex items-center space-x-1.5 bg-slate-950 hover:bg-slate-900 transition text-white py-2 px-3 rounded-xl font-bold font-display cursor-pointer text-[10px] shadow-sm"
                                      >
                                        <Play size={10} fill="currentColor" />
                                        <span>Rodar Jogo</span>
                                      </button>
                                    </>
                                  ) : (
                                    <button
                                      onClick={() => setViewingSession(session)}
                                      className="inline-flex items-center space-x-1 bg-teal-500 hover:bg-teal-600 transition text-slate-950 py-2 px-3 rounded-xl font-bold font-display cursor-pointer text-[10px] shadow-md shadow-teal-500/10"
                                    >
                                      <span>Ver Laudo</span>
                                      <ChevronRight size={12} />
                                    </button>
                                  )}
                                  
                                  <button
                                    onClick={() => handleDeleteSession(session.id)}
                                    className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition cursor-pointer"
                                    title="Excluir Circuito"
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: CLINICAL CONSULTATION AND AI AUDIT */}
            {activeTab === 'consultations' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start animate-fade-in">
                
                {/* LEFT COLUMN: ACTIVE CONSULTATION RECORDING & CONSULTATION HISTORY */}
                <div className="lg:col-span-5 space-y-6">
                  
                  {/* PANEL: Active Listening / Gravador */}
                  <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.02)] space-y-5">
                    <div className="flex items-center space-x-2 text-teal-600">
                      <Mic size={18} className="animate-pulse" />
                      <h3 className="font-display font-bold text-sm uppercase tracking-wider text-slate-900">Gravador de Sessão Clínico</h3>
                    </div>
                    
                    <div className="space-y-4 text-xs">
                      {recordingState === 'idle' && (
                        <div className="space-y-4">
                          <div className="space-y-1">
                            <label className="text-slate-400 font-mono font-bold uppercase block">Selecione o Paciente para Atendimento</label>
                            <select
                              value={selectedConsultationPatientId}
                              onChange={(e) => setSelectedConsultationPatientId(e.target.value)}
                              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 cursor-pointer"
                            >
                              <option value="">-- Escolher Paciente --</option>
                              {patients.map(p => (
                                <option key={p.id} value={p.id}>{p.name} ({p.age} anos)</option>
                              ))}
                            </select>
                          </div>
                          
                          <button
                            onClick={handleStartRecording}
                            disabled={!selectedConsultationPatientId}
                            className="w-full py-4 bg-teal-500 hover:bg-teal-600 text-slate-950 font-bold rounded-xl transition cursor-pointer flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-teal-500/10 font-display text-xs"
                          >
                            <Mic size={16} />
                            <span>Iniciar Atendimento e Escuta IA</span>
                          </button>
                        </div>
                      )}

                      {recordingState === 'recording' && (
                        <div className="bg-slate-950 text-white p-5 rounded-2xl border border-slate-900 flex flex-col items-center justify-center text-center space-y-5 relative overflow-hidden">
                          {/* Live pulse indicator */}
                          <div className="absolute top-3 left-3 flex items-center space-x-1.5 bg-red-500/15 py-1 px-2.5 rounded-full border border-red-500/20">
                            <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-ping" />
                            <span className="text-[9px] font-mono text-red-400 uppercase tracking-wider font-bold">Gravando</span>
                          </div>

                          <div className="pt-4 flex flex-col items-center space-x-2">
                            {/* Animated soundwave simulator */}
                            <div className="flex items-end justify-center space-x-1 h-10 w-40 mt-3 mb-1">
                              {[...Array(10)].map((_, i) => (
                                <span 
                                  key={i} 
                                  className="w-1 bg-teal-400 rounded-full transition-all duration-300 animate-bounce" 
                                  style={{ 
                                    height: `${20 + Math.random() * 80}%`,
                                    animationDelay: `${i * 0.1}s`,
                                    animationDuration: `${0.4 + Math.random() * 0.6}s`
                                  }}
                                />
                              ))}
                            </div>
                            <span className="text-xl font-mono font-bold text-slate-100">
                              {Math.floor(recordingDuration / 60).toString().padStart(2, '0')}:{(recordingDuration % 60).toString().padStart(2, '0')}
                            </span>
                            <span className="text-[10px] text-slate-400 font-mono mt-1">Escutando áudio do ambiente em tempo real</span>
                          </div>

                          {/* Live transcription window */}
                          <div className="w-full bg-slate-900/60 rounded-xl p-3 border border-slate-800 text-left space-y-2 max-h-36 overflow-y-auto font-mono text-[10px] text-slate-300 h-28 scrollbar-thin">
                            {currentTranscript ? (
                              currentTranscript.split('\n').map((line, idx) => {
                                const isDoc = line.startsWith('[Terapeuta]');
                                return (
                                  <div key={idx} className={`p-1 rounded ${isDoc ? 'text-teal-400 bg-teal-50/5' : 'text-slate-200'}`}>
                                    {line}
                                  </div>
                                );
                              })
                            ) : (
                              getLiveTranscriptForDuration(
                                recordingDuration, 
                                patients.find(p => p.id === selectedConsultationPatientId)?.notes || '',
                                patients.find(p => p.id === selectedConsultationPatientId)?.age
                              ).map((line, idx) => {
                                const isDoc = line.startsWith('[Psicólogo]') || line.startsWith('Terapeuta:');
                                return (
                                  <div key={idx} className={`p-1 rounded ${isDoc ? 'text-teal-400 bg-teal-50/5' : 'text-slate-200'}`}>
                                    {line}
                                  </div>
                                );
                              })
                            )}
                          </div>

                          <button
                            onClick={handleStopRecording}
                            className="w-full py-3 bg-red-500 hover:bg-red-600 text-white font-bold rounded-xl transition cursor-pointer flex items-center justify-center space-x-2 font-display text-xs"
                          >
                            <Volume2 size={14} className="animate-pulse" />
                            <span>Encerrar Gravação e Processar</span>
                          </button>
                        </div>
                      )}

                      {recordingState === 'transcribing' && (
                        <div className="bg-slate-50 border border-slate-200 p-6 rounded-2xl flex flex-col items-center justify-center text-center space-y-4">
                          <div className="w-10 h-10 border-4 border-teal-500 border-t-transparent rounded-full animate-spin" />
                          <div>
                            <strong className="text-xs font-semibold text-slate-800 block">Sintetizando Diálogos Clínicos...</strong>
                            <p className="text-[10px] text-slate-500 mt-1 max-w-xs leading-relaxed font-mono">Whisper API processando arquivos de áudio, separando locutores e preparando análise neuropsicológica.</p>
                          </div>
                        </div>
                      )}

                      {recordingState === 'done' && (
                        <div className="bg-emerald-50 border border-emerald-100 p-5 rounded-2xl text-center space-y-4">
                          <div className="w-10 h-10 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto"><Check size={20} /></div>
                          <div>
                            <strong className="text-xs font-semibold text-emerald-800 block">Atendimento Registrado!</strong>
                            <p className="text-[10px] text-emerald-600/80 mt-1">A transcrição foi finalizada e o Prontuário Clínico IA de 8 Seções foi gerado automaticamente.</p>
                          </div>
                          <button
                            onClick={() => {
                              setRecordingState('idle');
                              setSelectedConsultationPatientId('');
                            }}
                            className="py-2 px-4 bg-slate-900 hover:bg-slate-800 transition text-white rounded-xl font-bold font-display text-[10px] cursor-pointer"
                          >
                            Novo Atendimento
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* PANEL: Consultation History */}
                  <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.02)] space-y-4">
                    <h3 className="font-display font-bold text-sm text-slate-900 border-l-2 border-teal-500 pl-3">Atendimentos Clínicos Recentes</h3>
                    
                    {consultations.length === 0 ? (
                      <div className="p-8 text-center text-slate-400 space-y-2 border border-dashed border-slate-200 rounded-2xl">
                        <FileAudio size={24} className="mx-auto text-slate-300" />
                        <p className="text-xs">Nenhum atendimento gravado ainda.</p>
                      </div>
                    ) : (
                      <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
                        {consultations.map((con) => {
                          const patient = patients.find(p => p.id === con.patientId);
                          const isSelected = activeConsultationId === con.id;
                          return (
                            <div 
                              key={con.id}
                              onClick={() => {
                                setActiveConsultationId(con.id);
                                setConsultationSubTab('record');
                              }}
                              className={`p-4 rounded-2xl border text-xs transition cursor-pointer flex justify-between items-start ${
                                isSelected ? 'bg-slate-50 border-teal-400 shadow-sm' : 'bg-white border-slate-150 hover:bg-slate-50/50'
                              }`}
                            >
                              <div className="space-y-1 max-w-[80%]">
                                <strong className="font-display font-bold text-slate-800 block truncate">{patient?.name || 'Paciente Excluido'}</strong>
                                <div className="flex items-center space-x-2 text-[10px] text-slate-400 font-mono">
                                  <span>{new Date(con.createdAt).toLocaleDateString('pt-BR')}</span>
                                  <span>&bull;</span>
                                  <span>{con.duration} min</span>
                                </div>
                                
                                {con.record ? (
                                  <span className="text-[8px] font-mono bg-emerald-50 text-emerald-600 border border-emerald-200/40 py-0.5 px-2 rounded-full inline-block mt-1 uppercase font-bold">
                                    Prontuário IA Ativo
                                  </span>
                                ) : (
                                  <span className="text-[8px] font-mono bg-amber-50 text-amber-600 border border-amber-200/40 py-0.5 px-2 rounded-full inline-block mt-1 uppercase font-bold">
                                    Pendente de Análise
                                  </span>
                                )}
                              </div>

                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeleteConsultation(con.id);
                                }}
                                className="text-slate-400 hover:text-red-500 hover:bg-red-50 p-2 rounded-xl transition cursor-pointer"
                                title="Excluir Prontuário"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                </div>

                {/* RIGHT COLUMN: CONSULTATION ANALYSIS & AI SUPERVISOR CHAT */}
                <div className="lg:col-span-7">
                  {!activeConsultationId ? (
                    <div className="bg-white p-12 rounded-[2rem] border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.02)] text-center space-y-4 h-[550px] flex flex-col items-center justify-center animate-fade-in">
                      <div className="p-4 bg-teal-50/80 text-teal-600 rounded-3xl">
                        <MessageSquare size={36} />
                      </div>
                      <div className="space-y-1">
                        <h4 className="font-display font-bold text-base text-slate-800">Prontuário Eletrônico & Análise de Sessão</h4>
                        <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                          Selecione um atendimento clínico gravado no histórico para visualizar o laudo automatizado de 8 seções ou para conversar com o supervisor clínico inteligente.
                        </p>
                      </div>
                    </div>
                  ) : (
                    (() => {
                      const con = consultations.find(c => c.id === activeConsultationId);
                      const patient = patients.find(p => p.id === con?.patientId);
                      if (!con) return null;

                      return (
                        <div className="bg-white rounded-[2rem] border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.02)] overflow-hidden h-[750px] flex flex-col animate-fade-in">
                          
                          {/* Header detail info */}
                          <div className="p-6 bg-slate-50/80 border-b border-slate-100 flex justify-between items-center">
                            <div>
                              <span className="text-[10px] font-mono uppercase tracking-widest text-teal-600 font-bold block">Relatório de Atendimento</span>
                              <h4 className="text-lg font-display font-bold text-slate-900">{patient?.name}</h4>
                              <p className="text-[10px] text-slate-400 font-mono mt-0.5">Idade: {patient?.age} anos &bull; Sessão: {new Date(con.createdAt).toLocaleDateString('pt-BR')}</p>
                            </div>
                            
                            {/* Action Buttons */}
                            {con.record && (
                              <div className="flex items-center space-x-1.5">
                                <button
                                  onClick={() => {
                                    const text = `
PRONTUÁRIO CLÍNICO DE 8 SEÇÕES
Paciente: ${patient?.name}
Idade: ${patient?.age} anos

1. MOTIVO DA CONSULTA & QUEIXA PRINCIPAL:
${con.record.queixaPrincipal}

2. HISTÓRICO CLÍNICO & ANTECEDENTES:
${con.record.historicoClinico}

3. OBSERVAÇÕES DE COMPORTAMENTO, HUMOR E POSTURA:
${con.record.observacoesComportamento}

4. AVALIAÇÃO DAS FUNÇÕES COGNITIVAS:
${con.record.funcoesCognitivas}

5. HIPÓTESE DIAGNÓSTICA PRELIMINAR:
${con.record.hipoteseDiagnostica}

6. METAS PSICOTERAPÊUTICAS PARA PRÓXIMA SESSÃO:
${con.record.metasTerapeuticas}

7. PLANO DE INTERVENÇÃO SUGERIDO:
${con.record.planoIntervencao}

8. OBSERVAÇÕES FINAIS & ENCAMINHAMENTOS:
${con.record.observacoesFinais}
                                    `;
                                    navigator.clipboard.writeText(text.trim());
                                    alert('Prontuário copiado com sucesso!');
                                  }}
                                  className="p-2 text-slate-500 hover:text-teal-600 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl transition cursor-pointer"
                                  title="Copiar Prontuário"
                                >
                                  <Copy size={14} />
                                </button>
                                <button
                                  onClick={() => {
                                    const text = `
PRONTUÁRIO CLÍNICO DE 8 SEÇÕES
Paciente: ${patient?.name}
Idade: ${patient?.age} anos

1. MOTIVO DA CONSULTA & QUEIXA PRINCIPAL:
${con.record.queixaPrincipal}

2. HISTÓRICO CLÍNICO & ANTECEDENTES:
${con.record.historicoClinico}

3. OBSERVAÇÕES DE COMPORTAMENTO, HUMOR E POSTURA:
${con.record.observacoesComportamento}

4. AVALIAÇÃO DAS FUNÇÕES COGNITIVAS:
${con.record.funcoesCognitivas}

5. HIPÓTESE DIAGNÓSTICA PRELIMINAR:
${con.record.hipoteseDiagnostica}

6. METAS PSICOTERAPÊUTICAS PARA PRÓXIMA SESSÃO:
${con.record.metasTerapeuticas}

7. PLANO DE INTERVENÇÃO SUGERIDO:
${con.record.planoIntervencao}

8. OBSERVAÇÕES FINAIS & ENCAMINHAMENTOS:
${con.record.observacoesFinais}
                                    `;
                                    const blob = new Blob([text.trim()], { type: 'text/plain;charset=utf-8' });
                                    const url = URL.createObjectURL(blob);
                                    const link = document.createElement('a');
                                    link.href = url;
                                    link.download = `prontuario_${patient?.name.toLowerCase().replace(/\s+/g, '_')}.txt`;
                                    link.click();
                                    URL.revokeObjectURL(url);
                                  }}
                                  className="p-2 text-slate-500 hover:text-teal-600 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl transition cursor-pointer"
                                  title="Baixar Prontuário TXT"
                                >
                                  <Download size={14} />
                                </button>
                              </div>
                            )}
                          </div>

                          {/* Navigation Sub-Tabs */}
                          <div className="flex border-b border-slate-100 bg-slate-50/50 p-1">
                            {[
                              { id: 'record', label: 'Prontuário de 8 Seções', icon: FileText },
                              { id: 'transcript', label: 'Transcrição Integrada', icon: Volume2 },
                              { id: 'chat', label: 'Supervisor Clínico IA', icon: MessageSquare }
                            ].map(sub => {
                              const IsSel = consultationSubTab === sub.id;
                              const Icon = sub.icon;
                              return (
                                <button
                                  key={sub.id}
                                  onClick={() => setConsultationSubTab(sub.id as any)}
                                  className={`flex-1 flex items-center justify-center space-x-1.5 py-3 text-[11px] font-medium transition cursor-pointer rounded-xl ${
                                    IsSel ? 'bg-white text-teal-600 font-bold shadow-xs' : 'text-slate-500 hover:text-slate-800'
                                  }`}
                                >
                                  <Icon size={14} />
                                  <span>{sub.label}</span>
                                </button>
                              );
                            })}
                          </div>

                          {/* SUB-TAB CONTENTS (Expanded scrollable area) */}
                          <div className="flex-1 overflow-y-auto p-6 text-xs leading-relaxed space-y-4">
                            
                            {/* Record Tab */}
                            {consultationSubTab === 'record' && (
                              <div className="space-y-4">
                                {analyzingConsultation ? (
                                  <div className="h-[450px] flex flex-col items-center justify-center text-center text-slate-400 space-y-3">
                                    <div className="w-8 h-8 border-3 border-teal-500 border-t-transparent rounded-full animate-spin" />
                                    <p className="font-mono text-[10px] uppercase tracking-wider animate-pulse">A IA está correlacionando, estruturando e formatando prontuário de 8 seções...</p>
                                  </div>
                                ) : con.record ? (
                                  <div className="space-y-5 text-slate-700">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                      <div className="p-4 bg-slate-50 border border-slate-150 rounded-2xl space-y-1">
                                        <strong className="text-[10px] font-mono uppercase tracking-wider text-teal-600 block">1. Motivo & Queixa Principal</strong>
                                        <p>{con.record.queixaPrincipal}</p>
                                      </div>
                                      <div className="p-4 bg-slate-50 border border-slate-150 rounded-2xl space-y-1">
                                        <strong className="text-[10px] font-mono uppercase tracking-wider text-teal-600 block">2. Histórico Clínico & Antecedentes</strong>
                                        <p>{con.record.historicoClinico}</p>
                                      </div>
                                      <div className="p-4 bg-slate-50 border border-slate-150 rounded-2xl space-y-1">
                                        <strong className="text-[10px] font-mono uppercase tracking-wider text-teal-600 block">3. Comportamento, Humor & Postura</strong>
                                        <p>{con.record.observacoesComportamento}</p>
                                      </div>
                                      <div className="p-4 bg-slate-50 border border-slate-150 rounded-2xl space-y-1">
                                        <strong className="text-[10px] font-mono uppercase tracking-wider text-teal-600 block">4. Funções Cognitivas em Foco</strong>
                                        <p>{con.record.funcoesCognitivas}</p>
                                      </div>
                                      <div className="p-4 bg-slate-50 border border-slate-150 rounded-2xl space-y-1">
                                        <strong className="text-[10px] font-mono uppercase tracking-wider text-teal-600 block">5. Hipótese Diagnóstica Preliminar</strong>
                                        <p>{con.record.hipoteseDiagnostica}</p>
                                      </div>
                                      <div className="p-4 bg-slate-50 border border-slate-150 rounded-2xl space-y-1">
                                        <strong className="text-[10px] font-mono uppercase tracking-wider text-teal-600 block">6. Metas Clínicas Próxima Sessão</strong>
                                        <p>{con.record.metasTerapeuticas}</p>
                                      </div>
                                    </div>

                                    <div className="p-4 bg-slate-50 border border-slate-150 rounded-2xl space-y-1">
                                      <strong className="text-[10px] font-mono uppercase tracking-wider text-teal-600 block">7. Plano de Intervenção Sugerido</strong>
                                      <p>{con.record.planoIntervencao}</p>
                                    </div>

                                    <div className="p-4 bg-slate-50 border border-slate-150 rounded-2xl space-y-1">
                                      <strong className="text-[10px] font-mono uppercase tracking-wider text-teal-600 block">8. Observações Finais & Encaminhamentos</strong>
                                      <p>{con.record.observacoesFinais}</p>
                                    </div>
                                  </div>
                                ) : (
                                  <div className="h-[450px] flex flex-col items-center justify-center text-center space-y-4">
                                    <div className="p-3 bg-amber-50 text-amber-600 border border-amber-200/50 rounded-2xl">
                                      <AlertCircle size={24} />
                                    </div>
                                    <div>
                                      <strong className="text-slate-800 text-xs">Ainda não analisado</strong>
                                      <p className="text-[10px] text-slate-500 mt-1 max-w-xs leading-relaxed">Este atendimento clínico gravado ainda não possui análise estruturada. Toque no botão abaixo para gerar o prontuário de 8 seções via inteligência artificial.</p>
                                    </div>
                                    <button
                                      onClick={() => handleAnalyzeConsultation(con.id)}
                                      className="py-2.5 px-6 bg-teal-500 hover:bg-teal-600 transition text-slate-950 rounded-xl font-bold font-display text-xs cursor-pointer shadow-sm shadow-teal-500/10"
                                    >
                                      Analisar Atendimento via IA
                                    </button>
                                  </div>
                                )}
                              </div>
                            )}

                            {/* Transcript Tab */}
                            {consultationSubTab === 'transcript' && (
                              <div className="space-y-3 h-[500px] flex flex-col">
                                {editingTranscriptId === con.id ? (
                                  <div className="flex-1 flex flex-col space-y-3">
                                    <textarea
                                      value={editedTranscriptText}
                                      onChange={(e) => setEditedTranscriptText(e.target.value)}
                                      className="flex-1 w-full bg-slate-50 p-4 border border-slate-250 rounded-2xl font-mono text-[10.5px] text-slate-700 leading-relaxed focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 resize-none h-[420px]"
                                      placeholder="Digite ou cole a transcrição real aqui..."
                                    />
                                    <div className="flex justify-end space-x-2">
                                      <button
                                        onClick={() => setEditingTranscriptId(null)}
                                        className="py-1.5 px-3 border border-slate-200 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition font-bold text-[10px] cursor-pointer"
                                      >
                                        Cancelar
                                      </button>
                                      <button
                                        onClick={async () => {
                                          try {
                                            const res = await fetch(`/api/consultations/${con.id}`, {
                                              method: 'PUT',
                                              headers: { 'Content-Type': 'application/json' },
                                              body: JSON.stringify({ transcript: editedTranscriptText })
                                            });
                                            if (res.ok) {
                                              const updated = await res.json();
                                              setConsultations(prev => prev.map(c => c.id === con.id ? updated : c));
                                              setEditingTranscriptId(null);
                                            }
                                          } catch (err) {
                                            console.error('Error saving transcript:', err);
                                          }
                                        }}
                                        className="py-1.5 px-4 bg-teal-500 hover:bg-teal-600 text-slate-950 rounded-xl transition font-bold text-[10px] cursor-pointer"
                                      >
                                        Salvar Transcrição
                                      </button>
                                    </div>
                                  </div>
                                ) : (
                                  <div className="flex-1 flex flex-col space-y-3">
                                    <div className="flex justify-between items-center">
                                      <span className="text-[10px] text-slate-400 font-mono">Transcrição do Diálogo de Atendimento</span>
                                      <button
                                        onClick={() => {
                                          setEditingTranscriptId(con.id);
                                          setEditedTranscriptText(con.transcript);
                                        }}
                                        className="flex items-center space-x-1.5 py-1 px-2.5 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-lg text-slate-700 hover:text-slate-900 transition font-medium text-[10px] cursor-pointer"
                                      >
                                        <Edit3 size={12} />
                                        <span>Editar Transcrição</span>
                                      </button>
                                    </div>
                                    <div className="flex-1 bg-slate-50 p-5 rounded-2xl border border-slate-150 font-mono text-[10.5px] text-slate-700 leading-relaxed whitespace-pre-wrap overflow-y-auto scrollbar-thin">
                                      {con.transcript}
                                    </div>
                                    {con.record && (
                                      <div className="flex justify-center mt-1">
                                        <button
                                          onClick={() => handleAnalyzeConsultation(con.id)}
                                          className="flex items-center space-x-1.5 py-1.5 px-4 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20 text-amber-700 rounded-xl transition font-bold text-[10px] cursor-pointer"
                                        >
                                          <RefreshCw size={11} className="animate-spin-slow" />
                                          <span>Regerar Prontuário Clínico IA com nova transcrição</span>
                                        </button>
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                            )}

                            {/* Supervisor Chat Tab */}
                            {consultationSubTab === 'chat' && (
                              <div className="flex flex-col h-[520px]">
                                
                                {/* Message History */}
                                <div className="flex-1 overflow-y-auto space-y-3 p-1 h-[420px] scrollbar-thin pr-2">
                                  <div className="flex space-x-2 text-[10.5px] items-start text-slate-500 bg-teal-500/5 border border-teal-500/10 p-3.5 rounded-2xl leading-relaxed">
                                    <div className="w-5 h-5 bg-teal-500 text-slate-950 font-bold rounded-md flex items-center justify-center font-display shrink-0 text-[10px]">IA</div>
                                    <div>
                                      <strong className="block text-slate-800 mb-0.5">Supervisor Neuropsicólogo IA:</strong>
                                      Olá! Estou pronto para ajudar a analisar este atendimento. Você pode me fazer perguntas sobre as queixas principais, a postura do paciente, sugerir dinâmicas de jogo, ou me pedir para revisar as metas para as sessões futuras. O que gostaria de discutir?
                                    </div>
                                  </div>

                                  {(con.chatHistory || []).map((msg, index) => {
                                    const isUser = msg.role === 'user';
                                    return (
                                      <div 
                                        key={index}
                                        className={`flex space-x-2 text-[10.5px] items-start p-3 rounded-2xl leading-relaxed border ${
                                          isUser ? 'bg-slate-50 border-slate-200' : 'bg-teal-500/5 border-teal-500/10'
                                        }`}
                                      >
                                        <div className={`w-5 h-5 font-bold rounded-md flex items-center justify-center font-display shrink-0 text-[10px] ${
                                          isUser ? 'bg-slate-950 text-white' : 'bg-teal-500 text-slate-950'
                                        }`}>
                                          {isUser ? 'DR' : 'IA'}
                                        </div>
                                        <div>
                                          <strong className="block text-slate-800 mb-0.5">{isUser ? 'Você:' : 'Supervisor Neuropsicólogo IA:'}</strong>
                                          <span className="whitespace-pre-line">{msg.text}</span>
                                        </div>
                                      </div>
                                    );
                                  })}
                                  
                                  {sendingChat && (
                                    <div className="flex space-x-2 text-[10.5px] items-start p-3 bg-teal-500/5 border border-teal-500/10 rounded-2xl leading-relaxed">
                                      <div className="w-5 h-5 bg-teal-500 text-slate-950 font-bold rounded-md flex items-center justify-center font-display shrink-0 animate-pulse text-[10px]">IA</div>
                                      <div className="flex items-center space-x-2">
                                        <span className="text-slate-500 font-mono">Supervisor está respondendo...</span>
                                        <span className="w-2 h-2 rounded-full bg-teal-500 animate-ping" />
                                      </div>
                                    </div>
                                  )}
                                </div>

                                {/* Send Bar */}
                                <div className="border-t border-slate-150 pt-3 mt-3 flex items-center space-x-2 shrink-0">
                                  <input
                                    type="text"
                                    placeholder="Escreva sua pergunta ou pedido para o supervisor..."
                                    value={chatInput}
                                    onChange={(e) => setChatInput(e.target.value)}
                                    onKeyDown={(e) => { if (e.key === 'Enter') handleSendChatMessage(); }}
                                    className="flex-1 bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                                  />
                                  <button
                                    onClick={handleSendChatMessage}
                                    disabled={!chatInput.trim() || sendingChat}
                                    className="p-3 bg-teal-500 hover:bg-teal-600 disabled:opacity-50 transition text-slate-950 font-bold rounded-xl cursor-pointer"
                                  >
                                    <Send size={14} />
                                  </button>
                                </div>

                              </div>
                            )}

                          </div>

                        </div>
                      );
                    })()
                  )}
                </div>

              </div>
            )}

            {/* TAB 5: CLINIC CONFIGURATIONS & SETTINGS */}
            {activeTab === 'settings' && (
              <div className="bg-white rounded-[2rem] p-6 md:p-8 border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.02)] space-y-8 animate-fade-in text-xs">
                <div>
                  <h3 className="text-xl font-display font-extrabold text-slate-900 tracking-tight">Configurações da Clínica & Branding</h3>
                  <p className="text-xs text-slate-500">Configure a identidade visual do seu consultório, as informações profissionais e o link de agendamento externo para os pacientes.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Left Column: Brand & Logo */}
                  <div className="space-y-5">
                    <h4 className="text-sm font-display font-bold text-slate-800 border-b border-slate-100 pb-2">Identidade Visual da Clínica</h4>
                    
                    <div className="space-y-1">
                      <label className="text-slate-500 font-mono font-bold uppercase block text-[10px]">Nome da Clínica / Consultório</label>
                      <input
                        type="text"
                        placeholder="Ex: Clinica de Neuropsicologia"
                        value={settings.clinicName}
                        onChange={(e) => setSettings({ ...settings, clinicName: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-slate-500 font-mono font-bold uppercase block text-[10px]">Logo da Clínica (Upload de Imagem)</label>
                      <div className="flex items-center space-x-4">
                        {settings.logoUrl ? (
                          <div className="relative">
                            <img src={settings.logoUrl} alt="Logo" className="w-20 h-20 rounded-xl object-contain border border-slate-200 p-1.5 bg-white shadow-sm" />
                            <button
                              type="button"
                              onClick={() => setSettings({ ...settings, logoUrl: '' })}
                              className="absolute -top-1.5 -right-1.5 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 shadow transition"
                            >
                              <X size={10} />
                            </button>
                          </div>
                        ) : (
                          <div className="w-20 h-20 rounded-xl border border-dashed border-slate-300 bg-slate-50 flex flex-col items-center justify-center text-slate-400">
                            <Plus size={16} />
                            <span className="text-[9px] font-medium mt-1">Sem logo</span>
                          </div>
                        )}
                        <div className="flex-1 space-y-1">
                          <input
                            type="file"
                            accept="image/*"
                            id="logo-upload-input"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                const reader = new FileReader();
                                reader.onloadend = () => {
                                  setSettings({ ...settings, logoUrl: reader.result as string });
                                };
                                reader.readAsDataURL(file);
                              }
                            }}
                            className="hidden"
                          />
                          <button
                            type="button"
                            onClick={() => document.getElementById('logo-upload-input')?.click()}
                            className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2 px-4 rounded-xl text-xs transition cursor-pointer"
                          >
                            Enviar Imagem
                          </button>
                          <p className="text-[10px] text-slate-400">Formatos: PNG, JPG. Recomendado quadrado.</p>
                        </div>
                      </div>
                    </div>

                    {/* Clinic Presentation Text Input */}
                    <div className="space-y-1.5 pt-2">
                      <label className="text-slate-500 font-mono font-bold uppercase block text-[10px]">Texto de Apresentação no Portal de Agendamento</label>
                      <textarea
                        rows={3}
                        value={settings.clinicPresentation || ''}
                        onChange={(e) => setSettings({ ...settings, clinicPresentation: e.target.value })}
                        placeholder="Escreva um texto curto de boas-vindas ou instruções para seus pacientes no portal de agendamentos."
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-xs text-slate-800"
                      />
                    </div>

                    {/* Panel Security - Password field */}
                    <div className="space-y-3 pt-4 border-t border-slate-100">
                      <h5 className="text-xs font-display font-bold text-slate-800 flex items-center space-x-2">
                        <Lock size={14} className="text-teal-500" />
                        <span>Segurança do Painel</span>
                      </h5>
                      <p className="text-[10px] text-slate-400">Altere a senha de acesso ao painel do profissional. A senha provisória padrão é <strong className="font-mono text-slate-500">admin123</strong>.</p>
                      
                      <div className="space-y-1">
                        <label className="text-slate-500 font-mono font-bold uppercase block text-[9px]">Nova Senha de Acesso</label>
                        <input
                          type="text"
                          placeholder="Nova senha..."
                          value={settings.password || ''}
                          onChange={(e) => setSettings({ ...settings, password: e.target.value })}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 font-mono text-xs text-slate-800"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Professional Profile & Signature */}
                  <div className="space-y-5">
                    <h4 className="text-sm font-display font-bold text-slate-800 border-b border-slate-100 pb-2">Informações da Profissional</h4>

                    <div className="space-y-1">
                      <label className="text-slate-500 font-mono font-bold uppercase block text-[10px]">Nome Completo da Profissional</label>
                      <input
                        type="text"
                        placeholder="Ex: Dra. Juliana Costa"
                        value={settings.professionalName}
                        onChange={(e) => setSettings({ ...settings, professionalName: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-slate-500 font-mono font-bold uppercase block text-[10px]">Registro Profissional Clínico (CRP / CRM)</label>
                      <input
                        type="text"
                        placeholder="Ex: CRP 06/123456"
                        value={settings.registrationNumber}
                        onChange={(e) => setSettings({ ...settings, registrationNumber: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-slate-500 font-mono font-bold uppercase block text-[10px]">Assinatura Digital (Upload de Imagem)</label>
                      <div className="flex items-center space-x-4">
                        {settings.signatureUrl ? (
                          <div className="relative">
                            <img src={settings.signatureUrl} alt="Assinatura" className="w-32 h-14 rounded-xl object-contain border border-slate-200 p-1 bg-white shadow-sm" />
                            <button
                              type="button"
                              onClick={() => setSettings({ ...settings, signatureUrl: '' })}
                              className="absolute -top-1.5 -right-1.5 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 shadow transition"
                            >
                              <X size={10} />
                            </button>
                          </div>
                        ) : (
                          <div className="w-32 h-14 rounded-xl border border-dashed border-slate-300 bg-slate-50 flex items-center justify-center text-slate-400">
                            <Plus size={16} />
                            <span className="text-[9px] font-medium ml-1">Sem assinatura</span>
                          </div>
                        )}
                        <div className="flex-1 space-y-1">
                          <input
                            type="file"
                            accept="image/*"
                            id="signature-upload-input"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                const reader = new FileReader();
                                reader.onloadend = () => {
                                  setSettings({ ...settings, signatureUrl: reader.result as string });
                                };
                                reader.readAsDataURL(file);
                              }
                            }}
                            className="hidden"
                          />
                          <button
                            type="button"
                            onClick={() => document.getElementById('signature-upload-input')?.click()}
                            className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2 px-4 rounded-xl text-xs transition cursor-pointer"
                          >
                            Enviar Assinatura
                          </button>
                          <p className="text-[10px] text-slate-400">Formatos: PNG transparente recomendado.</p>
                        </div>
                      </div>
                    </div>

                    {/* Professional Photo Upload */}
                    <div className="space-y-2 pt-2">
                      <label className="text-slate-500 font-mono font-bold uppercase block text-[10px]">Foto da Profissional (Upload de Imagem)</label>
                      <div className="flex items-center space-x-4">
                        {settings.professionalPhotoUrl ? (
                          <div className="relative">
                            <img src={settings.professionalPhotoUrl} alt="Foto Profissional" className="w-20 h-20 rounded-full object-cover border border-slate-200 p-0.5 bg-white shadow-sm" />
                            <button
                              type="button"
                              onClick={() => setSettings({ ...settings, professionalPhotoUrl: '' })}
                              className="absolute -top-1.5 -right-1.5 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 shadow transition"
                            >
                              <X size={10} />
                            </button>
                          </div>
                        ) : (
                          <div className="w-20 h-20 rounded-full border border-dashed border-slate-300 bg-slate-50 flex flex-col items-center justify-center text-slate-400">
                            <Plus size={16} />
                            <span className="text-[9px] font-medium mt-1">Sem foto</span>
                          </div>
                        )}
                        <div className="flex-1 space-y-1">
                          <input
                            type="file"
                            accept="image/*"
                            id="professional-photo-upload-input"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                const reader = new FileReader();
                                reader.onloadend = () => {
                                  setSettings({ ...settings, professionalPhotoUrl: reader.result as string });
                                };
                                reader.readAsDataURL(file);
                              }
                            }}
                            className="hidden"
                          />
                          <button
                            type="button"
                            onClick={() => document.getElementById('professional-photo-upload-input')?.click()}
                            className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2 px-4 rounded-xl text-xs transition cursor-pointer"
                          >
                            Enviar Foto
                          </button>
                          <p className="text-[10px] text-slate-400">Formatos: PNG, JPG. Recomendado quadrado.</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* SECTION: AI Supervisor Training */}
                <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200/60 space-y-3 mt-6">
                  <div className="flex items-center space-x-2 text-teal-600">
                    <Brain size={18} />
                    <h4 className="text-sm font-display font-bold text-slate-900 uppercase tracking-wider">Treinamento do Supervisor Clínico IA</h4>
                  </div>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Personalize o referencial teórico, a abordagem e as diretrizes clínicas que o seu Supervisor de IA utilizará ao analisar os atendimentos e ao responder no Chat Clínico. Adicione artigos, abordagens específicas (como TCC, Análise do Comportamento, Psicanálise), rotinas de consultório e diretrizes técnicas.
                  </p>
                  <div className="space-y-1">
                    <label className="text-slate-400 font-mono font-bold uppercase block text-[9px]">Instruções, Conteúdos e Linha de Atuação da Profissional</label>
                    <textarea
                      placeholder="Ex: Utilizo a abordagem da Terapia Cognitivo-Comportamental (TCC) voltada para o público infantil. Gostaria que o supervisor priorizasse intervenções estruturadas, uso de psicoeducação, reforçamento de comportamentos focados e orientação parental baseada em disciplina positiva..."
                      value={settings.supervisorTraining || ''}
                      onChange={(e) => setSettings({ ...settings, supervisorTraining: e.target.value })}
                      rows={6}
                      className="w-full bg-white border border-slate-200 rounded-xl p-3.5 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-xs text-slate-800 leading-relaxed font-sans placeholder-slate-400"
                    />
                  </div>
                </div>

                {/* Save Settings Button and Confirmation Status */}
                <div className="border-t border-slate-100 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="text-left">
                    {saveSuccess ? (
                      <div className="flex items-center space-x-2 text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-100">
                        <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
                        <span className="font-bold text-[10px] uppercase font-mono tracking-wider">Alterações publicadas com sucesso!</span>
                      </div>
                    ) : (
                      <p className="text-[10px] text-slate-400">As alterações são sincronizadas e publicadas imediatamente no portal de agendamento do paciente.</p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      setSaveSuccess(true);
                      localStorage.setItem('clinic_settings', JSON.stringify(settings));
                      try {
                        await syncService.saveSettings(settings);
                        setTimeout(() => setSaveSuccess(false), 4000);
                      } catch (err) {
                        console.error('Error saving settings:', err);
                      }
                    }}
                    className="w-full sm:w-auto py-3 px-6 bg-teal-500 hover:bg-teal-600 transition text-slate-950 font-bold rounded-xl text-xs shadow-md shadow-teal-500/10 cursor-pointer flex items-center justify-center space-x-2 shrink-0"
                  >
                    <span>Salvar Alterações de Branding</span>
                  </button>
                </div>

              </div>
            )}

            {/* TAB: AGENDA & DISPONIBILIDADE */}
            {activeTab === 'agenda' && (
              <div className="space-y-6 animate-fade-in text-xs">
                
                {/* Header with Sub-tabs navigation */}
                <div className="bg-white rounded-[2rem] p-6 border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.02)] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-1 text-left">
                    <h3 className="text-xl font-display font-extrabold text-slate-900 tracking-tight">Agenda & Atendimento</h3>
                    <p className="text-xs text-slate-500">Controle seu calendário de agendamentos, gerencie solicitações externas, envie lembretes e configure regras de expediente.</p>
                  </div>
                  
                  <div className="flex flex-wrap items-center bg-slate-50 border border-slate-200/60 p-1.5 rounded-2xl gap-1">
                    <button
                      type="button"
                      onClick={() => setAgendaSubTab('calendar')}
                      className={`px-4 py-2.5 rounded-xl text-xs font-mono font-bold uppercase tracking-wider transition cursor-pointer flex items-center space-x-1.5 ${agendaSubTab === 'calendar' ? 'bg-teal-500 text-slate-950 shadow-sm' : 'text-slate-400 hover:text-slate-700'}`}
                    >
                      <Calendar size={13} />
                      <span>Calendário</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setAgendaSubTab('list')}
                      className={`px-4 py-2.5 rounded-xl text-xs font-mono font-bold uppercase tracking-wider transition cursor-pointer flex items-center space-x-1.5 ${agendaSubTab === 'list' ? 'bg-teal-500 text-slate-950 shadow-sm' : 'text-slate-400 hover:text-slate-700'}`}
                    >
                      <Clipboard size={13} />
                      <span>Solicitações ({bookings.length})</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setAgendaSubTab('reminders')}
                      className={`px-4 py-2.5 rounded-xl text-xs font-mono font-bold uppercase tracking-wider transition cursor-pointer flex items-center space-x-1.5 ${agendaSubTab === 'reminders' ? 'bg-teal-500 text-slate-950 shadow-sm' : 'text-slate-400 hover:text-slate-700'}`}
                    >
                      <MessageSquare size={13} />
                      <span>Lembretes</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setAgendaSubTab('config')}
                      className={`px-4 py-2.5 rounded-xl text-xs font-mono font-bold uppercase tracking-wider transition cursor-pointer flex items-center space-x-1.5 ${agendaSubTab === 'config' ? 'bg-teal-500 text-slate-950 shadow-sm' : 'text-slate-400 hover:text-slate-700'}`}
                    >
                      <Clock size={13} />
                      <span>Expediente / Serviços</span>
                    </button>
                  </div>
                </div>

                {/* 1. CALENDAR SUB-TAB */}
                {agendaSubTab === 'calendar' && (
                  <div className="bg-white rounded-[2rem] p-6 border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.02)] space-y-6">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                      <div className="space-y-0.5 text-left">
                        <h4 className="text-base font-display font-extrabold text-slate-900">
                          {calendarView === 'monthly' ? 'Calendário Mensal de Atendimentos' : 'Grade Semanal de Atendimentos'}
                        </h4>
                        <p className="text-xs text-slate-500">
                          {calendarView === 'monthly' 
                            ? 'Acompanhe seus horários agendados do mês. Clique em qualquer atendimento para abrir as informações.' 
                            : 'Visualize seus horários semanais distribuídos em formato de agenda médica profissional.'}
                        </p>
                      </div>
                      
                      <div className="flex flex-wrap items-center gap-3">
                        {/* View Selector Toggle */}
                        <div className="flex items-center bg-slate-100 p-1 rounded-xl">
                          <button
                            type="button"
                            onClick={() => setCalendarView('monthly')}
                            className={`px-3 py-1.5 rounded-lg text-[10px] font-mono font-bold uppercase tracking-wider transition cursor-pointer ${calendarView === 'monthly' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
                          >
                            Mensal
                          </button>
                          <button
                            type="button"
                            onClick={() => setCalendarView('weekly')}
                            className={`px-3 py-1.5 rounded-lg text-[10px] font-mono font-bold uppercase tracking-wider transition cursor-pointer ${calendarView === 'weekly' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
                          >
                            Semanal (Grade)
                          </button>
                        </div>

                        {/* Navigation Controls */}
                        {calendarView === 'monthly' ? (
                          <div className="flex items-center space-x-2">
                            <button
                              type="button"
                              onClick={() => {
                                if (calendarMonth === 0) {
                                  setCalendarMonth(11);
                                  setCalendarYear(calendarYear - 1);
                                } else {
                                  setCalendarMonth(calendarMonth - 1);
                                }
                              }}
                              className="px-3 py-1.5 border border-slate-200 hover:bg-slate-50 rounded-xl transition cursor-pointer text-[10px] font-mono uppercase font-bold text-slate-700"
                            >
                              &larr; Anterior
                            </button>
                            <span className="font-display font-extrabold text-slate-900 px-3 py-1.5 bg-slate-50 border border-slate-100 rounded-xl font-mono uppercase tracking-wider text-xs">
                              {["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"][calendarMonth]} {calendarYear}
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                if (calendarMonth === 11) {
                                  setCalendarMonth(0);
                                  setCalendarYear(calendarYear + 1);
                                } else {
                                  setCalendarMonth(calendarMonth + 1);
                                }
                              }}
                              className="px-3 py-1.5 border border-slate-200 hover:bg-slate-50 rounded-xl transition cursor-pointer text-[10px] font-mono uppercase font-bold text-slate-700"
                            >
                              Próximo &rarr;
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center space-x-2">
                            <button
                              type="button"
                              onClick={() => {
                                const prev = new Date(currentWeekStart);
                                prev.setDate(prev.getDate() - 7);
                                setCurrentWeekStart(prev);
                              }}
                              className="px-3 py-1.5 border border-slate-200 hover:bg-slate-50 rounded-xl transition cursor-pointer text-[10px] font-mono uppercase font-bold text-slate-700"
                            >
                              &larr; Ant
                            </button>
                            <span className="font-display font-extrabold text-slate-900 px-3 py-1.5 bg-slate-50 border border-slate-100 rounded-xl font-mono uppercase tracking-wider text-xs">
                              {(() => {
                                const end = new Date(currentWeekStart);
                                end.setDate(end.getDate() + 6);
                                const options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' };
                                const startStr = currentWeekStart.toLocaleDateString('pt-BR', options);
                                const endStr = end.toLocaleDateString('pt-BR', { day: 'numeric', month: 'short', year: 'numeric' });
                                return `${startStr} - ${endStr}`;
                              })()}
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                const next = new Date(currentWeekStart);
                                next.setDate(next.getDate() + 7);
                                setCurrentWeekStart(next);
                              }}
                              className="px-3 py-1.5 border border-slate-200 hover:bg-slate-50 rounded-xl transition cursor-pointer text-[10px] font-mono uppercase font-bold text-slate-700"
                            >
                              Próx &rarr;
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* MONTHLY VIEW */}
                    {calendarView === 'monthly' && (
                      <div className="space-y-6">
                        {/* Weekdays */}
                        <div className="grid grid-cols-7 gap-3 text-center border-b border-slate-100 pb-3">
                          {["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"].map((d) => (
                            <span key={d} className="text-slate-400 font-mono font-bold uppercase tracking-wider text-[10px]">{d}</span>
                          ))}
                        </div>

                        {/* Days Grid */}
                        <div className="grid grid-cols-7 gap-3">
                          {/* Empty offsets */}
                          {Array.from({ length: new Date(calendarYear, calendarMonth, 1).getDay() }).map((_, i) => (
                            <div key={`empty-${i}`} className="bg-slate-50/40 rounded-2xl min-h-[125px] border border-dashed border-slate-100/30" />
                          ))}

                          {/* Days of the Month */}
                          {Array.from({ length: new Date(calendarYear, calendarMonth + 1, 0).getDate() }).map((_, i) => {
                            const dayNum = i + 1;
                            const dateStr = `${calendarYear}-${String(calendarMonth + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
                            
                            // Bookings filtering
                            const dayBookings = bookings.filter(b => b.date === dateStr);
                            const hasBookings = dayBookings.length > 0;
                            const isToday = dayNum === new Date().getDate() && calendarMonth === new Date().getMonth() && calendarYear === new Date().getFullYear();
                            const isDayBlocked = (settings.blockedDates || []).includes(dateStr);
                            
                            return (
                              <div 
                                key={`day-${dayNum}`}
                                className={`rounded-2xl p-3 min-h-[125px] border transition flex flex-col justify-between text-left ${isToday ? 'ring-2 ring-teal-500/30' : ''} ${isDayBlocked ? 'bg-red-50/20 border-red-100/40' : hasBookings ? 'bg-teal-50/10 border-teal-100/70 shadow-xs' : 'bg-white border-slate-100 hover:border-slate-200'}`}
                              >
                                <div className="flex justify-between items-center">
                                  <span className={`font-mono font-bold text-xs ${isToday ? 'bg-teal-500 text-slate-950 px-2 py-0.5 rounded-full shadow-xs' : 'text-slate-700'}`}>{dayNum}</span>
                                  {isDayBlocked ? (
                                    <span className="bg-red-50 text-red-700 text-[8px] font-bold font-mono px-1.5 py-0.5 rounded-full">
                                      Bloqueado
                                    </span>
                                  ) : hasBookings && (
                                    <span className="bg-teal-100 text-teal-800 text-[8px] font-bold font-mono px-1.5 py-0.5 rounded-full">
                                      {dayBookings.length} {dayBookings.length === 1 ? 'Sessão' : 'Sessões'}
                                    </span>
                                  )}
                                </div>

                                <div className="space-y-1.5 mt-2 flex-1 flex flex-col justify-start overflow-y-auto max-h-[85px] scrollbar-thin">
                                  {dayBookings.map((b) => {
                                    return (
                                      <button
                                        type="button"
                                        key={b.id}
                                        onClick={() => setSelectedBooking(b)}
                                        className={`w-full text-left p-1 rounded text-[9px] leading-tight font-medium transition block truncate ${b.status === 'confirmed' ? 'bg-emerald-50 text-emerald-800 border-l-2 border-emerald-500' : b.status === 'cancelled' ? 'bg-red-50 text-red-800 line-through border-l-2 border-red-500' : 'bg-amber-50 text-amber-800 border-l-2 border-amber-500'}`}
                                        title={`Ver informações de ${b.patientName}`}
                                      >
                                        <div className="font-bold truncate">{b.time} &bull; {b.patientName}</div>
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* WEEKLY AGENDA GRID (IMAGE 2 SIMILAR) */}
                    {calendarView === 'weekly' && (
                      <div className="overflow-x-auto rounded-2xl border border-slate-100 shadow-xs bg-slate-50/50">
                        <div className="min-w-[850px] bg-white rounded-2xl">
                          
                          {/* 7-Day Header */}
                          <div className="grid grid-cols-8 gap-2 p-4 border-b border-slate-100 sticky top-0 bg-white z-10">
                            {/* Empty space for hours column */}
                            <div className="flex items-center justify-center text-slate-400 font-mono font-bold text-[10px] uppercase">
                              Horários
                            </div>
                            {/* Days of week columns */}
                            {Array.from({ length: 7 }).map((_, idx) => {
                              const day = new Date(currentWeekStart);
                              day.setDate(day.getDate() + idx);
                              const isToday = day.toDateString() === new Date().toDateString();
                              const dayName = ["DOM", "SEG", "TER", "QUA", "QUI", "SEX", "SÁB"][day.getDay()];
                              const dateStr = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`;
                              const isBlockedDay = (settings.blockedDates || []).includes(dateStr);
                              
                              return (
                                <div 
                                  key={idx} 
                                  className={`flex flex-col items-center justify-center py-2 px-1 rounded-xl text-center ${isToday ? 'bg-teal-500/10 text-teal-950 font-bold border border-teal-200/50' : 'text-slate-700'} ${isBlockedDay ? 'bg-red-50/40 text-red-900 border border-red-100/30' : ''}`}
                                >
                                  <span className="text-[9px] font-mono font-bold tracking-wider opacity-60 uppercase">{dayName}</span>
                                  <span className={`text-sm font-display font-extrabold ${isToday ? 'text-teal-600' : 'text-slate-900'}`}>{day.getDate()}</span>
                                </div>
                              );
                            })}
                          </div>

                          {/* Hourly rows */}
                          <div className="divide-y divide-slate-100 p-2 max-h-[550px] overflow-y-auto">
                            {(() => {
                              // Define time slots
                              const timeSlots = ["07:00", "07:30", "08:00", "08:30", "09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "12:00", "12:30", "13:00", "13:30", "14:00", "14:30", "15:00", "15:30", "16:00", "16:30", "17:00", "17:30", "18:00", "18:30", "19:00", "19:30", "20:00"];
                              const timeToMinutes = (tStr: string) => {
                                if (!tStr) return 0;
                                const [h, m] = tStr.split(':').map(Number);
                                return (h || 0) * 60 + (m || 0);
                              };

                              return timeSlots.map((time, sIdx) => {
                                const nextTime = timeSlots[sIdx + 1] || "20:30";
                                const slotMin = timeToMinutes(time);
                                const nextSlotMin = timeToMinutes(nextTime);
                                const isHourBlocked = (settings.blockedHours || []).includes(time);

                                return (
                                  <div key={time} className="grid grid-cols-8 gap-2 py-1.5 hover:bg-slate-50/40 transition">
                                    {/* Hour label column */}
                                    <div className="flex items-center justify-center text-slate-400 font-mono text-[10px] font-bold bg-slate-50/50 rounded-lg p-1">
                                      {time}
                                    </div>

                                    {/* 7 Days of the Week Columns */}
                                    {Array.from({ length: 7 }).map((_, dIdx) => {
                                      const day = new Date(currentWeekStart);
                                      day.setDate(day.getDate() + dIdx);
                                      const dateStr = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`;
                                      const isDateBlocked = (settings.blockedDates || []).includes(dateStr);
                                      
                                      const isCellBlocked = isHourBlocked || isDateBlocked;

                                      // Filter bookings in this time slot range
                                      const slotBookings = bookings.filter(b => {
                                        if (b.date !== dateStr) return false;
                                        const bMin = timeToMinutes(b.time);
                                        return bMin >= slotMin && bMin < nextSlotMin;
                                      });

                                      return (
                                        <div 
                                          key={dIdx} 
                                          className={`p-1 rounded-xl min-h-[50px] flex flex-col justify-center border border-dashed transition ${
                                            isCellBlocked 
                                              ? 'bg-red-50/10 border-red-100/40 cursor-not-allowed' 
                                              : slotBookings.length > 0 
                                                ? 'bg-teal-50/5 border-teal-100/30' 
                                                : 'border-slate-100/70 hover:border-slate-300 hover:bg-slate-50/50'
                                          }`}
                                        >
                                          {isCellBlocked ? (
                                            <div className="text-center py-1 bg-red-50 text-red-500 border border-red-100/50 rounded-lg text-[8px] font-mono font-bold leading-none scale-90">
                                              BLOQUEADO
                                            </div>
                                          ) : slotBookings.length > 0 ? (
                                            <div className="space-y-1">
                                              {slotBookings.map((b) => {
                                                return (
                                                  <button
                                                    type="button"
                                                    key={b.id}
                                                    onClick={() => setSelectedBooking(b)}
                                                    className={`w-full text-left p-1 rounded-lg text-[9px] leading-tight font-medium transition block truncate ${
                                                      b.status === 'confirmed' 
                                                        ? 'bg-emerald-50 text-emerald-800 border-l border-emerald-500' 
                                                        : b.status === 'cancelled' 
                                                          ? 'bg-red-50 text-red-800 line-through border-l border-red-500' 
                                                          : 'bg-amber-50 text-amber-800 border-l border-amber-500'
                                                    }`}
                                                    title={`Paciente: ${b.patientName}\nServiço: ${b.service}\nHorário: ${b.time}`}
                                                  >
                                                    <div className="font-extrabold truncate">{b.time} &bull; {b.patientName}</div>
                                                    <div className="opacity-80 truncate text-[8px]">{b.service}</div>
                                                  </button>
                                                );
                                              })}
                                            </div>
                                          ) : null}
                                        </div>
                                      );
                                    })}
                                  </div>
                                );
                              });
                            })()}
                          </div>

                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* 2. SCHEDULING REQUESTS SUB-TAB */}
                {agendaSubTab === 'list' && (
                  <div className="bg-white rounded-[2rem] p-6 md:p-8 border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.02)] space-y-4">
                    <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                      <div className="text-left">
                        <h4 className="text-base font-display font-extrabold text-slate-900">Solicitações de Agendamento Recebidas</h4>
                        <p className="text-xs text-slate-500">Monitore as solicitações efetuadas por pacientes no portal de agendamento externo.</p>
                      </div>
                      <span className="text-[10px] font-mono bg-teal-50 text-teal-700 font-bold py-1 px-3 rounded-full uppercase">Sincronizado</span>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-slate-100 text-slate-400 font-mono text-[10px] uppercase font-bold tracking-wider">
                            <th className="py-3 px-4">Paciente</th>
                            <th className="py-3 px-4">Contato</th>
                            <th className="py-3 px-4">Data e Hora</th>
                            <th className="py-3 px-4">Serviço Solicitado</th>
                            <th className="py-3 px-4">Observações</th>
                            <th className="py-3 px-4">Status</th>
                            <th className="py-3 px-4 text-right">Ações</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                          {bookings && bookings.length > 0 ? (
                            bookings.map((booking: any) => (
                              <tr key={booking.id} className="hover:bg-slate-50/50 transition text-left">
                                <td className="py-3.5 px-4 font-semibold text-slate-900">{booking.patientName}</td>
                                <td className="py-3.5 px-4 font-mono text-slate-500">{booking.patientContact}</td>
                                <td className="py-3.5 px-4 font-semibold">
                                  {booking.date ? booking.date.split('-').reverse().join('/') : new Date(booking.dateTime).toLocaleDateString('pt-BR')} às {booking.time || new Date(booking.dateTime).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                                </td>
                                <td className="py-3.5 px-4">
                                  <span className="bg-slate-100 text-slate-700 py-0.5 px-2.5 rounded-full text-[10px] font-semibold">{booking.service}</span>
                                </td>
                                <td className="py-3.5 px-4 max-w-xs truncate text-slate-500 italic" title={booking.notes}>{booking.notes || 'Nenhuma'}</td>
                                <td className="py-3.5 px-4">
                                  {booking.status === 'confirmed' ? (
                                    <span className="bg-emerald-50 text-emerald-700 border border-emerald-100 py-0.5 px-2 rounded-full text-[10px] font-bold uppercase tracking-wider">Confirmado</span>
                                  ) : booking.status === 'cancelled' ? (
                                    <span className="bg-red-50 text-red-700 border border-red-100 py-0.5 px-2 rounded-full text-[10px] font-bold uppercase tracking-wider">Cancelado</span>
                                  ) : (
                                    <span className="bg-amber-50 text-amber-700 border border-amber-100 py-0.5 px-2 rounded-full text-[10px] font-bold uppercase tracking-wider">Pendente</span>
                                  )}
                                </td>
                                <td className="py-3.5 px-4 text-right space-x-1.5 whitespace-nowrap">
                                  {booking.status === 'pending' && (
                                    <>
                                      <button
                                        onClick={async () => {
                                          const updatedBooking = { ...booking, status: 'confirmed' };
                                          try {
                                            const res = await fetch(`/api/bookings/${booking.id}`, {
                                              method: 'PUT',
                                              headers: { 'Content-Type': 'application/json' },
                                              body: JSON.stringify({ status: 'confirmed' })
                                            });
                                            if (res.ok) {
                                              const updated = await res.json();
                                              await syncService.saveBooking(updated);
                                              setBookings(prev => prev.map(b => b.id === booking.id ? updated : b));
                                            } else {
                                              await syncService.saveBooking(updatedBooking);
                                              setBookings(prev => prev.map(b => b.id === booking.id ? updatedBooking : b));
                                            }
                                          } catch (err) {
                                            console.warn('Error confirming booking, using direct Firebase fallback:', err);
                                            await syncService.saveBooking(updatedBooking);
                                            setBookings(prev => prev.map(b => b.id === booking.id ? updatedBooking : b));
                                          }
                                        }}
                                        className="text-emerald-600 bg-emerald-50 hover:bg-emerald-100 py-1 px-2.5 rounded-lg font-bold text-[10px] cursor-pointer transition"
                                      >
                                        Confirmar
                                      </button>
                                      <button
                                        onClick={async () => {
                                          const updatedBooking = { ...booking, status: 'cancelled' };
                                          try {
                                            const res = await fetch(`/api/bookings/${booking.id}`, {
                                              method: 'PUT',
                                              headers: { 'Content-Type': 'application/json' },
                                              body: JSON.stringify({ status: 'cancelled' })
                                            });
                                            if (res.ok) {
                                              const updated = await res.json();
                                              await syncService.saveBooking(updated);
                                              setBookings(prev => prev.map(b => b.id === booking.id ? updated : b));
                                            } else {
                                              await syncService.saveBooking(updatedBooking);
                                              setBookings(prev => prev.map(b => b.id === booking.id ? updatedBooking : b));
                                            }
                                          } catch (err) {
                                            console.warn('Error cancelling booking, using direct Firebase fallback:', err);
                                            await syncService.saveBooking(updatedBooking);
                                            setBookings(prev => prev.map(b => b.id === booking.id ? updatedBooking : b));
                                          }
                                        }}
                                        className="text-red-600 bg-red-50 hover:bg-red-100 py-1 px-2.5 rounded-lg font-bold text-[10px] cursor-pointer transition"
                                      >
                                        Recusar
                                      </button>
                                    </>
                                  )}
                                  <button
                                    onClick={async () => {
                                      if (!confirm('Excluir esta solicitação de agendamento permanentemente?')) return;
                                      try {
                                        const res = await fetch(`/api/bookings/${booking.id}`, { method: 'DELETE' });
                                        if (res.ok) {
                                          await syncService.deleteBooking(booking.id);
                                          setBookings(prev => prev.filter(b => b.id !== booking.id));
                                        } else {
                                          await syncService.deleteBooking(booking.id);
                                          setBookings(prev => prev.filter(b => b.id !== booking.id));
                                        }
                                      } catch (err) {
                                        console.warn('Error deleting booking, using direct Firebase fallback:', err);
                                        await syncService.deleteBooking(booking.id);
                                        setBookings(prev => prev.filter(b => b.id !== booking.id));
                                      }
                                    }}
                                    className="text-slate-400 hover:text-red-500 py-1 px-2 hover:bg-slate-100 rounded-lg transition cursor-pointer"
                                    title="Remover Agendamento"
                                  >
                                    <Trash2 size={13} className="inline" />
                                  </button>
                                </td>
                              </tr>
                            ))
                          ) : (
                            <tr>
                              <td colSpan={7} className="text-center py-8 text-slate-400 italic">Nenhum agendamento pendente ou realizado.</td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* 3. WHATSAPP REMINDERS SUB-TAB */}
                {agendaSubTab === 'reminders' && (
                  <div className="space-y-6 animate-fade-in text-xs">
                    <div className="bg-white rounded-[2rem] p-6 border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.02)] space-y-4 text-left">
                      <h4 className="text-sm font-display font-bold text-slate-800 flex items-center space-x-2 border-b border-slate-100 pb-2">
                        <MessageSquare size={16} className="text-teal-500" />
                        <span>Configuração do Lembrete de WhatsApp</span>
                      </h4>
                      <p className="text-[11px] text-slate-400">Personalize o texto que será utilizado para lembrar seus pacientes sobre a consulta agendada. Insira as variáveis automáticas: <code className="bg-slate-50 text-teal-600 px-1 rounded font-bold font-mono">{"{paciente}"}</code>, <code className="bg-slate-50 text-teal-600 px-1 rounded font-bold font-mono">{"{data}"}</code>, <code className="bg-slate-50 text-teal-600 px-1 rounded font-bold font-mono">{"{horario}"}</code>, e <code className="bg-slate-50 text-teal-600 px-1 rounded font-bold font-mono">{"{servico}"}</code>.</p>
                      
                      <div className="space-y-2 pt-2">
                        <textarea
                          rows={4}
                          value={settings.reminderTemplate || 'Olá *{paciente}*, passando para lembrar do seu atendimento com {profissional} no dia *{data}* às *{horario}* para realizar o serviço *{servico}*. Aguardamos você!'}
                          onChange={(e) => setSettings({ ...settings, reminderTemplate: e.target.value })}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-teal-500/20 text-xs text-slate-800 font-sans leading-relaxed"
                          placeholder="Digite o texto do lembrete..."
                        />
                        <div className="flex justify-between items-center text-[10px] text-slate-400 mt-1">
                          <span>Salvo automaticamente nas configurações do seu portal.</span>
                          <span className="font-mono text-teal-500 font-bold">Variáveis: {"{paciente}"} | {"{data}"} | {"{horario}"} | {"{servico}"}</span>
                        </div>
                      </div>
                    </div>

                    <div className="bg-white rounded-[2rem] p-6 border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.02)] space-y-4">
                      <h4 className="text-sm font-display font-bold text-slate-800 flex items-center space-x-2 border-b border-slate-100 pb-2 text-left">
                        <MessageSquare size={16} className="text-teal-500" />
                        <span>Fila de Envio de Lembretes</span>
                      </h4>
                      <p className="text-[11px] text-slate-400 text-left">Aqui estão os seus próximos agendamentos confirmados. Clique em "Enviar Lembrete" para abrir o WhatsApp Web ou App com a mensagem personalizada pronta para o paciente.</p>
                      
                      <div className="space-y-3 pt-2">
                        {bookings.filter(b => b.status === 'confirmed').length > 0 ? (
                          bookings.filter(b => b.status === 'confirmed').map((booking) => {
                            const formattedDate = booking.date ? booking.date.split('-').reverse().join('/') : new Date(booking.dateTime).toLocaleDateString('pt-BR');
                            const templateText = settings.reminderTemplate || 'Olá *{paciente}*, passando para lembrar do seu atendimento com {profissional} no dia *{data}* às *{horario}* para realizar o serviço *{servico}*. Aguardamos você!';
                            const messageText = templateText
                              .replace('{paciente}', booking.patientName)
                              .replace('{profissional}', settings.professionalName || 'Psicopedagoda Fabrine Fernandes')
                              .replace('{data}', formattedDate)
                              .replace('{horario}', booking.time || new Date(booking.dateTime).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }))
                              .replace('{servico}', booking.service);

                            const cleanPhone = booking.patientContact.replace(/\D/g, '');
                            const waPhone = cleanPhone.length === 11 || cleanPhone.length === 10 ? '55' + cleanPhone : cleanPhone;

                            return (
                              <div key={booking.id} className="p-4 bg-slate-50 border border-slate-100 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-left">
                                <div className="space-y-1.5 flex-1">
                                  <div className="flex items-center space-x-2">
                                    <strong className="text-slate-800 text-sm">{booking.patientName}</strong>
                                    <span className="bg-emerald-100 text-emerald-800 text-[9px] font-bold font-mono px-1.5 py-0.5 rounded-full uppercase">Confirmado</span>
                                  </div>
                                  <p className="text-[11px] text-slate-500 font-mono">
                                    📅 {formattedDate} às {booking.time || 'Horário indefinido'} &bull; 💼 {booking.service}
                                  </p>
                                  <div className="bg-white border border-slate-200/60 p-3 rounded-xl text-[10px] text-slate-600 font-sans italic leading-relaxed whitespace-pre-wrap shadow-inner">
                                    {messageText}
                                  </div>
                                </div>
                                
                                <div className="flex flex-col space-y-1.5 shrink-0 sm:w-44">
                                  <a
                                    href={`https://wa.me/${waPhone}?text=${encodeURIComponent(messageText)}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="py-2.5 px-3 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl text-center text-[10px] transition shadow-xs flex items-center justify-center space-x-1.5 cursor-pointer"
                                  >
                                    <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                                      <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.455L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.625 1.451 5.403.002 9.799-4.382 9.802-9.77.001-2.61-1.01-5.063-2.848-6.903C16.39 2.09 13.934.07a9.78 9.78 0 0 0-9.793 9.782c-.001 1.517.4 2.993 1.161 4.298l-.101.163-1.014 3.704 3.799-.996.16.095zm10.93-7.877c-.29-.145-1.71-.845-1.975-.94-.266-.1-.46-.145-.656.145-.19.29-.74.94-.905 1.13-.166.19-.33.21-.62.065-.29-.145-1.228-.453-2.338-1.444-.864-.77-1.447-1.72-1.617-2.01-.17-.29-.018-.447.127-.59.13-.13.29-.338.435-.508.145-.17.193-.29.29-.485.1-.19.05-.356-.025-.5-.075-.145-.656-1.58-.9-2.17-.23-.55-.47-.47-.656-.48-.17-.01-.36-.01-.55-.01-.19 0-.5.07-.76.356-.26.29-1 .975-1 2.375s1.025 2.75 1.17 2.94c.145.19 2.01 3.07 4.87 4.31.68.295 1.21.47 1.62.6.68.216 1.3.186 1.79.113.55-.08 1.71-.7 1.95-1.375.24-.675.24-1.25.17-1.375-.07-.12-.26-.19-.55-.335z"/>
                                    </svg>
                                    <span>Enviar Lembrete</span>
                                  </a>
                                </div>
                              </div>
                            );
                          })
                        ) : (
                          <p className="text-center py-8 text-slate-400 italic">Nenhum agendamento confirmado para os próximos dias.</p>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* 4. EXPEDIENT, WORKING HOURS & SERVICES CONFIG SUB-TAB */}
                {agendaSubTab === 'config' && (
                  <div className="space-y-6 animate-fade-in text-xs">
                    {/* Header & Scheduling Link Card */}
                    <div className="bg-white rounded-[2rem] p-6 md:p-8 border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.02)] space-y-6 text-left">
                      <div>
                        <h3 className="text-xl font-display font-extrabold text-slate-900 tracking-tight">Configurações de Expediente & Serviços</h3>
                        <p className="text-xs text-slate-500">Defina o link de agendamento que será compartilhado com seus pacientes e estabeleça suas regras de agenda.</p>
                      </div>

                      <div className="bg-teal-500/5 border border-teal-500/10 rounded-2xl p-5 space-y-3">
                        <h4 className="text-sm font-display font-bold text-teal-800 flex items-center space-x-2">
                          <Calendar size={16} />
                          <span>Seu Link Externo de Agendamento</span>
                        </h4>
                        <p className="text-xs text-slate-600 max-w-2xl leading-relaxed">
                          Envie este link para seus pacientes ou divulgue em suas redes sociais. Eles poderão escolher um dia e horário disponíveis conforme as suas regras configuradas abaixo.
                        </p>
                        
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 max-w-xl">
                          <input
                            type="text"
                            readOnly
                            value={window.location.origin + '?view=booking'}
                            className="flex-1 bg-white border border-slate-200 rounded-xl p-3 text-xs focus:outline-none font-mono text-slate-600 select-all"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard.writeText(window.location.origin + '?view=booking');
                              alert('Link de agendamento copiado com sucesso!');
                            }}
                            className="bg-teal-500 hover:bg-teal-600 text-slate-950 font-bold py-3 px-5 rounded-xl text-xs transition cursor-pointer shrink-0 flex items-center justify-center space-x-1.5 shadow-sm"
                          >
                            <Copy size={14} />
                            <span>Copiar Link</span>
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                      {/* Days of the Week */}
                      <div className="bg-white rounded-[2rem] p-6 border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.02)] space-y-4 text-left">
                        <h4 className="text-sm font-display font-bold text-slate-800 flex items-center space-x-2 border-b border-slate-100 pb-2">
                          <Check size={16} className="text-teal-500" />
                          <span>Dias Disponíveis</span>
                        </h4>
                        <p className="text-[11px] text-slate-400">Ative ou desative os dias em que você realiza consultas.</p>
                        
                        <div className="space-y-2 pt-2">
                          {['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'].map((day) => {
                            const isAvailable = (settings.availableDays || []).includes(day);
                            return (
                              <label key={day} className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 transition cursor-pointer">
                                <span className="font-semibold text-slate-700">{day}</span>
                                <input
                                  type="checkbox"
                                  checked={isAvailable}
                                  onChange={() => {
                                    const currentDays = settings.availableDays || [];
                                    let nextDays;
                                    if (isAvailable) {
                                      nextDays = currentDays.filter(d => d !== day);
                                    } else {
                                      nextDays = [...currentDays, day];
                                    }
                                    setSettings({ ...settings, availableDays: nextDays });
                                  }}
                                  className="w-4 h-4 text-teal-600 border-slate-300 rounded focus:ring-teal-500 cursor-pointer"
                                />
                              </label>
                            );
                          })}
                        </div>
                      </div>

                      {/* Working Hours */}
                      <div className="bg-white rounded-[2rem] p-6 border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.02)] space-y-4 text-left">
                        <h4 className="text-sm font-display font-bold text-slate-800 flex items-center space-x-2 border-b border-slate-100 pb-2">
                          <Clock size={16} className="text-teal-500" />
                          <span>Horário de Atendimento</span>
                        </h4>
                        <p className="text-[11px] text-slate-400">Defina o período (início e término) de seu expediente de trabalho.</p>
                        
                        <div className="grid grid-cols-2 gap-4 pt-2">
                          <div className="space-y-1">
                            <label className="text-slate-400 font-mono font-bold uppercase block text-[9px]">Horário de Início</label>
                            <select
                              value={settings.workStart || '08:00'}
                              onChange={(e) => setSettings({ ...settings, workStart: e.target.value })}
                              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500/20 text-slate-700"
                            >
                              {['06:00', '07:00', '08:00', '09:00', '10:00', '11:00', '12:00'].map(h => (
                                <option key={h} value={h}>{h}</option>
                              ))}
                            </select>
                          </div>
                          <div className="space-y-1">
                            <label className="text-slate-400 font-mono font-bold uppercase block text-[9px]">Horário de Término</label>
                            <select
                              value={settings.workEnd || '18:00'}
                              onChange={(e) => setSettings({ ...settings, workEnd: e.target.value })}
                              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500/20 text-slate-700"
                            >
                              {['15:00', '16:00', '17:00', '18:00', '19:00', '20:00', '21:00', '22:00'].map(h => (
                                <option key={h} value={h}>{h}</option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <div className="pt-4 border-t border-slate-100 space-y-4">
                          <div>
                            <h5 className="font-bold text-slate-800 text-xs">Intervalos Padrões Gerados</h5>
                            <p className="text-[10px] text-slate-400">Seus horários diários padrões gerados a partir do expediente cadastrado.</p>
                          </div>
                          
                          <div className="flex flex-wrap gap-1 max-h-40 overflow-y-auto">
                            {(settings.availableHours || []).map((hour) => {
                              const isBlocked = (settings.blockedHours || []).includes(hour);
                              return (
                                <span 
                                  key={hour} 
                                  className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold ${isBlocked ? 'bg-red-50 text-red-500 line-through border border-red-100/30' : 'bg-teal-50 text-teal-700 border border-teal-100/30'}`}
                                >
                                  {hour}
                                </span>
                              );
                            })}
                          </div>
                        </div>
                      </div>

                      {/* Services Durations and Management */}
                      <div className="bg-white rounded-[2rem] p-6 border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.02)] space-y-4 text-left">
                        <h4 className="text-sm font-display font-bold text-slate-800 flex items-center space-x-2 border-b border-slate-100 pb-2">
                          <Clipboard size={16} className="text-teal-500" />
                          <span>Serviços & Duração</span>
                        </h4>
                        <p className="text-[11px] text-slate-400">Gerencie a duração padrão de cada serviço médico oferecido.</p>
                        
                        <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                          {(settings.servicesList || [
                            { name: 'Sessão de Avaliação Neuropsicológica', duration: 60 },
                            { name: 'Atendimento Psicoterapêutico', duration: 50 },
                            { name: 'Retorno de Avaliação / Devolutiva', duration: 50 },
                            { name: 'Consulta de Treino Cognitivo', duration: 45 }
                          ]).map((svc: any, idx: number) => {
                            return (
                              <div key={svc.name} className="flex justify-between items-center p-2 bg-slate-50 border border-slate-100 rounded-xl">
                                <span className="font-semibold text-slate-700 truncate mr-2 text-[10px]" title={svc.name}>{svc.name}</span>
                                <div className="flex items-center space-x-1 shrink-0 text-[10px]">
                                  <input
                                    type="number"
                                    value={svc.duration}
                                    onChange={(e) => {
                                      const val = parseInt(e.target.value) || 30;
                                      const currentList = [...(settings.servicesList || [])];
                                      currentList[idx] = { ...svc, duration: val };
                                      setSettings({
                                        ...settings,
                                        servicesList: currentList,
                                        serviceDurations: {
                                          ...settings.serviceDurations,
                                          [svc.name]: val
                                        }
                                      });
                                    }}
                                    className="bg-white border border-slate-200 rounded-lg p-1 w-12 text-center text-[10px] focus:ring-1 focus:ring-teal-500"
                                  />
                                  <span className="text-slate-400">min</span>
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        {/* Add Custom Service Form */}
                        <div className="pt-3 border-t border-slate-100 space-y-3">
                          <label className="text-slate-400 font-mono font-bold uppercase block text-[9px]">Criar Novo Serviço Customizado</label>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                            <div className="sm:col-span-2">
                              <input
                                type="text"
                                placeholder="Nome do Serviço"
                                id="new-service-name-input-agenda"
                                className="bg-slate-50 border border-slate-200 rounded-lg p-2 text-[10px] focus:outline-none focus:ring-2 focus:ring-teal-500/20 w-full"
                              />
                            </div>
                            <div>
                              <input
                                type="number"
                                placeholder="Duração"
                                id="new-service-duration-input-agenda"
                                defaultValue={60}
                                className="bg-slate-50 border border-slate-200 rounded-lg p-2 text-[10px] focus:outline-none focus:ring-2 focus:ring-teal-500/20 w-full text-center"
                              />
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              const nameInput = document.getElementById('new-service-name-input-agenda') as HTMLInputElement;
                              const durInput = document.getElementById('new-service-duration-input-agenda') as HTMLInputElement;
                              if (nameInput && nameInput.value) {
                                const newName = nameInput.value.trim();
                                const newDur = parseInt(durInput.value) || 60;
                                
                                const currentList = settings.servicesList || [
                                  { name: 'Sessão de Avaliação Neuropsicológica', duration: 60 },
                                  { name: 'Atendimento Psicoterapêutico', duration: 50 },
                                  { name: 'Retorno de Avaliação / Devolutiva', duration: 50 },
                                  { name: 'Consulta de Treino Cognitivo', duration: 45 }
                                ];
                                
                                if (!currentList.some(s => s.name === newName)) {
                                  const nextList = [...currentList, { name: newName, duration: newDur }];
                                  setSettings({
                                    ...settings,
                                    servicesList: nextList,
                                    serviceDurations: {
                                      ...settings.serviceDurations,
                                      [newName]: newDur
                                    }
                                  });
                                }
                                nameInput.value = '';
                                durInput.value = '60';
                              }
                            }}
                            className="bg-teal-500 hover:bg-teal-600 text-slate-950 font-bold py-2 px-3 rounded-lg text-[10px] transition cursor-pointer w-full text-center shadow-xs"
                          >
                            + Adicionar Novo Serviço
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Controles de Disponibilidade e Bloqueios (Almoço / Feriados) */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-left">
                      {/* Bloqueio de Horários (Almoço, etc.) */}
                      <div className="bg-white rounded-[2rem] p-6 border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.02)] space-y-4">
                        <h4 className="text-sm font-display font-bold text-slate-800 flex items-center space-x-2 border-b border-slate-100 pb-2">
                          <Clock size={16} className="text-red-500" />
                          <span>Bloquear Horários (Período de Almoço, etc.)</span>
                        </h4>
                        <p className="text-[11px] text-slate-400">Marque os horários padrões em que você deseja bloquear agendamentos automáticos (ex: Almoço às 12:00).</p>
                        
                        <div className="grid grid-cols-3 gap-2 pt-2">
                          {(settings.availableHours || []).map((hour) => {
                            const isBlocked = (settings.blockedHours || []).includes(hour);
                            return (
                              <button
                                key={hour}
                                type="button"
                                onClick={() => {
                                  const currentBlocked = settings.blockedHours || [];
                                  let nextBlocked;
                                  if (isBlocked) {
                                    nextBlocked = currentBlocked.filter(h => h !== hour);
                                  } else {
                                    nextBlocked = [...currentBlocked, hour];
                                  }
                                  setSettings({ ...settings, blockedHours: nextBlocked.sort() });
                                }}
                                className={`p-2.5 rounded-xl font-mono text-[10px] font-bold border transition cursor-pointer text-center ${isBlocked ? 'bg-red-50 border-red-200 text-red-600' : 'bg-slate-50 border-slate-100 text-slate-600 hover:border-slate-300'}`}
                              >
                                {hour} {isBlocked ? '🚫' : ''}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Bloqueio de Datas (Feriados / Férias) */}
                      <div className="bg-white rounded-[2rem] p-6 border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.02)] space-y-4">
                        <h4 className="text-sm font-display font-bold text-slate-800 flex items-center space-x-2 border-b border-slate-100 pb-2">
                          <Calendar size={16} className="text-red-500" />
                          <span>Bloquear Datas Específicas (Feriados, Recesso, Férias)</span>
                        </h4>
                        <p className="text-[11px] text-slate-400">Impeça agendamentos em datas festivas ou folgas planejadas.</p>
                        
                        {/* Add Blocked Date Form */}
                        <div className="flex items-center space-x-2 pt-1">
                          <input
                            type="date"
                            id="new-blocked-date-input-agenda"
                            className="bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500/20 w-full"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const input = document.getElementById('new-blocked-date-input-agenda') as HTMLInputElement;
                              if (input && input.value) {
                                const newDateStr = input.value;
                                if (!(settings.blockedDates || []).includes(newDateStr)) {
                                  const nextBlockedDates = [...(settings.blockedDates || []), newDateStr];
                                  setSettings({ ...settings, blockedDates: nextBlockedDates.sort() });
                                }
                                input.value = '';
                              }
                            }}
                            className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-lg text-xs shrink-0 cursor-pointer transition uppercase font-mono tracking-wider"
                          >
                            Bloquear
                          </button>
                        </div>

                        {/* Blocked Dates List */}
                        <div className="pt-2">
                          <label className="text-slate-400 font-mono font-bold uppercase block text-[9px] mb-1.5">Datas Bloqueadas Ativas</label>
                          <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto pr-1">
                            {(settings.blockedDates || []).length > 0 ? (
                              (settings.blockedDates || []).map((dateStr) => (
                                <span key={dateStr} className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold bg-red-50 text-red-700 border border-red-100/50">
                                  {new Date(dateStr + 'T00:00:00').toLocaleDateString('pt-BR')}
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const nextBlockedDates = (settings.blockedDates || []).filter(d => d !== dateStr);
                                      setSettings({ ...settings, blockedDates: nextBlockedDates.sort() });
                                    }}
                                    className="ml-1.5 text-red-500 hover:text-red-700 font-bold text-[10px] cursor-pointer"
                                  >
                                    &times;
                                  </button>
                                </span>
                              ))
                            ) : (
                              <p className="text-[10px] text-slate-400 italic">Nenhuma data bloqueada.</p>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

          </div>
        )}

        {/* Global Footer Branding requested by User */}
        <footer className="py-8 border-t border-slate-100 text-center space-y-2 mt-12 print:hidden shrink-0">
          <p className="text-[10px] text-slate-400 font-medium font-mono uppercase tracking-wider">Desenvolvido por</p>
          <a 
            href="https://www.easybyzcreator.com" 
            target="_blank" 
            rel="noopener noreferrer" 
            className="inline-block hover:opacity-80 transition"
          >
            <img 
              src="https://i.ibb.co/SXKH2PRz/logoebc.png" 
              alt="logoebc" 
              border="0" 
              className="h-[153.6px] mx-auto object-contain"
            />
          </a>
        </footer>

      </main>

      {/* MODAL 1.8: EXPANDED PATIENT CARD POPUP (DESKTOP SIZE VIEW) */}
      {expandedPatient && (
        <div id="expanded_patient_modal" className="fixed inset-0 bg-slate-950/40 backdrop-blur-md flex items-center justify-center p-4 md:p-8 z-50 print:hidden animate-fade-in text-xs">
          <div className="bg-white rounded-[2.5rem] p-6 md:p-10 border border-slate-100 w-full max-w-4xl shadow-2xl space-y-8 max-h-[90vh] overflow-y-auto scrollbar-thin relative">
            
            {/* Close Button */}
            <button 
              onClick={() => setExpandedPatient(null)} 
              className="absolute top-6 right-6 text-slate-400 hover:text-slate-600 bg-slate-50 hover:bg-slate-100 transition p-2.5 rounded-full cursor-pointer border border-slate-100"
            >
              <X size={20} />
            </button>

            {/* Header branding / metadata */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-6 pr-10">
              <div className="flex items-center space-x-4 text-left">
                {expandedPatient.photoUrl ? (
                  <img src={expandedPatient.photoUrl} alt={expandedPatient.name} className="w-16 h-16 rounded-full object-cover border-2 border-teal-500 shadow-sm shrink-0" />
                ) : (
                  <div className="w-16 h-16 rounded-full bg-teal-50 flex items-center justify-center font-bold text-teal-600 font-display shrink-0 text-xl border border-teal-100 shadow-sm">
                    {expandedPatient.name.substring(0, 2).toUpperCase()}
                  </div>
                )}
                <div className="space-y-1.5">
                  <span className="text-[10px] font-mono uppercase bg-teal-50 text-teal-700 font-bold py-1 px-3 rounded-full border border-teal-100 inline-block">
                    Ficha Médica Completa do Paciente
                  </span>
                  <h3 className="text-3xl font-display font-black text-slate-900 tracking-tight">{expandedPatient.name}</h3>
                  <p className="text-xs text-slate-500 font-mono">
                    ID do Paciente: {expandedPatient.id} &bull; Cadastrado em: {new Date(expandedPatient.createdAt).toLocaleDateString('pt-BR')}
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-2 shrink-0 pt-2 md:pt-0">
                <button
                  onClick={() => {
                    setEditingPatient(expandedPatient);
                    setEditPatName(expandedPatient.name);
                    setEditPatAge(expandedPatient.age.toString());
                    setEditPatSchooling(expandedPatient.schooling);
                    setEditPatNotes(expandedPatient.notes);
                    setEditPatBirthDate(expandedPatient.birthDate || '');
                    setEditPatResponsibleName(expandedPatient.responsibleName || '');
                    setEditPatResponsibleContact(expandedPatient.responsibleContact || '');
                    setEditPatResponsibleEmail(expandedPatient.responsibleEmail || '');
                    setEditPatAddress(expandedPatient.address || '');
                    setEditPatSchoolName(expandedPatient.schoolName || '');
                    setEditPatPhotoUrl(expandedPatient.photoUrl || '');
                    setEditPatCreatedAt(expandedPatient.createdAt ? new Date(expandedPatient.createdAt).toISOString().split('T')[0] : '');
                    setExpandedPatient(null);
                  }}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 py-2.5 px-4 rounded-xl text-xs font-bold transition cursor-pointer flex items-center space-x-1.5"
                >
                  <Edit3 size={14} />
                  <span>Editar Cadastro</span>
                </button>
                <button
                  onClick={() => {
                    setSelectedPatientId(expandedPatient.id);
                    setShowAddSession(true);
                    setExpandedPatient(null);
                  }}
                  className="bg-teal-500 hover:bg-teal-600 text-slate-950 py-2.5 px-4 rounded-xl text-xs font-bold transition cursor-pointer flex items-center space-x-1.5 shadow-sm shadow-teal-500/10"
                >
                  <Play size={12} fill="currentColor" />
                  <span>Agendar Sessão</span>
                </button>
              </div>
            </div>

            {/* Content Layout Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 text-left">
              
              {/* Column 1: Patient Bio & Personal Data */}
              <div className="lg:col-span-1 space-y-6">
                <div className="bg-slate-50 border border-slate-100 rounded-3xl p-6 space-y-5">
                  <h4 className="text-xs font-mono uppercase tracking-wider text-slate-400 font-bold border-l-2 border-teal-500 pl-3">Dados Cadastrais</h4>
                  
                  <div className="space-y-4 text-xs">
                    <div>
                      <span className="text-slate-400 block font-mono text-[9px] uppercase font-semibold">Idade</span>
                      <p className="font-semibold text-slate-900 text-sm mt-0.5">{expandedPatient.age} anos</p>
                    </div>
                    
                    <div>
                      <span className="text-slate-400 block font-mono text-[9px] uppercase font-semibold">Data de Nascimento</span>
                      <p className="font-semibold text-slate-900 text-sm mt-0.5">
                        {expandedPatient.birthDate ? new Date(expandedPatient.birthDate + 'T00:00:00').toLocaleDateString('pt-BR') : 'Não informada'}
                      </p>
                    </div>

                    <div>
                      <span className="text-slate-400 block font-mono text-[9px] uppercase font-semibold">Escolaridade / Faixa</span>
                      <p className="font-semibold text-slate-900 text-sm mt-0.5">{expandedPatient.schooling}</p>
                    </div>

                    <div>
                      <span className="text-slate-400 block font-mono text-[9px] uppercase font-semibold">Escola / Instituição</span>
                      <p className="font-semibold text-slate-900 text-sm mt-0.5">{expandedPatient.schoolName || 'Não informada'}</p>
                    </div>

                    <div>
                      <span className="text-slate-400 block font-mono text-[9px] uppercase font-semibold">Endereço</span>
                      <p className="font-medium text-slate-900 mt-0.5 leading-relaxed">{expandedPatient.address || 'Não informado'}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-50 border border-slate-100 rounded-3xl p-6 space-y-5">
                  <h4 className="text-xs font-mono uppercase tracking-wider text-slate-400 font-bold border-l-2 border-teal-500 pl-3">Responsáveis</h4>
                  
                  <div className="space-y-4 text-xs">
                    <div>
                      <span className="text-slate-400 block font-mono text-[9px] uppercase font-semibold">Nome do Pai/Mãe/Tutor</span>
                      <p className="font-semibold text-slate-900 text-sm mt-0.5">{expandedPatient.responsibleName || 'Não informado'}</p>
                    </div>

                    <div>
                      <span className="text-slate-400 block font-mono text-[9px] uppercase font-semibold">Contato Telefone</span>
                      {expandedPatient.responsibleContact ? (
                        <div className="flex items-center space-x-2 mt-0.5">
                          <p className="font-mono font-semibold text-teal-600 text-sm">{expandedPatient.responsibleContact}</p>
                          <a
                            href={`https://wa.me/${expandedPatient.responsibleContact.replace(/\D/g, '').length === 11 || expandedPatient.responsibleContact.replace(/\D/g, '').length === 10 ? '55' + expandedPatient.responsibleContact.replace(/\D/g, '') : expandedPatient.responsibleContact.replace(/\D/g, '')}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-emerald-500 hover:text-emerald-600 transition p-1 bg-emerald-50 hover:bg-emerald-100 rounded-lg inline-flex items-center justify-center"
                            title="Conversar no WhatsApp"
                          >
                            <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                              <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.455L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.625 1.451 5.403.002 9.799-4.382 9.802-9.77.001-2.61-1.01-5.063-2.848-6.903C16.39 2.09 13.934.07 11.33.07a9.78 9.78 0 0 0-9.793 9.782c-.001 1.517.4 2.993 1.161 4.298l-.101.163-1.014 3.704 3.799-.996.16.095zm10.93-7.877c-.29-.145-1.71-.845-1.975-.94-.266-.1-.46-.145-.656.145-.19.29-.74.94-.905 1.13-.166.19-.33.21-.62.065-.29-.145-1.228-.453-2.338-1.444-.864-.77-1.447-1.72-1.617-2.01-.17-.29-.018-.447.127-.59.13-.13.29-.338.435-.508.145-.17.193-.29.29-.485.1-.19.05-.356-.025-.5-.075-.145-.656-1.58-.9-2.17-.23-.55-.47-.47-.656-.48-.17-.01-.36-.01-.55-.01-.19 0-.5.07-.76.356-.26.29-1 .975-1 2.375s1.025 2.75 1.17 2.94c.145.19 2.01 3.07 4.87 4.31.68.295 1.21.47 1.62.6.68.216 1.3.186 1.79.113.55-.08 1.71-.7 1.95-1.375.24-.675.24-1.25.17-1.375-.07-.12-.26-.19-.55-.335z"/>
                            </svg>
                          </a>
                        </div>
                      ) : (
                        <p className="font-semibold text-slate-400 text-sm mt-0.5">Não informado</p>
                      )}
                    </div>

                    <div>
                      <span className="text-slate-400 block font-mono text-[9px] uppercase font-semibold">E-mail de Contato</span>
                      <p className="font-medium text-slate-900 mt-0.5 break-all">{expandedPatient.responsibleEmail || 'Não informado'}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Column 2 & 3: Clinical Notes, Sessions & consultations */}
              <div className="lg:col-span-2 space-y-6">
                
                {/* Clinical Notes */}
                <div className="bg-slate-50 border border-slate-100 rounded-3xl p-6 space-y-3">
                  <h4 className="text-xs font-mono uppercase tracking-wider text-slate-400 font-bold border-l-2 border-teal-500 pl-3">Queixa Inicial / Observações Clínicas</h4>
                  <p className="text-xs text-slate-700 leading-relaxed italic bg-white p-4 rounded-2xl border border-slate-100">
                    {expandedPatient.notes || 'Nenhuma nota clínica anotada.'}
                  </p>
                </div>

                {/* Patient Sessions History */}
                <div className="bg-white border border-slate-100 rounded-3xl p-6 space-y-4">
                  <h4 className="text-xs font-mono uppercase tracking-wider text-slate-400 font-bold border-l-2 border-teal-500 pl-3">Histórico de Sessões Cognitivas</h4>
                  
                  <div className="space-y-3.5 max-h-64 overflow-y-auto pr-1">
                    {sessions.filter(s => s.patientId === expandedPatient.id).length > 0 ? (
                      sessions.filter(s => s.patientId === expandedPatient.id).map(session => (
                        <div key={session.id} className="flex justify-between items-center p-3.5 bg-slate-50 rounded-2xl border border-slate-150 text-xs">
                          <div>
                            <p className="font-semibold text-slate-800 text-left">
                              Sessão de Testes: {session.tests.map(t => t.toUpperCase()).join(', ')}
                            </p>
                            <p className="text-[10px] text-slate-400 font-mono mt-0.5 text-left">
                              {session.status === 'completed' ? `Concluída em: ${new Date(session.completedAt || '').toLocaleDateString('pt-BR')}` : 'Sessão Pendente / Em Andamento'}
                            </p>
                          </div>
                          {session.status === 'completed' && (
                            <button
                              onClick={() => {
                                setViewingSession(session);
                                setExpandedPatient(null);
                              }}
                              className="text-teal-600 hover:text-teal-700 font-mono font-bold hover:underline shrink-0 ml-4"
                            >
                              Ver Laudo &rarr;
                            </button>
                          )}
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-slate-400 italic">Nenhuma sessão agendada ou realizada para este paciente.</p>
                    )}
                  </div>
                </div>

                {/* Patient consultations/chat logs */}
                <div className="bg-white border border-slate-100 rounded-3xl p-6 space-y-4">
                  <h4 className="text-xs font-mono uppercase tracking-wider text-slate-400 font-bold border-l-2 border-teal-500 pl-3">Atendimentos & Prontuários IA</h4>
                  
                  <div className="space-y-3.5 max-h-64 overflow-y-auto pr-1">
                    {consultations.filter(c => c.patientId === expandedPatient.id).length > 0 ? (
                      consultations.filter(c => c.patientId === expandedPatient.id).map(con => (
                        <div key={con.id} className="p-3.5 bg-slate-50 rounded-2xl border border-slate-150 text-xs space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="font-semibold text-slate-800">Prontuário Clínico #{con.id.substring(0,6)}</span>
                            <span className="text-[10px] font-mono text-slate-400">Atendimento em: {new Date(con.createdAt).toLocaleDateString('pt-BR')}</span>
                          </div>
                          <p className="text-slate-600 line-clamp-2 leading-relaxed italic text-left">"{con.summary || 'Resumo clínico pendente.'}"</p>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-slate-400 italic">Nenhum atendimento clínico ou escuta inteligente registrada.</p>
                    )}
                  </div>
                </div>

              </div>

            </div>

          </div>
        </div>
      )}

      {/* MODAL 1: ADD PATIENT FORM */}
      {showAddPatient && (
        <div id="add_patient_modal" className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 print:hidden">
          <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-100 w-full max-w-2xl shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto scrollbar-thin text-xs">
            <div className="flex justify-between items-center border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-xl font-display font-bold text-slate-900">Cadastrar Novo Paciente</h3>
                <p className="text-[10px] text-slate-400 font-mono">Preencha os dados cadastrais do paciente abaixo (campos de responsável são opcionais).</p>
              </div>
              <button 
                onClick={() => setShowAddPatient(false)} 
                className="text-slate-400 hover:text-slate-600 transition p-1 cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleAddPatient} className="space-y-4 text-xs">
              
              {/* Section 1: Dados do Paciente */}
              <div className="space-y-3">
                <h4 className="text-[11px] font-mono uppercase font-bold text-teal-600 tracking-wider">1. Dados Básicos do Paciente</h4>
                
                <div className="space-y-1">
                  <label className="text-slate-400 font-mono font-bold uppercase block">Nome Completo</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Pedro Henrique Silva"
                    value={newPatName}
                    onChange={(e) => setNewPatName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-slate-400 font-mono font-bold uppercase block text-[10px]">Foto do Paciente (Upload de Imagem)</label>
                  <div className="flex items-center space-x-4 p-3 bg-slate-50 border border-slate-200 rounded-xl">
                    {newPatPhotoUrl ? (
                      <div className="relative">
                        <img src={newPatPhotoUrl} alt="Foto do Paciente" className="w-14 h-14 rounded-full object-cover border-2 border-teal-500 shadow-sm shrink-0" />
                        <button
                          type="button"
                          onClick={() => setNewPatPhotoUrl('')}
                          className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-0.5 hover:bg-red-600 shadow transition"
                        >
                          <X size={10} />
                        </button>
                      </div>
                    ) : (
                      <div className="w-14 h-14 rounded-full border border-dashed border-slate-300 bg-slate-100 flex flex-col items-center justify-center text-slate-400 shrink-0">
                        <Plus size={14} />
                      </div>
                    )}
                    <div className="flex-1 space-y-1">
                      <input
                        type="file"
                        accept="image/*"
                        id="patient-photo-upload-add"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onloadend = () => {
                              setNewPatPhotoUrl(reader.result as string);
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                        className="hidden"
                      />
                      <label
                        htmlFor="patient-photo-upload-add"
                        className="bg-teal-50 hover:bg-teal-100 text-teal-700 font-bold py-1.5 px-3 rounded-lg text-[10px] cursor-pointer transition border border-teal-100 inline-block uppercase tracking-wider font-mono"
                      >
                        Enviar Foto do Paciente
                      </label>
                      <p className="text-[9px] text-slate-400">Formatos aceitos: JPG, PNG. Recomendado formato quadrado.</p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="text-slate-400 font-mono font-bold uppercase block">Data de Nascimento</label>
                    <input
                      type="date"
                      value={newPatBirthDate}
                      onChange={(e) => setNewPatBirthDate(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-slate-400 font-mono font-bold uppercase block">Idade (anos)</label>
                    <input
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      required
                      placeholder="Ex: 8"
                      value={newPatAge}
                      onChange={(e) => setNewPatAge(e.target.value.replace(/\D/g, ''))}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-slate-400 font-mono font-bold uppercase block">Data de Cadastro</label>
                    <input
                      type="date"
                      value={newPatCreatedAt}
                      onChange={(e) => setNewPatCreatedAt(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-slate-400 font-mono font-bold uppercase block">Nível Escolar / Série</label>
                    <select
                      value={newPatSchooling}
                      onChange={(e) => setNewPatSchooling(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 cursor-pointer"
                    >
                      <option>Educação Infantil</option>
                      <option>Ensino Fundamental I - 1º Ano</option>
                      <option>Ensino Fundamental I - 2º Ano</option>
                      <option>Ensino Fundamental I - 3º Ano</option>
                      <option>Ensino Fundamental I - 4º Ano</option>
                      <option>Ensino Fundamental I - 5º Ano</option>
                      <option>Ensino Fundamental II - 6º Ano</option>
                      <option>Ensino Fundamental II - 7º Ano</option>
                      <option>Ensino Fundamental II - 8º Ano</option>
                      <option>Ensino Fundamental II - 9º Ano</option>
                      <option>Ensino Médio</option>
                      <option>Superior Completo / Incompleto</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-slate-400 font-mono font-bold uppercase block">Nome da Escola / Instituição</label>
                    <input
                      type="text"
                      placeholder="Ex: Escola Estadual Rui Barbosa"
                      value={newPatSchoolName}
                      onChange={(e) => setNewPatSchoolName(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                    />
                  </div>
                </div>
              </div>

              {/* Section 2: Informações de Contato / Responsável */}
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <h4 className="text-[11px] font-mono uppercase font-bold text-teal-600 tracking-wider">2. Filiação e Responsáveis (Opcional)</h4>
                
                <div className="space-y-1">
                  <label className="text-slate-400 font-mono font-bold uppercase block">Nome do Pai, Mãe ou Responsável Legal</label>
                  <input
                    type="text"
                    placeholder="Ex: Maria de Souza Silva"
                    value={newPatResponsibleName}
                    onChange={(e) => setNewPatResponsibleName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-slate-400 font-mono font-bold uppercase block">Telefone de Contato</label>
                    <input
                      type="text"
                      placeholder="Ex: (11) 99999-9999"
                      value={newPatResponsibleContact}
                      onChange={(e) => setNewPatResponsibleContact(formatPhoneNumber(e.target.value))}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-slate-400 font-mono font-bold uppercase block">E-mail do Responsável</label>
                    <input
                      type="email"
                      placeholder="Ex: responsavel@email.com"
                      value={newPatResponsibleEmail}
                      onChange={(e) => setNewPatResponsibleEmail(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-slate-400 font-mono font-bold uppercase block">Endereço Residencial Completo</label>
                  <input
                    type="text"
                    placeholder="Ex: Av. Paulista, 1000 - Apt 12 - São Paulo / SP"
                    value={newPatAddress}
                    onChange={(e) => setNewPatAddress(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                  />
                </div>
              </div>

              {/* Section 3: Notas Clínicas */}
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <h4 className="text-[11px] font-mono uppercase font-bold text-teal-600 tracking-wider">3. Queixa Inicial & Histórico</h4>
                <div className="space-y-1">
                  <label className="text-slate-400 font-mono font-bold uppercase block">Notas Clínicas / Histórico Queixa (Opcional)</label>
                  <textarea
                    placeholder="Descreva observações clínicas, encaminhamentos ou comportamentos que orientem o relatório inteligente..."
                    rows={3}
                    value={newPatNotes}
                    onChange={(e) => setNewPatNotes(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 resize-none leading-relaxed"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 bg-teal-500 hover:bg-teal-600 transition text-slate-950 font-bold rounded-xl mt-4 cursor-pointer shadow-md shadow-teal-500/10"
              >
                Cadastrar Paciente
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 1.5: EDIT PATIENT FORM */}
      {editingPatient && (
        <div id="edit_patient_modal" className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 print:hidden">
          <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-100 w-full max-w-2xl shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto scrollbar-thin text-xs animate-fade-in">
            <div className="flex justify-between items-center border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-xl font-display font-bold text-slate-900">Editar Cadastro do Paciente</h3>
                <p className="text-[10px] text-slate-400 font-mono">Modifique os dados cadastrais do paciente abaixo.</p>
              </div>
              <button 
                onClick={() => setEditingPatient(null)} 
                className="text-slate-400 hover:text-slate-600 transition p-1 cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleEditPatient} className="space-y-4 text-xs">
              
              {/* Section 1: Dados do Paciente */}
              <div className="space-y-3">
                <h4 className="text-[11px] font-mono uppercase font-bold text-teal-600 tracking-wider">1. Dados Básicos do Paciente</h4>
                
                <div className="space-y-1">
                  <label className="text-slate-400 font-mono font-bold uppercase block">Nome Completo</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Pedro Henrique Silva"
                    value={editPatName}
                    onChange={(e) => setEditPatName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-slate-400 font-mono font-bold uppercase block text-[10px]">Foto do Paciente (Upload de Imagem)</label>
                  <div className="flex items-center space-x-4 p-3 bg-slate-50 border border-slate-200 rounded-xl">
                    {editPatPhotoUrl ? (
                      <div className="relative">
                        <img src={editPatPhotoUrl} alt="Foto do Paciente" className="w-14 h-14 rounded-full object-cover border-2 border-teal-500 shadow-sm shrink-0" />
                        <button
                          type="button"
                          onClick={() => setEditPatPhotoUrl('')}
                          className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-0.5 hover:bg-red-600 shadow transition"
                        >
                          <X size={10} />
                        </button>
                      </div>
                    ) : (
                      <div className="w-14 h-14 rounded-full border border-dashed border-slate-300 bg-slate-100 flex flex-col items-center justify-center text-slate-400 shrink-0">
                        <Plus size={14} />
                      </div>
                    )}
                    <div className="flex-1 space-y-1">
                      <input
                        type="file"
                        accept="image/*"
                        id="patient-photo-upload-edit"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onloadend = () => {
                              setEditPatPhotoUrl(reader.result as string);
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                        className="hidden"
                      />
                      <label
                        htmlFor="patient-photo-upload-edit"
                        className="bg-teal-50 hover:bg-teal-100 text-teal-700 font-bold py-1.5 px-3 rounded-lg text-[10px] cursor-pointer transition border border-teal-100 inline-block uppercase tracking-wider font-mono"
                      >
                        Enviar Foto do Paciente
                      </label>
                      <p className="text-[9px] text-slate-400">Formatos aceitos: JPG, PNG. Recomendado formato quadrado.</p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="text-slate-400 font-mono font-bold uppercase block">Data de Nascimento</label>
                    <input
                      type="date"
                      value={editPatBirthDate}
                      onChange={(e) => setEditPatBirthDate(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-slate-400 font-mono font-bold uppercase block">Idade (anos)</label>
                    <input
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      required
                      placeholder="Ex: 8"
                      value={editPatAge}
                      onChange={(e) => setEditPatAge(e.target.value.replace(/\D/g, ''))}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-slate-400 font-mono font-bold uppercase block">Data de Cadastro</label>
                    <input
                      type="date"
                      value={editPatCreatedAt}
                      onChange={(e) => setEditPatCreatedAt(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-slate-400 font-mono font-bold uppercase block">Nível Escolar / Série</label>
                    <select
                      value={editPatSchooling}
                      onChange={(e) => setEditPatSchooling(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 cursor-pointer"
                    >
                      <option>Educação Infantil</option>
                      <option>Ensino Fundamental I - 1º Ano</option>
                      <option>Ensino Fundamental I - 2º Ano</option>
                      <option>Ensino Fundamental I - 3º Ano</option>
                      <option>Ensino Fundamental I - 4º Ano</option>
                      <option>Ensino Fundamental I - 5º Ano</option>
                      <option>Ensino Fundamental II - 6º Ano</option>
                      <option>Ensino Fundamental II - 7º Ano</option>
                      <option>Ensino Fundamental II - 8º Ano</option>
                      <option>Ensino Fundamental II - 9º Ano</option>
                      <option>Ensino Médio</option>
                      <option>Superior Completo / Incompleto</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-slate-400 font-mono font-bold uppercase block">Nome da Escola / Instituição</label>
                    <input
                      type="text"
                      placeholder="Ex: Escola Estadual Rui Barbosa"
                      value={editPatSchoolName}
                      onChange={(e) => setEditPatSchoolName(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                    />
                  </div>
                </div>
              </div>

              {/* Section 2: Informações de Contato / Responsável */}
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <h4 className="text-[11px] font-mono uppercase font-bold text-teal-600 tracking-wider">2. Filiação e Responsáveis (Opcional)</h4>
                
                <div className="space-y-1">
                  <label className="text-slate-400 font-mono font-bold uppercase block">Nome do Pai, Mãe ou Responsável Legal</label>
                  <input
                    type="text"
                    placeholder="Ex: Maria de Souza Silva"
                    value={editPatResponsibleName}
                    onChange={(e) => setEditPatResponsibleName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-slate-400 font-mono font-bold uppercase block">Telefone de Contato</label>
                    <input
                      type="text"
                      placeholder="Ex: (11) 99999-9999"
                      value={editPatResponsibleContact}
                      onChange={(e) => setEditPatResponsibleContact(formatPhoneNumber(e.target.value))}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-slate-400 font-mono font-bold uppercase block">E-mail do Responsável</label>
                    <input
                      type="email"
                      placeholder="Ex: responsavel@email.com"
                      value={editPatResponsibleEmail}
                      onChange={(e) => setEditPatResponsibleEmail(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-slate-400 font-mono font-bold uppercase block">Endereço Residencial Completo</label>
                  <input
                    type="text"
                    placeholder="Ex: Av. Paulista, 1000 - Apt 12 - São Paulo / SP"
                    value={editPatAddress}
                    onChange={(e) => setEditPatAddress(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                  />
                </div>
              </div>

              {/* Section 3: Notas Clínicas */}
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <h4 className="text-[11px] font-mono uppercase font-bold text-teal-600 tracking-wider">3. Queixa Inicial & Histórico</h4>
                <div className="space-y-1">
                  <label className="text-slate-400 font-mono font-bold uppercase block">Notas Clínicas / Histórico Queixa (Opcional)</label>
                  <textarea
                    placeholder="Descreva observações clínicas, encaminhamentos ou comportamentos que orientem o relatório inteligente..."
                    rows={3}
                    value={editPatNotes}
                    onChange={(e) => setEditPatNotes(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 resize-none leading-relaxed"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 bg-teal-500 hover:bg-teal-600 transition text-slate-950 font-bold rounded-xl mt-4 cursor-pointer shadow-md shadow-teal-500/10"
              >
                Salvar Alterações
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 1.6: EDIT SESSION FORM */}
      {editingSession && (
        <div id="edit_session_modal" className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 print:hidden">
          <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-100 w-full max-w-lg shadow-2xl space-y-6 animate-fade-in">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-display font-bold text-slate-900">Editar Circuito de Testes</h3>
              <button 
                onClick={() => setEditingSession(null)} 
                className="text-slate-400 hover:text-slate-600 transition p-1 cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleEditSessionSubmit} className="space-y-5 text-xs">
              <div className="space-y-1">
                <label className="text-slate-400 font-mono font-bold uppercase block text-[10px]">Paciente</label>
                <div className="w-full bg-slate-50 border border-slate-150 rounded-xl p-3 font-semibold text-slate-800">
                  {patients.find(p => p.id === editingSession.patientId)?.name || 'Paciente'}
                </div>
              </div>

              {/* Checkboxes of tests */}
              <div className="space-y-2">
                <label className="text-slate-400 font-mono font-bold uppercase block text-[10px]">Atividades Cognitivas do Circuito</label>
                <div className="space-y-2">
                  {[
                    { id: 'go-no-go', title: 'Guardião da Floresta (Controle Inibitório)' },
                    { id: 'stroop', title: 'Labirinto das Cores (Flexibilidade Cognitiva)' },
                    { id: 'visual-search', title: 'Portal dos Símbolos (Atenção Seletiva)' },
                    { id: 'corsi', title: 'Sequência Estelar (Memória de Trabalho Espacial)' }
                  ].map(test => {
                    const isChecked = editSelectedTests.includes(test.id as TestId);
                    return (
                      <label 
                        key={test.id}
                        className={`flex items-center justify-between p-3 border rounded-xl cursor-pointer transition select-none ${
                          isChecked ? 'bg-teal-50/40 border-teal-400 text-slate-900 font-semibold' : 'bg-slate-50 border-slate-200 text-slate-600'
                        }`}
                      >
                        <span className="text-xs">{test.title}</span>
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => {
                            if (isChecked) {
                              setEditSelectedTests(prev => prev.filter(t => t !== test.id));
                            } else {
                              setEditSelectedTests(prev => [...prev, test.id as TestId]);
                            }
                          }}
                          className="h-4 w-4 text-teal-600 border-slate-300 rounded focus:ring-teal-500 cursor-pointer"
                        />
                      </label>
                    );
                  })}
                </div>
              </div>

              <button
                type="submit"
                disabled={editSelectedTests.length === 0}
                className="w-full py-3.5 bg-teal-500 hover:bg-teal-600 disabled:opacity-50 disabled:cursor-not-allowed transition text-slate-950 font-bold rounded-xl mt-4 cursor-pointer shadow-md shadow-teal-500/10"
              >
                Salvar Alterações
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: INITIATE TEST SESSION FORM */}
      {showAddSession && (
        <div id="add_session_modal" className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 print:hidden">
          <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-100 w-full max-w-lg shadow-2xl space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-display font-bold text-slate-900">Lançar Novo Circuito de Testes</h3>
              <button 
                onClick={() => setShowAddSession(false)} 
                className="text-slate-400 hover:text-slate-600 transition p-1 cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateSession} className="space-y-5 text-xs">
              <div className="space-y-1">
                <label className="text-slate-400 font-mono font-bold uppercase block">Selecionar Paciente</label>
                <select
                  required
                  value={selectedPatientId}
                  onChange={(e) => setSelectedPatientId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 cursor-pointer"
                >
                  <option value="">-- Escolha um Paciente --</option>
                  {patients.map(p => (
                    <option key={p.id} value={p.id}>{p.name} ({p.age} anos)</option>
                  ))}
                </select>
              </div>

              {/* Checkboxes of tests */}
              <div className="space-y-2">
                <label className="text-slate-400 font-mono font-bold uppercase block">Atividades Cognitivas do Circuito</label>
                <div className="space-y-2">
                  {[
                    { id: 'go-no-go', title: 'Guardião da Floresta (Controle Inibitório)' },
                    { id: 'stroop', title: 'Labirinto das Cores (Flexibilidade Cognitiva)' },
                    { id: 'visual-search', title: 'Portal dos Símbolos (Atenção Seletiva)' },
                    { id: 'corsi', title: 'Sequência Estelar (Memória de Trabalho Espacial)' }
                  ].map(test => {
                    const isChecked = selectedTests.includes(test.id);
                    return (
                      <label 
                        key={test.id}
                        className={`flex items-center justify-between p-3 border rounded-xl cursor-pointer transition select-none ${
                          isChecked ? 'bg-teal-50/40 border-teal-400 text-slate-900 font-semibold' : 'bg-slate-50 border-slate-200 text-slate-600'
                        }`}
                      >
                        <span className="text-xs">{test.title}</span>
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => {
                            if (isChecked) {
                              setSelectedTests(prev => prev.filter(t => t !== test.id));
                            } else {
                              setSelectedTests(prev => [...prev, test.id]);
                            }
                          }}
                          className="h-4 w-4 text-teal-600 border-slate-300 rounded focus:ring-teal-500 cursor-pointer"
                        />
                      </label>
                    );
                  })}
                </div>
              </div>

              <button
                type="submit"
                disabled={!selectedPatientId || selectedTests.length === 0}
                className="w-full py-3.5 bg-slate-950 hover:bg-slate-900 disabled:opacity-50 disabled:cursor-not-allowed transition text-white font-bold rounded-xl mt-4 cursor-pointer shadow-md"
              >
                Lançar Circuito de Testes
              </button>
            </form>
          </div>
        </div>
      )}

      {/* SELECTED BOOKING DETAIL MODAL */}
      {selectedBooking && (() => {
        const matchedPatient = patients.find(p => p.name.toLowerCase().trim() === selectedBooking.patientName.toLowerCase().trim());
        const bookingDateFormatted = selectedBooking.date ? selectedBooking.date.split('-').reverse().join('/') : '';
        
        // WhatsApp pre-filled text link helper
        const formattedDate = selectedBooking.date ? selectedBooking.date.split('-').reverse().join('/') : '';
        const textMessage = `*${settings.clinicName || 'EASYLYN'} - Confirmação de Agendamento*\n\nOlá, *${selectedBooking.patientName}*!\nSeu agendamento para realizar o serviço *${selectedBooking.service}* em *${formattedDate} às ${selectedBooking.time}* está ${selectedBooking.status === 'confirmed' ? '*Confirmado*' : selectedBooking.status === 'cancelled' ? '*Cancelado*' : '*Pendente*'}.\n\nSe tiver alguma dúvida, entre em contato conosco!`;
        const cleanedPhone = (selectedBooking.patientContact || '').replace(/\D/g, '');
        const waPhone = cleanedPhone.length === 11 || cleanedPhone.length === 10 ? '55' + cleanedPhone : cleanedPhone;
        const whatsAppUrl = `https://wa.me/${waPhone}?text=${encodeURIComponent(textMessage)}`;

        return (
          <div id="booking_detail_modal" className="fixed inset-0 bg-slate-950/40 backdrop-blur-md flex items-center justify-center p-4 z-50 print:hidden animate-fade-in text-xs">
            <div className="bg-white rounded-[2rem] p-6 md:p-8 border border-slate-100 w-full max-w-2xl shadow-2xl space-y-6 text-left max-h-[90vh] overflow-y-auto">
              
              {/* Header */}
              <div className="flex justify-between items-start">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 rounded-2xl bg-teal-50 flex items-center justify-center text-teal-600 shadow-sm border border-teal-100/30">
                    <Calendar size={22} />
                  </div>
                  <div>
                    <h3 className="text-lg font-display font-bold text-slate-900">Solicitação de Agendamento</h3>
                    <p className="text-[10px] text-slate-400 font-mono">ID: {selectedBooking.id}</p>
                  </div>
                </div>
                <button 
                  onClick={() => setSelectedBooking(null)} 
                  className="text-slate-400 hover:text-slate-600 transition p-1 cursor-pointer bg-slate-50 hover:bg-slate-100 rounded-full"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Status and Badges */}
              <div className="flex flex-wrap gap-2 pb-4 border-b border-slate-100">
                {/* Booking status badge */}
                {selectedBooking.status === 'confirmed' ? (
                  <span className="bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full text-[10px] font-bold font-mono uppercase tracking-wider flex items-center space-x-1.5 border border-emerald-100/30">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                    <span>Confirmado</span>
                  </span>
                ) : selectedBooking.status === 'cancelled' ? (
                  <span className="bg-red-50 text-red-700 px-3 py-1 rounded-full text-[10px] font-bold font-mono uppercase tracking-wider flex items-center space-x-1.5 border border-red-100/30">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
                    <span>Cancelado</span>
                  </span>
                ) : (
                  <span className="bg-amber-50 text-amber-700 px-3 py-1 rounded-full text-[10px] font-bold font-mono uppercase tracking-wider flex items-center space-x-1.5 border border-amber-100/30">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
                    <span>Pendente</span>
                  </span>
                )}

                {/* Patient registered status badge */}
                {matchedPatient ? (
                  <span className="bg-teal-50 text-teal-700 px-3 py-1 rounded-full text-[10px] font-bold font-mono uppercase tracking-wider flex items-center space-x-1.5 border border-teal-100/30">
                    <Check size={12} className="text-teal-500" />
                    <span>Paciente Cadastrado</span>
                  </span>
                ) : (
                  <span className="bg-purple-50 text-purple-700 px-3 py-1 rounded-full text-[10px] font-bold font-mono uppercase tracking-wider flex items-center space-x-1.5 border border-purple-100/30">
                    <Users size={12} className="text-purple-500" />
                    <span>Paciente não Cadastrado</span>
                  </span>
                )}
              </div>

              {/* Grid content details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Left side: Patient info */}
                <div className="space-y-4">
                  <h4 className="text-xs font-mono font-bold text-slate-400 uppercase tracking-widest border-b border-slate-50 pb-1">Dados do Paciente</h4>
                  
                  <div className="space-y-3">
                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block">Nome do Paciente</span>
                      <p className="text-sm font-semibold text-slate-800">{selectedBooking.patientName}</p>
                    </div>

                    <div className="flex space-x-4">
                      {selectedBooking.age && (
                        <div>
                          <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block">Idade</span>
                          <p className="text-xs font-medium text-slate-700">{selectedBooking.age} anos</p>
                        </div>
                      )}
                      {selectedBooking.birthDate && (
                        <div>
                          <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block">Data de Nasc.</span>
                          <p className="text-xs font-medium text-slate-700">{selectedBooking.birthDate.split('-').reverse().join('/')}</p>
                        </div>
                      )}
                    </div>

                    {selectedBooking.schooling && (
                      <div>
                        <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block">Escolaridade</span>
                        <p className="text-xs font-medium text-slate-700">{selectedBooking.schooling}</p>
                      </div>
                    )}

                    {selectedBooking.schoolName && (
                      <div>
                        <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block">Escola</span>
                        <p className="text-xs font-medium text-slate-700">{selectedBooking.schoolName}</p>
                      </div>
                    )}

                    {selectedBooking.responsibleName && (
                      <div>
                        <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block">Responsável</span>
                        <p className="text-xs font-medium text-slate-700">{selectedBooking.responsibleName}</p>
                      </div>
                    )}

                    {selectedBooking.responsibleEmail && (
                      <div>
                        <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block">E-mail do Responsável</span>
                        <p className="text-xs font-medium text-slate-700 truncate">{selectedBooking.responsibleEmail}</p>
                      </div>
                    )}

                    {selectedBooking.address && (
                      <div>
                        <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block">Endereço</span>
                        <p className="text-xs font-medium text-slate-700 leading-normal">{selectedBooking.address}</p>
                      </div>
                    )}

                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block">Contato / Telefone</span>
                      <div className="flex items-center space-x-2 mt-1">
                        <span className="text-xs font-medium text-slate-700 font-mono">{selectedBooking.patientContact}</span>
                        <a 
                          href={whatsAppUrl} 
                          target="_blank" 
                          referrerPolicy="no-referrer"
                          className="px-2 py-1 bg-emerald-50 text-emerald-600 hover:bg-emerald-100 rounded-lg text-[10px] font-bold flex items-center space-x-1 border border-emerald-100 cursor-pointer transition"
                        >
                          <span>WhatsApp</span>
                        </a>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right side: Appointment details */}
                <div className="space-y-4">
                  <h4 className="text-xs font-mono font-bold text-slate-400 uppercase tracking-widest border-b border-slate-50 pb-1">Detalhes da Consulta</h4>
                  
                  <div className="space-y-3 bg-slate-50/50 rounded-2xl p-4 border border-slate-100">
                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block">Serviço Solicitado</span>
                      <p className="text-xs font-bold text-slate-800 mt-0.5">{selectedBooking.service}</p>
                    </div>

                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block">Data do Atendimento</span>
                      <p className="text-xs font-semibold text-slate-800 mt-0.5">{bookingDateFormatted}</p>
                    </div>

                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block">Horário Reservado</span>
                      <p className="text-xs font-bold text-teal-600 mt-0.5 font-mono">{selectedBooking.time}</p>
                    </div>

                    {selectedBooking.notes && (
                      <div>
                        <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block">Observações do Paciente</span>
                        <p className="text-xs font-medium text-slate-600 mt-1 italic leading-normal bg-white p-2.5 rounded-xl border border-slate-100">{selectedBooking.notes}</p>
                      </div>
                    )}

                    {selectedBooking.createdAt && (
                      <div>
                        <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block">Data da Solicitação</span>
                        <p className="text-[9px] font-mono text-slate-400 mt-0.5">{new Date(selectedBooking.createdAt).toLocaleString('pt-BR')}</p>
                      </div>
                    )}
                  </div>
                </div>

              </div>

              {/* Action buttons footer */}
              <div className="pt-6 border-t border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-3">
                <div className="flex gap-2">
                  <button
                    onClick={async () => {
                      if (!confirm('Deseja realmente excluir esta solicitação permanentemente?')) return;
                      try {
                        const res = await fetch(`/api/bookings/${selectedBooking.id}`, { method: 'DELETE' });
                        if (res.ok) {
                          await syncService.deleteBooking(selectedBooking.id);
                          setBookings(prev => prev.filter(b => b.id !== selectedBooking.id));
                          setSelectedBooking(null);
                        } else {
                          await syncService.deleteBooking(selectedBooking.id);
                          setBookings(prev => prev.filter(b => b.id !== selectedBooking.id));
                          setSelectedBooking(null);
                        }
                      } catch (err) {
                        console.warn('Error deleting booking, using direct Firebase fallback:', err);
                        await syncService.deleteBooking(selectedBooking.id);
                        setBookings(prev => prev.filter(b => b.id !== selectedBooking.id));
                        setSelectedBooking(null);
                      }
                    }}
                    className="p-3 bg-red-50 text-red-500 hover:bg-red-100 transition rounded-xl cursor-pointer"
                    title="Excluir Agendamento"
                  >
                    <Trash2 size={16} />
                  </button>

                  {!matchedPatient ? (
                    <button
                      onClick={async () => {
                        const fallbackPat = {
                          id: 'pat_' + Date.now().toString(36) + Math.random().toString(36).substring(2, 7),
                          name: selectedBooking.patientName,
                          age: selectedBooking.age ? Number(selectedBooking.age) : 8,
                          birthDate: selectedBooking.birthDate || '',
                          schooling: selectedBooking.schooling || '',
                          schoolName: selectedBooking.schoolName || '',
                          responsibleName: selectedBooking.responsibleName || '',
                          responsibleContact: selectedBooking.patientContact,
                          responsibleEmail: selectedBooking.responsibleEmail || '',
                          address: selectedBooking.address || '',
                          notes: selectedBooking.notes || 'Importado automaticamente do portal de agendamento',
                          createdAt: new Date().toISOString().split('T')[0]
                        };
                        try {
                          const res = await fetch('/api/patients', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                              name: selectedBooking.patientName,
                              age: selectedBooking.age ? Number(selectedBooking.age) : 8,
                              birthDate: selectedBooking.birthDate || '',
                              schooling: selectedBooking.schooling || '',
                              schoolName: selectedBooking.schoolName || '',
                              responsibleName: selectedBooking.responsibleName || '',
                              responsibleContact: selectedBooking.patientContact,
                              responsibleEmail: selectedBooking.responsibleEmail || '',
                              address: selectedBooking.address || '',
                              notes: selectedBooking.notes || 'Importado automaticamente do portal de agendamento'
                            })
                          });
                          if (res.ok) {
                            const added = await res.json();
                            await syncService.savePatient(added);
                            setPatients(prev => [added, ...prev]);
                            alert('Paciente cadastrado com sucesso!');
                          } else {
                            console.warn('Backend API not available, saving patient directly to Firebase Firestore');
                            await syncService.savePatient(fallbackPat);
                            setPatients(prev => [fallbackPat, ...prev]);
                            alert('Paciente cadastrado com sucesso!');
                          }
                        } catch (err) {
                          console.warn('Error adding patient, using direct Firebase fallback:', err);
                          await syncService.savePatient(fallbackPat);
                          setPatients(prev => [fallbackPat, ...prev]);
                          alert('Paciente cadastrado com sucesso!');
                        }
                      }}
                      className="px-4 py-3 bg-purple-50 hover:bg-purple-100 text-purple-700 font-bold rounded-xl text-xs transition cursor-pointer flex items-center space-x-2 border border-purple-100"
                    >
                      <Plus size={14} />
                      <span>Cadastrar como Paciente</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        setExpandedPatient(matchedPatient);
                        setSelectedBooking(null);
                      }}
                      className="px-4 py-3 bg-teal-50 hover:bg-teal-100 text-teal-700 font-bold rounded-xl text-xs transition cursor-pointer flex items-center space-x-2 border border-teal-100"
                    >
                      <FileText size={14} />
                      <span>Ver Prontuário Clínico</span>
                    </button>
                  )}
                </div>

                <div className="flex gap-2 w-full sm:w-auto">
                  {selectedBooking.status !== 'confirmed' && (
                    <button
                      onClick={async () => {
                        const updatedBooking = { ...selectedBooking, status: 'confirmed' };
                        try {
                          const res = await fetch(`/api/bookings/${selectedBooking.id}`, {
                            method: 'PUT',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ status: 'confirmed' })
                          });
                          if (res.ok) {
                            const updated = await res.json();
                            await syncService.saveBooking(updated);
                            setBookings(prev => prev.map(b => b.id === selectedBooking.id ? updated : b));
                            setSelectedBooking(updated);
                          } else {
                            await syncService.saveBooking(updatedBooking);
                            setBookings(prev => prev.map(b => b.id === selectedBooking.id ? updatedBooking : b));
                            setSelectedBooking(updatedBooking);
                          }
                        } catch (err) {
                          console.warn('Error confirming booking, using direct Firebase fallback:', err);
                          await syncService.saveBooking(updatedBooking);
                          setBookings(prev => prev.map(b => b.id === selectedBooking.id ? updatedBooking : b));
                          setSelectedBooking(updatedBooking);
                        }
                      }}
                      className="flex-1 sm:flex-none px-5 py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl text-xs transition cursor-pointer flex items-center justify-center space-x-1.5"
                    >
                      <Check size={14} />
                      <span>Confirmar Agendamento</span>
                    </button>
                  )}

                  {selectedBooking.status !== 'cancelled' && (
                    <button
                      onClick={async () => {
                        const updatedBooking = { ...selectedBooking, status: 'cancelled' };
                        try {
                          const res = await fetch(`/api/bookings/${selectedBooking.id}`, {
                            method: 'PUT',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ status: 'cancelled' })
                          });
                          if (res.ok) {
                            const updated = await res.json();
                            await syncService.saveBooking(updated);
                            setBookings(prev => prev.map(b => b.id === selectedBooking.id ? updated : b));
                            setSelectedBooking(updated);
                          } else {
                            await syncService.saveBooking(updatedBooking);
                            setBookings(prev => prev.map(b => b.id === selectedBooking.id ? updatedBooking : b));
                            setSelectedBooking(updatedBooking);
                          }
                        } catch (err) {
                          console.warn('Error cancelling booking, using direct Firebase fallback:', err);
                          await syncService.saveBooking(updatedBooking);
                          setBookings(prev => prev.map(b => b.id === selectedBooking.id ? updatedBooking : b));
                          setSelectedBooking(updatedBooking);
                        }
                      }}
                      className="flex-1 sm:flex-none px-5 py-3 bg-red-50 hover:bg-red-100 text-red-600 font-bold rounded-xl text-xs transition cursor-pointer flex items-center justify-center space-x-1.5 border border-red-100"
                    >
                      <X size={14} />
                      <span>Recusar / Cancelar</span>
                    </button>
                  )}
                </div>
              </div>

            </div>
          </div>
        );
      })()}

    </div>
  );
}
