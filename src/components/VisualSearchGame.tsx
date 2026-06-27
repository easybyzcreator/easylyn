import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Eye, CheckCircle2, AlertCircle } from 'lucide-react';
import { TestResult } from '../types.js';

interface VisualSearchGameProps {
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

// Symbols for search grid
const SYMBOLS = ['★', '▲', '◆', '●', '■', '✦', '✿', '✖', '☘', '♠', '♥', '♦', '♣', '⚡', '☂', '⚽'];

export default function VisualSearchGame({ onComplete, patientAge }: VisualSearchGameProps) {
  const [gameState, setGameState] = useState<'intro' | 'countdown' | 'playing' | 'summary'>('intro');
  const [countdown, setCountdown] = useState(3);
  
  const [trialIndex, setTrialIndex] = useState(0);
  const [targetSymbol, setTargetSymbol] = useState('');
  const [gridSymbols, setGridSymbols] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  
  // Scores & Metrics
  const [score, setScore] = useState(0);
  const [metrics, setMetrics] = useState({
    correct: 0,
    incorrect: 0,
    reactionTimes: [] as number[],
  });

  const totalTrials = 10;
  const trialStartTimeRef = useRef<number>(0);

  // Generate a search grid (4x4)
  const generateGrid = () => {
    // Pick random target symbol
    const target = SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];
    setTargetSymbol(target);

    // Filter target from candidates to generate distractors
    const distractors = SYMBOLS.filter(s => s !== target);
    
    // Create grid of 16 elements: 1 target, and 15 random distractors (allowing duplication of distractors for variety)
    const items: string[] = [target];
    for (let i = 0; i < 15; i++) {
      const randomDistractor = distractors[Math.floor(Math.random() * distractors.length)];
      items.push(randomDistractor);
    }

    // Shuffle the items
    setGridSymbols(items.sort(() => Math.random() - 0.5));
    setFeedback(null);
    trialStartTimeRef.current = performance.now();
  };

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
      generateGrid();
      return;
    }
    const timer = setTimeout(() => {
      setCountdown(prev => prev - 1);
      playTone(440, 0.1, 'triangle');
    }, 1000);
    return () => clearTimeout(timer);
  }, [countdown, gameState]);

  // Click handler on grid cell
  const handleCellClick = (symbol: string) => {
    if (gameState !== 'playing' || feedback !== null) return;

    const reactionTime = Math.round(performance.now() - trialStartTimeRef.current);

    if (symbol === targetSymbol) {
      setFeedback('correct');
      playTone(880, 0.1, 'sine');
      setScore(prev => prev + 100);
      setMetrics(prev => ({
        ...prev,
        correct: prev.correct + 1,
        reactionTimes: [...prev.reactionTimes, reactionTime]
      }));

      setTimeout(() => {
        const nextIdx = trialIndex + 1;
        if (nextIdx >= totalTrials) {
          setGameState('summary');
        } else {
          setTrialIndex(nextIdx);
          generateGrid();
        }
      }, 600);
    } else {
      setFeedback('incorrect');
      playTone(180, 0.2, 'square');
      setScore(prev => Math.max(0, prev - 40));
      setMetrics(prev => ({
        ...prev,
        incorrect: prev.incorrect + 1,
        // Don't advance, let them find the correct one, or deduct points and generate new? 
        // In visual search, it is standard to deduct points but keep finding, or regenerate. Let's regenerate to avoid stuck.
      }));

      setTimeout(() => {
        generateGrid();
      }, 600);
    }
  };

  // Finish testing
  const finishGame = () => {
    const avgRT = metrics.reactionTimes.length > 0
      ? Math.round(metrics.reactionTimes.reduce((a, b) => a + b, 0) / metrics.reactionTimes.length)
      : 0;

    const accuracy = Math.round((metrics.correct / (metrics.correct + metrics.incorrect || 1)) * 100);

    const result: TestResult = {
      testId: 'visual-search',
      name: 'Atenção Seletiva (Portal dos Símbolos)',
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
    <div id="game_visual_search" className="w-full max-w-2xl mx-auto bg-slate-900 rounded-3xl overflow-hidden shadow-2xl border border-slate-800 text-white font-sans p-6 md:p-10 flex flex-col items-center">
      
      {gameState === 'intro' && (
        <div className="flex flex-col items-center text-center space-y-6">
          <div className="p-4 bg-sky-500/10 rounded-2xl border border-sky-500/20 pulse-target text-sky-400">
            <Eye size={48} />
          </div>
          <h2 className="text-3xl font-display font-bold tracking-tight text-sky-400">Portal dos Símbolos</h2>
          <p className="text-sm text-slate-400 max-w-md">
            Este jogo avalia a sua <strong>Atenção Seletiva</strong> e a <strong>Velocidade de Processamento Visuomotor</strong>.
          </p>

          <div className="bg-slate-800/50 p-5 rounded-2xl border border-slate-700 w-full max-w-md text-left space-y-4">
            <h3 className="text-xs font-mono uppercase tracking-wider text-sky-400 font-bold">Instruções de Jogo:</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Você verá um <strong>Símbolo de Alvo</strong> destacado no topo da tela. Encontre-o no tabuleiro de símbolos abaixo e clique nele o mais rápido possível!
            </p>
            <div className="flex justify-center space-x-2">
              <span className="text-4xl p-2 bg-slate-900 border border-slate-700 rounded-xl text-sky-400 font-bold">★</span>
            </div>
            <p className="text-xs text-slate-400 text-center">
              Fique focado para evitar clicar nos símbolos distratores errados!
            </p>
          </div>

          <button
            id="start-search-btn"
            onClick={startGame}
            className="flex items-center space-x-2 bg-sky-500 hover:bg-sky-600 active:scale-95 transition text-slate-900 font-bold py-4 px-8 rounded-2xl cursor-pointer shadow-[0_4px_15px_rgba(14,165,233,0.3)]"
          >
            <Play size={20} fill="currentColor" />
            <span>Iniciar Busca</span>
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
            className="text-8xl font-display font-extrabold text-sky-400"
          >
            {countdown}
          </motion.div>
          <p className="text-slate-400 text-sm mt-6 uppercase tracking-wider font-mono">Abra bem os olhos...</p>
        </div>
      )}

      {gameState === 'playing' && (
        <div className="w-full flex flex-col items-center space-y-6">
          {/* Header Progress */}
          <div className="w-full flex justify-between items-center bg-slate-800/40 py-3 px-5 rounded-2xl border border-slate-800 text-xs font-mono">
            <span className="text-slate-400">Progresso: <strong className="text-white">{trialIndex + 1}/{totalTrials}</strong></span>
            <span className="text-slate-400">Score: <strong className="text-sky-400">{score}</strong></span>
          </div>

          {/* Large Target Indicator */}
          <div className="flex flex-col items-center p-4 bg-slate-800/60 rounded-2xl border border-slate-700/60 w-full text-center">
            <span className="text-xs text-slate-400 font-mono tracking-wider uppercase mb-1">Encontre este símbolo:</span>
            <motion.div 
              key={targetSymbol}
              initial={{ scale: 0.5 }}
              animate={{ scale: 1 }}
              className="text-5xl font-extrabold text-sky-400"
            >
              {targetSymbol}
            </motion.div>
          </div>

          {/* Grid Stage */}
          <div className="relative w-full max-w-sm aspect-square bg-slate-950/70 p-4 rounded-2xl border border-slate-800 flex justify-center items-center">
            <AnimatePresence mode="wait">
              {feedback === null ? (
                <motion.div 
                  key={trialIndex}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="grid grid-cols-4 gap-3 w-full h-full"
                >
                  {gridSymbols.map((symbol, index) => (
                    <button
                      key={index}
                      onClick={() => handleCellClick(symbol)}
                      className="w-full h-full aspect-square flex items-center justify-center bg-slate-800 hover:bg-slate-700/60 active:scale-95 transition text-3xl font-extrabold rounded-xl border border-slate-700 cursor-pointer text-slate-200 select-none hover:border-sky-500/50"
                    >
                      {symbol}
                    </button>
                  ))}
                </motion.div>
              ) : (
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="flex flex-col items-center justify-center h-full"
                >
                  {feedback === 'correct' ? (
                    <div className="flex flex-col items-center text-emerald-400">
                      <CheckCircle2 size={64} />
                      <span className="text-xs font-mono uppercase mt-2 tracking-widest font-bold">Encontrado! +100</span>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center text-red-400">
                      <AlertCircle size={64} />
                      <span className="text-xs font-mono uppercase mt-2 tracking-widest font-bold">Erro! -40</span>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      )}

      {gameState === 'summary' && (
        <div className="flex flex-col items-center text-center space-y-6 w-full">
          <div className="p-4 bg-sky-500/10 rounded-full text-sky-400">
            <CheckCircle2 size={48} />
          </div>
          <h2 className="text-2xl font-display font-bold text-white">Excelente Concentração!</h2>
          <p className="text-sm text-slate-400">Sua atenção seletiva e precisão de busca foram catalogadas no relatório.</p>

          <div className="grid grid-cols-2 gap-4 w-full max-w-md">
            <div className="bg-slate-800/50 p-4 rounded-2xl border border-slate-700 text-left">
              <span className="text-xs text-slate-400 font-mono">Pontos Ganhos</span>
              <p className="text-xl font-display font-bold text-sky-400">{score} pts</p>
            </div>
            <div className="bg-slate-800/50 p-4 rounded-2xl border border-slate-700 text-left">
              <span className="text-xs text-slate-400 font-mono">Precisão</span>
              <p className="text-xl font-display font-bold text-emerald-400">
                {Math.round((metrics.correct / (metrics.correct + metrics.incorrect || 1)) * 100)}%
              </p>
            </div>
          </div>

          <button
            onClick={finishGame}
            className="w-full max-w-md py-4 bg-sky-500 hover:bg-sky-600 transition text-slate-900 font-bold rounded-2xl cursor-pointer"
          >
            Avançar
          </button>
        </div>
      )}

    </div>
  );
}
