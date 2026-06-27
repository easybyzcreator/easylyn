import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Sparkles, CheckCircle2, AlertCircle } from 'lucide-react';
import { TestResult } from '../types.js';

interface StroopGameProps {
  onComplete: (result: TestResult) => void;
  patientAge: number;
}

const playTone = (freq: number, duration: number, type: 'sine' | 'triangle' | 'square' = 'sine') => {
  try {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch (e) {}
};

// Colors available in the game
const COLORS = [
  { id: 'red', name: 'VERMELHO', hex: '#ef4444', textClass: 'text-red-500' },
  { id: 'blue', name: 'AZUL', hex: '#3b82f6', textClass: 'text-blue-500' },
  { id: 'green', name: 'VERDE', hex: '#10b981', textClass: 'text-emerald-500' },
  { id: 'yellow', name: 'AMARELO', hex: '#eab308', textClass: 'text-yellow-500' },
];

export default function StroopGame({ onComplete, patientAge }: StroopGameProps) {
  const [gameState, setGameState] = useState<'intro' | 'countdown' | 'playing' | 'summary'>('intro');
  const [countdown, setCountdown] = useState(3);
  
  const [trialIndex, setTrialIndex] = useState(0);
  const [currentWord, setCurrentWord] = useState<typeof COLORS[0] | null>(null);
  const [currentColor, setCurrentColor] = useState<typeof COLORS[0] | null>(null);
  const [options, setOptions] = useState<typeof COLORS>([]);
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  
  // Scoring & Metrics
  const [score, setScore] = useState(0);
  const [metrics, setMetrics] = useState({
    correct: 0,
    incorrect: 0,
    congruentCorrect: 0,
    incongruentCorrect: 0,
    reactionTimes: [] as number[],
  });

  const totalTrials = 15;
  const trialStartTimeRef = useRef<number>(0);

  // Generate a random Stroop trial
  const generateTrial = () => {
    // 50% chance of being congruent (color matches text) vs incongruent
    const isCongruent = Math.random() < 0.4;
    const wordIndex = Math.floor(Math.random() * COLORS.length);
    const word = COLORS[wordIndex];
    
    let color = word;
    if (!isCongruent) {
      // Find a different color
      const availableColors = COLORS.filter((_, idx) => idx !== wordIndex);
      color = availableColors[Math.floor(Math.random() * availableColors.length)];
    }

    setCurrentWord(word);
    setCurrentColor(color);
    setFeedback(null);
    trialStartTimeRef.current = performance.now();

    // Randomize option order
    setOptions([...COLORS].sort(() => Math.random() - 0.5));
  };

  // Intro -> Countdown
  const startGame = () => {
    setGameState('countdown');
    setCountdown(3);
  };

  // Countdown timer
  useEffect(() => {
    if (gameState !== 'countdown') return;
    if (countdown === 0) {
      setGameState('playing');
      setTrialIndex(0);
      generateTrial();
      return;
    }
    const timer = setTimeout(() => {
      setCountdown(prev => prev - 1);
      playTone(440, 0.1, 'triangle');
    }, 1000);
    return () => clearTimeout(timer);
  }, [countdown, gameState]);

  // Handle choice submission
  const handleChoice = (colorId: string) => {
    if (gameState !== 'playing' || feedback !== null || !currentColor || !currentWord) return;

    const reactionTime = Math.round(performance.now() - trialStartTimeRef.current);
    const isCorrect = colorId === currentColor.id;
    const isCongruent = currentWord.id === currentColor.id;

    if (isCorrect) {
      setFeedback('correct');
      playTone(880, 0.1, 'sine');
      setScore(prev => prev + 60);
      setMetrics(prev => ({
        ...prev,
        correct: prev.correct + 1,
        congruentCorrect: prev.congruentCorrect + (isCongruent ? 1 : 0),
        incongruentCorrect: prev.incongruentCorrect + (isCongruent ? 0 : 1),
        reactionTimes: [...prev.reactionTimes, reactionTime]
      }));
    } else {
      setFeedback('incorrect');
      playTone(200, 0.2, 'square');
      setScore(prev => Math.max(0, prev - 20));
      setMetrics(prev => ({
        ...prev,
        incorrect: prev.incorrect + 1,
        reactionTimes: [...prev.reactionTimes, reactionTime]
      }));
    }

    // Delay before next trial to show visual feedback
    setTimeout(() => {
      const nextIndex = trialIndex + 1;
      if (nextIndex >= totalTrials) {
        setGameState('summary');
      } else {
        setTrialIndex(nextIndex);
        generateTrial();
      }
    }, 800);
  };

  // Finish testing and bubble up
  const finishGame = () => {
    const avgRT = metrics.reactionTimes.length > 0
      ? Math.round(metrics.reactionTimes.reduce((a, b) => a + b, 0) / metrics.reactionTimes.length)
      : 0;
    
    const accuracy = Math.round((metrics.correct / totalTrials) * 100);

    const result: TestResult = {
      testId: 'stroop',
      name: 'Flexibilidade Cognitiva (Labirinto das Cores)',
      accuracy,
      avgReactionTime: avgRT,
      score,
      metrics: {
        correct: metrics.correct,
        incorrect: metrics.incorrect,
        completedTrials: totalTrials
      }
    };

    onComplete(result);
  };

  return (
    <div id="game_stroop" className="w-full max-w-2xl mx-auto bg-slate-900 rounded-3xl overflow-hidden shadow-2xl border border-slate-800 text-white font-sans p-6 md:p-10 flex flex-col items-center">
      
      {gameState === 'intro' && (
        <div className="flex flex-col items-center text-center space-y-6">
          <div className="p-4 bg-purple-500/10 rounded-2xl border border-purple-500/20 pulse-target text-purple-400">
            <Sparkles size={48} />
          </div>
          <h2 className="text-3xl font-display font-bold tracking-tight text-purple-400 font-display">Labirinto das Cores</h2>
          <p className="text-sm text-slate-400 max-w-md">
            Este jogo avalia a sua <strong>Flexibilidade Cognitiva</strong>, <strong>Controle de Atenção</strong> e tolerância ao conflito sensorial (Efeito Stroop).
          </p>

          <div className="bg-slate-800/50 p-5 rounded-2xl border border-slate-700 w-full max-w-md text-left space-y-4">
            <h3 className="text-xs font-mono uppercase tracking-wider text-purple-400 font-bold">Instruções de Jogo:</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Você verá uma palavra escrita em uma cor. <strong className="text-purple-400">Ignore o que está escrito</strong> e selecione o botão correspondente à <strong>COR DO TEXTO</strong>!
            </p>
            <div className="p-4 bg-slate-900 rounded-xl border border-slate-800 flex justify-center items-center">
              <span className="text-xl font-bold font-display text-emerald-500 tracking-wider">AMARELO</span>
            </div>
            <p className="text-xs text-slate-400 text-center">
              No exemplo acima, a palavra escrita é "AMARELO", mas a sua cor física é <strong>VERDE</strong>. A opção correta é <strong className="text-emerald-400">Verde</strong>!
            </p>
          </div>

          <button
            id="start-stroop-btn"
            onClick={startGame}
            className="flex items-center space-x-2 bg-purple-500 hover:bg-purple-600 active:scale-95 transition text-white font-bold py-4 px-8 rounded-2xl cursor-pointer shadow-[0_4px_15px_rgba(168,85,247,0.3)]"
          >
            <Play size={20} fill="currentColor" />
            <span>Iniciar Desafio</span>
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
            className="text-8xl font-display font-extrabold text-purple-400"
          >
            {countdown}
          </motion.div>
          <p className="text-slate-400 text-sm mt-6 uppercase tracking-wider font-mono">Respire fundo...</p>
        </div>
      )}

      {gameState === 'playing' && currentWord && currentColor && (
        <div className="w-full flex flex-col items-center space-y-8">
          {/* Top Indicators */}
          <div className="w-full flex justify-between items-center bg-slate-800/40 py-3 px-5 rounded-2xl border border-slate-800 text-xs font-mono">
            <span className="text-slate-400">Rodada: <strong className="text-white">{trialIndex + 1}/{totalTrials}</strong></span>
            <span className="text-slate-400">Score: <strong className="text-purple-400">{score}</strong></span>
          </div>

          {/* Core Word Stage */}
          <div className="w-full h-56 bg-slate-950/80 rounded-2xl border border-slate-800 flex flex-col justify-center items-center relative overflow-hidden">
            <AnimatePresence mode="wait">
              {feedback === null ? (
                <motion.div
                  key={trialIndex}
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -20, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="flex flex-col items-center space-y-2"
                >
                  <span 
                    className="text-4xl md:text-5xl font-display font-extrabold tracking-widest drop-shadow-[0_2px_8px_rgba(0,0,0,0.5)]"
                    style={{ color: currentColor.hex }}
                  >
                    {currentWord.name}
                  </span>
                  <span className="text-slate-500 font-mono text-xs tracking-wider mt-2">Qual é a cor física do texto?</span>
                </motion.div>
              ) : (
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="flex flex-col items-center"
                >
                  {feedback === 'correct' ? (
                    <div className="flex flex-col items-center text-emerald-400">
                      <CheckCircle2 size={56} />
                      <span className="text-xs font-mono uppercase mt-2 tracking-widest font-bold">Correto! +60</span>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center text-red-400">
                      <AlertCircle size={56} />
                      <span className="text-xs font-mono uppercase mt-2 tracking-widest font-bold">Incorreto! -20</span>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Color Choices Grid */}
          <div className="grid grid-cols-2 gap-4 w-full">
            {options.map((option) => (
              <button
                key={option.id}
                onClick={() => handleChoice(option.id)}
                disabled={feedback !== null}
                style={{ '--color-hover': option.hex } as React.CSSProperties}
                className="py-4 px-6 rounded-2xl bg-slate-800 border border-slate-700 hover:bg-slate-700/60 active:scale-95 transition text-base font-semibold text-center cursor-pointer font-display uppercase tracking-wide disabled:opacity-50 disabled:cursor-not-allowed text-slate-100 hover:border-[var(--color-hover)] hover:shadow-[0_0_15px_rgba(var(--color-hover),0.2)]"
              >
                {option.name.toLowerCase()}
              </button>
            ))}
          </div>
        </div>
      )}

      {gameState === 'summary' && (
        <div className="flex flex-col items-center text-center space-y-6 w-full">
          <div className="p-4 bg-purple-500/10 rounded-full text-purple-400">
            <CheckCircle2 size={48} />
          </div>
          <h2 className="text-2xl font-display font-bold text-white">Etapa Concluída!</h2>
          <p className="text-sm text-slate-400">Suas respostas e tempos de reação ao conflito cognitivo foram mapeados.</p>

          <div className="grid grid-cols-2 gap-4 w-full max-w-md">
            <div className="bg-slate-800/50 p-4 rounded-2xl border border-slate-700 text-left">
              <span className="text-xs text-slate-400 font-mono">Pontuação Total</span>
              <p className="text-xl font-display font-bold text-purple-400">{score} pts</p>
            </div>
            <div className="bg-slate-800/50 p-4 rounded-2xl border border-slate-700 text-left">
              <span className="text-xs text-slate-400 font-mono">Acertos</span>
              <p className="text-xl font-display font-bold text-emerald-400">{metrics.correct}/{totalTrials}</p>
            </div>
          </div>

          <button
            onClick={finishGame}
            className="w-full max-w-md py-4 bg-purple-500 hover:bg-purple-600 transition text-white font-bold rounded-2xl cursor-pointer"
          >
            Avançar para o Próximo Teste
          </button>
        </div>
      )}

    </div>
  );
}
