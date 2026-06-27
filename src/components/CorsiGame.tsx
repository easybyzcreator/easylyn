import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Award, CheckCircle2, AlertCircle, Sparkles } from 'lucide-react';
import { TestResult } from '../types.js';

interface CorsiGameProps {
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

export default function CorsiGame({ onComplete, patientAge }: CorsiGameProps) {
  const [gameState, setGameState] = useState<'intro' | 'countdown' | 'flash' | 'input' | 'feedback' | 'summary'>('intro');
  const [countdown, setCountdown] = useState(3);
  
  // Test states
  const [sequenceLength, setSequenceLength] = useState(2);
  const [maxSequenceLength, setMaxSequenceLength] = useState(2);
  const [attemptsAtCurrentLength, setAttemptsAtCurrentLength] = useState(0);
  const [currentSequence, setCurrentSequence] = useState<number[]>([]);
  const [userSequence, setUserSequence] = useState<number[]>([]);
  const [activeFlashBlock, setActiveFlashBlock] = useState<number | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  
  // Summary variables
  const [completedTrials, setCompletedTrials] = useState(0);
  const [score, setScore] = useState(0);

  const blockCount = 9; // 3x3 grid
  const sequenceTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Load tone scale for different blocks to make it musically gamified
  const BLOCK_TONES = [261.63, 293.66, 329.63, 349.23, 392.00, 440.00, 493.88, 523.25, 587.33]; // C4 to D5

  // Start countdown
  const startCorsi = () => {
    setGameState('countdown');
    setCountdown(3);
    setSequenceLength(2);
    setMaxSequenceLength(2);
    setAttemptsAtCurrentLength(0);
    setCompletedTrials(0);
    setScore(0);
  };

  // Countdown
  useEffect(() => {
    if (gameState !== 'countdown') return;
    if (countdown === 0) {
      beginNextSequence(2, 0);
      return;
    }
    const timer = setTimeout(() => {
      setCountdown(prev => prev - 1);
      playTone(440, 0.1, 'triangle');
    }, 1000);
    return () => clearTimeout(timer);
  }, [countdown, gameState]);

  // Generate sequence of indices 0-8 with no repeating consecutive blocks
  const generateSequence = (length: number) => {
    const seq: number[] = [];
    while (seq.length < length) {
      const block = Math.floor(Math.random() * blockCount);
      if (seq.length === 0 || seq[seq.length - 1] !== block) {
        seq.push(block);
      }
    }
    return seq;
  };

  // Trigger flashing of sequence
  const beginNextSequence = (len: number, attempt: number) => {
    const seq = generateSequence(len);
    setCurrentSequence(seq);
    setUserSequence([]);
    setIsCorrect(null);
    setGameState('flash');

    // Flash block one-by-one with intervals
    let i = 0;
    const flashInterval = setInterval(() => {
      if (i >= seq.length) {
        clearInterval(flashInterval);
        setActiveFlashBlock(null);
        setGameState('input');
        return;
      }
      const blockIndex = seq[i];
      setActiveFlashBlock(blockIndex);
      playTone(BLOCK_TONES[blockIndex], 0.35, 'sine');
      
      // Keep it on for 500ms
      setTimeout(() => {
        setActiveFlashBlock(null);
      }, 500);

      i++;
    }, 900);
  };

  // Handle user tap on block
  const handleBlockClick = (blockIndex: number) => {
    if (gameState !== 'input') return;

    playTone(BLOCK_TONES[blockIndex], 0.15, 'sine');
    const updatedUserSeq = [...userSequence, blockIndex];
    setUserSequence(updatedUserSeq);

    // Verify input sequence matches so far
    const step = updatedUserSeq.length - 1;
    if (blockIndex !== currentSequence[step]) {
      // Failed sequence
      handleTrialEnd(false);
      return;
    }

    // Sequence completed successfully!
    if (updatedUserSeq.length === currentSequence.length) {
      handleTrialEnd(true);
    }
  };

  // End of a trial sequence
  const handleTrialEnd = (success: boolean) => {
    setIsCorrect(success);
    setGameState('feedback');
    setCompletedTrials(prev => prev + 1);

    if (success) {
      playTone(880, 0.1, 'sine');
      setTimeout(() => playTone(1046.5, 0.15, 'sine'), 100);
      setScore(prev => prev + sequenceLength * 150);
      setMaxSequenceLength(prev => Math.max(prev, sequenceLength));
      
      // Transition back to flash for a longer sequence
      setTimeout(() => {
        const nextLen = sequenceLength + 1;
        setSequenceLength(nextLen);
        setAttemptsAtCurrentLength(0);
        beginNextSequence(nextLen, 0);
      }, 1500);
    } else {
      playTone(150, 0.3, 'square');
      
      setTimeout(() => {
        const nextAttempt = attemptsAtCurrentLength + 1;
        if (nextAttempt >= 2) {
          // Failed both attempts at this level -> Game Over / Finish Test
          setGameState('summary');
        } else {
          // Second attempt at the same length
          setAttemptsAtCurrentLength(nextAttempt);
          beginNextSequence(sequenceLength, nextAttempt);
        }
      }, 1500);
    }
  };

  const finishGame = () => {
    const result: TestResult = {
      testId: 'corsi',
      name: 'Memória de Trabalho Espacial (Sequência Estelar)',
      accuracy: Math.round((maxSequenceLength / 9) * 100), // Max Corsi span is 9, we compute percentage
      avgReactionTime: 1200, // Nominal estimation
      score,
      metrics: {
        sequenceLength: maxSequenceLength,
        completedTrials
      }
    };

    onComplete(result);
  };

  return (
    <div id="game_corsi" className="w-full max-w-2xl mx-auto bg-slate-900 rounded-3xl overflow-hidden shadow-2xl border border-slate-800 text-white font-sans p-6 md:p-10 flex flex-col items-center">
      
      {gameState === 'intro' && (
        <div className="flex flex-col items-center text-center space-y-6">
          <div className="p-4 bg-amber-500/10 rounded-2xl border border-amber-500/20 pulse-target text-amber-400">
            <Award size={48} />
          </div>
          <h2 className="text-3xl font-display font-bold tracking-tight text-amber-400">Sequência Estelar</h2>
          <p className="text-sm text-slate-400 max-w-md">
            Este teste avalia a sua <strong>Memória de Trabalho Visuoespacial</strong> (capacidade de armazenar e processar sequências visuais).
          </p>

          <div className="bg-slate-800/50 p-5 rounded-2xl border border-slate-700 w-full max-w-md text-left space-y-4">
            <h3 className="text-xs font-mono uppercase tracking-wider text-amber-400 font-bold">Como Jogar:</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              1. Algumas estrelas no tabuleiro irão <strong>brilhar</strong> e fazer sons em uma certa ordem.<br />
              2. Preste muita atenção! Assim que elas pararem, <strong className="text-amber-400">clique nas mesmas estrelas na mesma ordem</strong>.<br />
              3. Cada acerto aumenta a dificuldade, acrescentando uma estrela à sequência!
            </p>
          </div>

          <button
            id="start-corsi-btn"
            onClick={startCorsi}
            className="flex items-center space-x-2 bg-amber-500 hover:bg-amber-600 active:scale-95 transition text-slate-900 font-bold py-4 px-8 rounded-2xl cursor-pointer shadow-[0_4px_15px_rgba(245,158,11,0.3)]"
          >
            <Play size={20} fill="currentColor" />
            <span>Iniciar Sequência</span>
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
            className="text-8xl font-display font-extrabold text-amber-400"
          >
            {countdown}
          </motion.div>
          <p className="text-slate-400 text-sm mt-6 uppercase tracking-wider font-mono">Guarde o foco...</p>
        </div>
      )}

      {(gameState === 'flash' || gameState === 'input' || gameState === 'feedback') && (
        <div className="w-full flex flex-col items-center space-y-6">
          {/* Top Info */}
          <div className="w-full flex justify-between items-center bg-slate-800/40 py-3 px-5 rounded-2xl border border-slate-800 text-xs font-mono">
            <span className="text-slate-400">Tamanho da Sequência: <strong className="text-white">{sequenceLength} blocos</strong></span>
            <span className="text-slate-400">Pontos: <strong className="text-amber-400">{score}</strong></span>
          </div>

          {/* Test State Headline Instruction */}
          <div className="text-center font-display font-semibold">
            {gameState === 'flash' && (
              <span className="text-amber-400 flex items-center justify-center space-x-2 animate-pulse text-sm">
                <Sparkles size={16} />
                <span>Observe a sequência das estrelas brilhantes...</span>
              </span>
            )}
            {gameState === 'input' && (
              <span className="text-sky-400 text-sm">
                Sua Vez! Toque nas estrelas na ordem correta: ({userSequence.length}/{currentSequence.length})
              </span>
            )}
            {gameState === 'feedback' && (
              <span>
                {isCorrect ? (
                  <strong className="text-emerald-400 uppercase text-sm font-bold tracking-wider">Sequência Correta! Fantástico!</strong>
                ) : (
                  <strong className="text-red-400 uppercase text-sm font-bold tracking-wider">Ops! Sequência Incorreta</strong>
                )}
              </span>
            )}
          </div>

          {/* 3x3 Block Grid */}
          <div className="grid grid-cols-3 gap-4 w-full max-w-sm aspect-square bg-slate-950/60 p-5 rounded-2xl border border-slate-800/80">
            {Array.from({ length: blockCount }).map((_, idx) => {
              const isFlashed = activeFlashBlock === idx;
              return (
                <button
                  key={idx}
                  onClick={() => handleBlockClick(idx)}
                  disabled={gameState !== 'input'}
                  className={`w-full h-full aspect-square rounded-2xl border cursor-pointer flex items-center justify-center text-4xl select-none transition-all duration-200 ${
                    isFlashed 
                      ? 'bg-amber-400 border-amber-300 scale-105 shadow-[0_0_25px_rgba(245,158,11,0.6)] text-slate-900' 
                      : 'bg-slate-800 border-slate-700 hover:bg-slate-700/60'
                  } ${
                    gameState === 'input' ? 'hover:border-amber-500/40 active:scale-95' : 'cursor-default'
                  }`}
                >
                  {isFlashed ? '★' : '☆'}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {gameState === 'summary' && (
        <div className="flex flex-col items-center text-center space-y-6 w-full">
          <div className="p-4 bg-amber-500/10 rounded-full text-amber-400">
            <CheckCircle2 size={48} />
          </div>
          <h2 className="text-2xl font-display font-bold text-white">Excelente Desempenho!</h2>
          <p className="text-sm text-slate-400">A sua memória visuoespacial de curto prazo foi medida.</p>

          <div className="grid grid-cols-2 gap-4 w-full max-w-md">
            <div className="bg-slate-800/50 p-4 rounded-2xl border border-slate-700 text-left">
              <span className="text-xs text-slate-400 font-mono">Amplitude de Memória (Span)</span>
              <p className="text-xl font-display font-bold text-amber-400">{maxSequenceLength} Blocos</p>
            </div>
            <div className="bg-slate-800/50 p-4 rounded-2xl border border-slate-700 text-left">
              <span className="text-xs text-slate-400 font-mono">Desempenho Geral</span>
              <p className="text-xl font-display font-bold text-emerald-400">
                {maxSequenceLength >= 5 ? 'Superior' : maxSequenceLength >= 4 ? 'Médio Alto' : 'Alerta Clínico'}
              </p>
            </div>
          </div>

          <button
            onClick={finishGame}
            className="w-full max-w-md py-4 bg-amber-500 hover:bg-amber-600 transition text-slate-900 font-bold rounded-2xl cursor-pointer"
          >
            Concluir Sessão de Testes
          </button>
        </div>
      )}

    </div>
  );
}
