import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Award, Brain, ArrowLeft, ChevronRight, CheckCircle2, ShieldAlert } from 'lucide-react';
import { Session, Patient, TestResult, TestId } from '../types.js';
import GoNoGoGame from './GoNoGoGame.tsx';
import StroopGame from './StroopGame.tsx';
import VisualSearchGame from './VisualSearchGame.tsx';
import CorsiGame from './CorsiGame.tsx';

interface PatientPortalProps {
  sessionId: string;
  onExit: () => void;
}

export default function PatientPortal({ sessionId, onExit }: PatientPortalProps) {
  const [session, setSession] = useState<Session | null>(null);
  const [patient, setPatient] = useState<Patient | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Running state
  const [currentTestIndex, setCurrentTestIndex] = useState(-1); // -1 is lobby, >= 0 is active test index, -2 is completion screen
  const [localResults, setLocalResults] = useState<Record<string, TestResult>>({});

  // Fetch session and patient details on load
  useEffect(() => {
    async function fetchSessionData() {
      try {
        setLoading(true);
        const sesRes = await fetch(`/api/sessions/${sessionId}`);
        if (!sesRes.ok) throw new Error('Falha ao recuperar sessão.');
        const sesData: Session = await sesRes.ok ? await sesRes.json() : null;
        if (!sesData) throw new Error('Sessão inválida.');

        setSession(sesData);
        setLocalResults(sesData.results || {});

        const patRes = await fetch('/api/patients');
        if (patRes.ok) {
          const patients: Patient[] = await patRes.json();
          const match = patients.find(p => p.id === sesData.patientId);
          if (match) setPatient(match);
        }
        setError(null);
      } catch (err: any) {
        setError(err.message || 'Erro ao carregar sessão.');
      } finally {
        setLoading(false);
      }
    }
    fetchSessionData();
  }, [sessionId]);

  const startNextTest = () => {
    if (!session) return;
    
    // Find first uncompleted test index
    const uncompletedIdx = session.tests.findIndex(testId => !localResults[testId]);
    if (uncompletedIdx !== -1) {
      setCurrentTestIndex(uncompletedIdx);
    } else {
      // All tests completed! Show submission
      setCurrentTestIndex(-2);
    }
  };

  const handleTestComplete = (result: TestResult) => {
    if (!session) return;
    
    const updatedResults = {
      ...localResults,
      [result.testId]: result
    };
    setLocalResults(updatedResults);
    
    // Return to lobby to let child catch a breath or start next test automatically
    setCurrentTestIndex(-1);
  };

  const submitSessionResults = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/sessions/${sessionId}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ results: localResults })
      });
      if (!res.ok) throw new Error('Falha ao enviar resultados.');
      
      onExit();
    } catch (err: any) {
      alert('Erro ao enviar resultados da sessão: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading && currentTestIndex === -1) {
    return (
      <div id="patient_portal_loading" className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-white">
        <div className="w-12 h-12 border-4 border-emerald-400 border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-slate-400 font-mono text-sm">Carregando portal do paciente...</p>
      </div>
    );
  }

  if (error || !session || !patient) {
    return (
      <div id="patient_portal_error" className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-white p-4">
        <div className="text-red-400 mb-4 bg-red-400/10 p-4 rounded-full border border-red-500/20">
          <ShieldAlert size={48} />
        </div>
        <h3 className="text-xl font-display font-bold text-red-400 mb-2">Erro de Sessão</h3>
        <p className="text-slate-400 text-sm max-w-md text-center mb-6">
          {error || 'Não foi possível encontrar as informações da sessão ou do paciente.'}
        </p>
        <button
          onClick={onExit}
          className="bg-slate-800 hover:bg-slate-700 text-white font-bold py-3 px-6 rounded-2xl transition cursor-pointer"
        >
          Voltar para o Painel Clinico
        </button>
      </div>
    );
  }

  const activeTestId: TestId | undefined = session.tests[currentTestIndex];

  return (
    <div className="min-h-screen bg-slate-950 text-white font-sans flex flex-col">
      {/* Immersive Client-only header for child safety */}
      {currentTestIndex === -1 && (
        <header className="py-4 px-6 bg-slate-900/40 border-b border-slate-900 flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center font-display font-bold text-slate-950">N</div>
            <span className="font-display font-semibold text-sm tracking-wide text-slate-200">Portal do Paciente</span>
          </div>
          <button
            onClick={onExit}
            className="flex items-center space-x-1 text-xs text-slate-400 hover:text-white transition cursor-pointer"
          >
            <ArrowLeft size={14} />
            <span>Voltar ao Painel</span>
          </button>
        </header>
      )}

      <main className="flex-1 flex flex-col items-center justify-center p-4 md:p-8">
        
        {/* Lobby State */}
        {currentTestIndex === -1 && (
          <div className="w-full max-w-2xl bg-slate-900 rounded-3xl p-6 md:p-10 border border-slate-800 text-center space-y-8 shadow-2xl">
            <div className="space-y-3">
              <span className="text-5xl">👋🎮</span>
              <h1 className="text-3xl font-display font-bold text-emerald-400">Olá, {patient.name}!</h1>
              <p className="text-slate-400 text-sm max-w-md mx-auto">
                Prepare-se para jogar! O seu profissional de saúde preparou um circuito de atividades cognitivas lúdicas para você.
              </p>
            </div>

            {/* Test Circuit Progress list */}
            <div className="bg-slate-950/50 rounded-2xl border border-slate-800 p-5 text-left space-y-4">
              <h3 className="text-xs font-mono uppercase tracking-wider text-slate-400 font-bold">Seu Circuito de Atividades:</h3>
              <div className="space-y-3">
                {session.tests.map((testId, index) => {
                  const isCompleted = !!localResults[testId];
                  const testTitle = 
                    testId === 'go-no-go' ? 'Guardião da Floresta (Controle Inibitório)' :
                    testId === 'stroop' ? 'Labirinto das Cores (Flexibilidade Cognitiva)' :
                    testId === 'visual-search' ? 'Portal dos Símbolos (Atenção Seletiva)' :
                    'Sequência Estelar (Memória de Trabalho)';
                  
                  return (
                    <div 
                      key={testId} 
                      className={`flex justify-between items-center p-4 rounded-xl border ${
                        isCompleted 
                          ? 'bg-emerald-500/5 border-emerald-500/20 text-emerald-400' 
                          : 'bg-slate-800/40 border-slate-700/50 text-slate-300'
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <span className="text-lg font-bold text-slate-500">{index + 1}</span>
                        <p className="text-sm font-semibold">{testTitle}</p>
                      </div>
                      {isCompleted ? (
                        <span className="text-xs bg-emerald-500/20 text-emerald-300 py-1 px-3 rounded-full font-bold uppercase font-mono tracking-wide">Concluído</span>
                      ) : (
                        <span className="text-xs bg-slate-800 text-slate-400 py-1 px-3 rounded-full font-bold uppercase font-mono tracking-wide">Pendente</span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Start Button */}
            <button
              id="start-circuit-btn"
              onClick={startNextTest}
              className="w-full py-4 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold font-display rounded-2xl transition shadow-[0_4px_20px_rgba(16,185,129,0.3)] active:scale-[0.98] cursor-pointer"
            >
              {Object.keys(localResults).length > 0 ? 'Continuar Circuito' : 'Iniciar Circuito'}
            </button>
          </div>
        )}

        {/* Game Execution Viewports */}
        {currentTestIndex >= 0 && activeTestId && (
          <div className="w-full flex flex-col items-center">
            {activeTestId === 'go-no-go' && (
              <GoNoGoGame patientAge={patient.age} onComplete={handleTestComplete} />
            )}
            {activeTestId === 'stroop' && (
              <StroopGame patientAge={patient.age} onComplete={handleTestComplete} />
            )}
            {activeTestId === 'visual-search' && (
              <VisualSearchGame patientAge={patient.age} onComplete={handleTestComplete} />
            )}
            {activeTestId === 'corsi' && (
              <CorsiGame patientAge={patient.age} onComplete={handleTestComplete} />
            )}
          </div>
        )}

        {/* Complete Circuit Screen */}
        {currentTestIndex === -2 && (
          <div className="w-full max-w-xl bg-slate-900 rounded-3xl p-6 md:p-10 border border-slate-800 text-center space-y-8 shadow-2xl">
            <div className="space-y-3 flex flex-col items-center">
              <div className="w-20 h-20 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-5xl pulse-target">
                🏆
              </div>
              <h2 className="text-3xl font-display font-bold text-emerald-400 mt-4">Circuito Concluído!</h2>
              <p className="text-slate-400 text-sm max-w-md">
                Você concluiu todos os jogos de forma brilhante! Obrigado pela dedicação e pelo foco em todas as fases.
              </p>
            </div>

            <div className="bg-slate-950/50 p-5 rounded-2xl border border-slate-800 text-left space-y-2 text-xs text-slate-400 leading-relaxed">
              <strong className="text-slate-200 block text-sm font-semibold mb-1">Instruções Finais para o Paciente:</strong>
              Por favor, chame o profissional de volta para a sala. Ele precisará clicar no botão abaixo para salvar a sua sessão e acessar o painel de laudos clínicos detalhados.
            </div>

            <button
              onClick={submitSessionResults}
              className="w-full py-4 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold rounded-2xl font-display transition shadow-[0_4px_15px_rgba(16,185,129,0.2)] active:scale-[0.98] cursor-pointer"
            >
              Finalizar e Salvar Sessão
            </button>
          </div>
        )}

      </main>
    </div>
  );
}
