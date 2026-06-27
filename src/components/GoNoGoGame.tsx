import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Zap, AlertCircle, CheckCircle2, Clock } from 'lucide-react';
import { TestResult } from '../types.js';

interface GoNoGoGameProps {
  onComplete: (result: TestResult) => void;
  patientAge: number;
}

// Simple Web Audio utility for gamified auditory feedback
const playTone = (freq: number, duration: number, type: 'sine' | 'triangle' | 'square' = 'sine') => {
  try {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.type = type;
    osc.frequency.value = freq;
    
    gain.gain.setValueAtTime(0.1, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch (e) {
    // Audio context may be blocked by user gesture, fail silently
  }
};

export default function GoNoGoGame({ onComplete, patientAge }: GoNoGoGameProps) {
  const [gameState, setGameState] = useState<'intro' | 'countdown' | 'playing' | 'summary'>('intro');
  const [countdown, setCountdown] = useState(3);
  
  // Trial state
  const [trialIndex, setTrialIndex] = useState(0);
  const [activeStimulus, setActiveStimulus] = useState<'go' | 'no-go' | null>(null);
  const [stimulusVisible, setStimulusVisible] = useState(false);
  const [userClicked, setUserClicked] = useState(false);
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | 'missed' | 'good-inhibit' | null>(null);
  
  // Score & metrics tracking
  const [score, setScore] = useState(0);
  const [metrics, setMetrics] = useState({
    correctGo: 0,
    incorrectGo: 0, // Commission error (clicked on no-go)
    omittedGo: 0,    // Omission error (missed go target)
    correctInhibit: 0,
    reactionTimes: [] as number[],
  });

  const totalTrials = 20;
  const trialTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const stimulusTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const trialStartTimeRef = useRef<number>(0);

  // Stimulus list: 70% GO (green spirits), 30% NO-GO (red fire demons)
  const trials = useRef<('go' | 'no-go')[]>([]);

  // Initialize trial sequence
  const initGame = () => {
    const list: ('go' | 'no-go')[] = [];
    for (let i = 0; i < totalTrials; i++) {
      list.push(Math.random() < 0.7 ? 'go' : 'no-go');
    }
    // Ensure we have at least 3 No-Gos and 10 Gos
    if (list.filter(x => x === 'no-go').length < 3) {
      list[5] = 'no-go';
      list[12] = 'no-go';
      list[18] = 'no-go';
    }
    trials.current = list;
    setGameState('countdown');
    setCountdown(3);
  };

  // Countdown timer
  useEffect(() => {
    if (gameState !== 'countdown') return;
    if (countdown === 0) {
      setGameState('playing');
      setTrialIndex(0);
      startTrial(0);
      return;
    }
    const timer = setTimeout(() => {
      setCountdown(prev => prev - 1);
      playTone(440, 0.1, 'triangle');
    }, 1000);
    return () => clearTimeout(timer);
  }, [countdown, gameState]);

  // Start a single trial
  const startTrial = (index: number) => {
    if (index >= totalTrials) {
      setGameState('summary');
      return;
    }

    setStimulusVisible(false);
    setActiveStimulus(null);
    setUserClicked(false);
    setFeedback(null);

    // Random interval between trials: 1000ms - 2000ms (ITI)
    const randomInterval = 1000 + Math.random() * 1000;

    trialTimeoutRef.current = setTimeout(() => {
      const stim = trials.current[index];
      setActiveStimulus(stim);
      setStimulusVisible(true);
      setUserClicked(false);
      trialStartTimeRef.current = performance.now();

      // Stimulus remains visible for 1000ms
      stimulusTimeoutRef.current = setTimeout(() => {
        handleTrialTimeout(stim);
      }, 1000);

    }, randomInterval);
  };

  // Handle case where user did not click within 1000ms
  const handleTrialTimeout = (stim: 'go' | 'no-go') => {
    setStimulusVisible(false);
    
    if (stim === 'go') {
      // Missed a GO stimulus (Omission)
      setFeedback('missed');
      playTone(200, 0.15, 'sine');
      setMetrics(prev => ({
        ...prev,
        omittedGo: prev.omittedGo + 1
      }));
    } else {
      // Correctly inhibited on NO-GO
      setFeedback('good-inhibit');
      playTone(600, 0.1, 'sine');
      setScore(prev => prev + 50);
      setMetrics(prev => ({
        ...prev,
        correctInhibit: prev.correctInhibit + 1
      }));
    }

    // Move to next trial after 600ms of feedback
    setTimeout(() => {
      setTrialIndex(prev => {
        const next = prev + 1;
        startTrial(next);
        return next;
      });
    }, 600);
  };

  // User clicks or taps spacebar/button
  const handleUserAction = () => {
    if (gameState !== 'playing' || !stimulusVisible || userClicked || !activeStimulus) return;
    
    setUserClicked(true);
    setStimulusVisible(false);
    if (stimulusTimeoutRef.current) clearTimeout(stimulusTimeoutRef.current);

    const reactionTime = Math.round(performance.now() - trialStartTimeRef.current);

    if (activeStimulus === 'go') {
      // Correct click
      setFeedback('correct');
      playTone(880, 0.1, 'sine');
      setScore(prev => prev + 50);
      setMetrics(prev => ({
        ...prev,
        correctGo: prev.correctGo + 1,
        reactionTimes: [...prev.reactionTimes, reactionTime]
      }));
    } else {
      // Error of commission (clicked on NO-GO)
      setFeedback('incorrect');
      playTone(150, 0.2, 'square');
      setScore(prev => Math.max(0, prev - 30));
      setMetrics(prev => ({
        ...prev,
        incorrectGo: prev.incorrectGo + 1,
        reactionTimes: [...prev.reactionTimes, reactionTime]
      }));
    }

    // Move to next trial after 600ms
    setTimeout(() => {
      setTrialIndex(prev => {
        const next = prev + 1;
        startTrial(next);
        return next;
      });
    }, 600);
  };

  // Keyboard support: Spacebar trigger
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        handleUserAction();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [gameState, stimulusVisible, userClicked, activeStimulus]);

  // Clean up timeouts ONLY when component unmounts
  useEffect(() => {
    return () => {
      if (trialTimeoutRef.current) clearTimeout(trialTimeoutRef.current);
      if (stimulusTimeoutRef.current) clearTimeout(stimulusTimeoutRef.current);
    };
  }, []);

  // Compute final results
  const finishGame = () => {
    const totalGoCount = trials.current.filter(x => x === 'go').length;
    const totalNoGoCount = trials.current.filter(x => x === 'no-go').length;

    const avgRT = metrics.reactionTimes.length > 0 
      ? Math.round(metrics.reactionTimes.reduce((a, b) => a + b, 0) / metrics.reactionTimes.length)
      : 0;

    // Accuracy computation: (Correct Gos + Correct Inhibits) / Total Trials
    const accuracy = Math.round(((metrics.correctGo + metrics.correctInhibit) / totalTrials) * 100);

    const result: TestResult = {
      testId: 'go-no-go',
      name: 'Controle Inibitório (Guardião da Floresta)',
      accuracy,
      avgReactionTime: avgRT,
      score,
      metrics: {
        correct: metrics.correctGo + metrics.correctInhibit,
        incorrect: metrics.incorrectGo + metrics.omittedGo,
        omissions: metrics.omittedGo,
        commissions: metrics.incorrectGo,
        completedTrials: totalTrials
      }
    };

    onComplete(result);
  };

  return (
    <div id="game_go_no_go" className="w-full max-w-2xl mx-auto bg-slate-900 rounded-3xl overflow-hidden shadow-2xl border border-slate-800 text-white font-sans p-6 md:p-10 flex flex-col items-center">
      
      {gameState === 'intro' && (
        <div className="flex flex-col items-center text-center space-y-6">
          <div className="p-4 bg-emerald-500/10 rounded-2xl border border-emerald-500/20 pulse-target text-emerald-400">
            <Zap size={48} />
          </div>
          <h2 className="text-3xl font-display font-bold tracking-tight text-emerald-400">Guardião da Floresta</h2>
          <p className="text-sm text-slate-400 max-w-md">
            Este jogo avalia o seu <strong>Controle Inibitório</strong> (capacidade de parar uma resposta automática) e <strong>Atenção Sustentada</strong>.
          </p>

          <div className="bg-slate-800/50 p-5 rounded-2xl border border-slate-700 w-full max-w-md text-left space-y-4">
            <h3 className="text-xs font-mono uppercase tracking-wider text-emerald-500 font-bold">Como Jogar:</h3>
            <div className="flex items-center space-x-3">
              <span className="text-2xl">🟢</span>
              <p className="text-xs text-slate-300">
                Apareceu o <strong>Espírito Verde</strong>? Clique em <strong className="text-emerald-400">CAPTURAR</strong> (ou aperte Espaço) bem rápido!
              </p>
            </div>
            <div className="flex items-center space-x-3">
              <span className="text-2xl">🔴</span>
              <p className="text-xs text-slate-300">
                Apareceu o <strong>Monstro Vermelho</strong>? <strong className="text-red-400">NÃO FAÇA NADA</strong>! Espere ele sumir.
              </p>
            </div>
          </div>

          <button
            id="start-game-btn"
            onClick={initGame}
            className="flex items-center space-x-2 bg-emerald-500 hover:bg-emerald-600 active:scale-95 transition text-slate-900 font-bold py-4 px-8 rounded-2xl cursor-pointer"
          >
            <Play size={20} fill="currentColor" />
            <span>Começar Avaliação</span>
          </button>
        </div>
      )}

      {gameState === 'countdown' && (
        <div className="flex flex-col items-center justify-center h-64">
          <motion.div
            key={countdown}
            initial={{ scale: 0.3, opacity: 0 }}
            animate={{ scale: 1.2, opacity: 1 }}
            exit={{ scale: 2, opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="text-8xl font-display font-extrabold text-emerald-400"
          >
            {countdown}
          </motion.div>
          <p className="text-slate-400 text-sm mt-6 uppercase tracking-wider font-mono">Prepare-se...</p>
        </div>
      )}

      {gameState === 'playing' && (
        <div className="w-full flex flex-col items-center space-y-8">
          {/* Header Stats */}
          <div className="w-full flex justify-between items-center bg-slate-800/40 py-3 px-5 rounded-2xl border border-slate-800 text-xs font-mono">
            <span className="text-slate-400">Progresso: <strong className="text-white">{trialIndex + 1}/{totalTrials}</strong></span>
            <span className="text-slate-400">Pontos: <strong className="text-emerald-400">{score}</strong></span>
          </div>

          {/* Core game screen */}
          <div 
            onClick={handleUserAction}
            className="w-full h-80 bg-slate-950/80 rounded-2xl border border-slate-800 flex flex-col justify-center items-center cursor-pointer relative overflow-hidden select-none"
          >
            {/* Click Anywhere Overlay Text */}
            <span className="absolute bottom-4 text-xs text-slate-500 font-mono">Clique na tela ou aperte ESPAÇO</span>

            <AnimatePresence mode="wait">
              {stimulusVisible && activeStimulus && (
                <motion.div
                  key={trialIndex}
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1.1, opacity: 1 }}
                  exit={{ scale: 0.3, opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                  className="flex flex-col items-center space-y-4"
                >
                  {activeStimulus === 'go' ? (
                    <>
                      <div className="w-32 h-32 rounded-full bg-emerald-500/20 border-4 border-emerald-400 flex items-center justify-center text-7xl shadow-[0_0_30px_rgba(16,185,129,0.3)]">
                        🟢
                      </div>
                      <span className="font-display font-semibold text-emerald-400 tracking-wide uppercase text-sm">Espírito Verde (CLIQUE!)</span>
                    </>
                  ) : (
                    <>
                      <div className="w-32 h-32 rounded-full bg-red-500/20 border-4 border-red-400 flex items-center justify-center text-7xl shadow-[0_0_30px_rgba(239,68,68,0.3)]">
                        🔴
                      </div>
                      <span className="font-display font-semibold text-red-400 tracking-wide uppercase text-sm">Fogo Vermelho (ESPERE!)</span>
                    </>
                  )}
                </motion.div>
              )}

              {!stimulusVisible && feedback && (
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center space-y-2"
                >
                  {feedback === 'correct' && (
                    <div className="flex flex-col items-center text-emerald-400">
                      <CheckCircle2 size={56} />
                      <span className="text-xs font-mono uppercase mt-2 tracking-widest font-bold">Excelente!</span>
                    </div>
                  )}
                  {feedback === 'good-inhibit' && (
                    <div className="flex flex-col items-center text-emerald-400">
                      <CheckCircle2 size={56} />
                      <span className="text-xs font-mono uppercase mt-2 tracking-widest font-bold">Bloqueio Perfeito!</span>
                    </div>
                  )}
                  {feedback === 'incorrect' && (
                    <div className="flex flex-col items-center text-red-400">
                      <AlertCircle size={56} />
                      <span className="text-xs font-mono uppercase mt-2 tracking-widest font-bold">Ops! Evite Clicar</span>
                    </div>
                  )}
                  {feedback === 'missed' && (
                    <div className="flex flex-col items-center text-amber-500">
                      <Clock size={56} />
                      <span className="text-xs font-mono uppercase mt-2 tracking-widest font-bold">Muito Lento</span>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Capture Trigger Button */}
          <button
            onClick={handleUserAction}
            disabled={!stimulusVisible}
            className={`w-full py-4 rounded-2xl font-bold uppercase text-lg tracking-wider transition cursor-pointer active:scale-95 ${
              stimulusVisible
                ? 'bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-900 shadow-[0_4px_15px_rgba(16,185,129,0.3)]'
                : 'bg-slate-800 text-slate-500 cursor-not-allowed'
            }`}
          >
            CAPTURAR ALVO!
          </button>
        </div>
      )}

      {gameState === 'summary' && (
        <div className="flex flex-col items-center text-center space-y-6 w-full">
          <div className="p-4 bg-emerald-500/10 rounded-full text-emerald-400">
            <CheckCircle2 size={48} />
          </div>
          <h2 className="text-2xl font-display font-bold text-white">Teste Concluído com Sucesso!</h2>
          <p className="text-sm text-slate-400">Sua pontuação e dados de velocidade de reação foram registrados de forma segura.</p>

          <div className="grid grid-cols-2 gap-4 w-full max-w-md">
            <div className="bg-slate-800/50 p-4 rounded-2xl border border-slate-700 text-left">
              <span className="text-xs text-slate-400 font-mono">Pontuação Final</span>
              <p className="text-xl font-display font-bold text-emerald-400">{score} pts</p>
            </div>
            <div className="bg-slate-800/50 p-4 rounded-2xl border border-slate-700 text-left">
              <span className="text-xs text-slate-400 font-mono">Erros de Impulsividade</span>
              <p className="text-xl font-display font-bold text-red-400">{metrics.incorrectGo}</p>
            </div>
          </div>

          <button
            onClick={finishGame}
            className="w-full max-w-md py-4 bg-emerald-500 hover:bg-emerald-600 transition text-slate-900 font-bold rounded-2xl cursor-pointer"
          >
            Avançar
          </button>
        </div>
      )}

    </div>
  );
}
