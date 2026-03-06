import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Users, Trophy, ChevronRight, RotateCcw, X, Play, Timer } from 'lucide-react';
import { GAME_DATA } from './constants';
import { GamePhase, Team, RoundType } from './types';

export default function App() {
  // Game State
  const [phase, setPhase] = useState<GamePhase>('START');
  const [team1, setTeam1] = useState<Team>({ name: 'Команда 1', score: 0, strikes: 0 });
  const [team2, setTeam2] = useState<Team>({ name: 'Команда 2', score: 0, strikes: 0 });
  const [currentRoundIdx, setCurrentRoundIdx] = useState(0);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [bank, setBank] = useState(0);
  const [openedAnswers, setOpenedAnswers] = useState<boolean[]>(new Array(6).fill(false));
  const [activeTeam, setActiveTeam] = useState<1 | 2 | null>(null);
  const [isStealPhase, setIsStealPhase] = useState(false);
  const [bigGameAnswers, setBigGameAnswers] = useState<string[]>(new Array(5).fill(''));
  const [bigGameScores, setBigGameScores] = useState<number[]>(new Array(5).fill(0));
  const [bigGameTimer, setBigGameTimer] = useState(30);
  const [isTimerRunning, setIsTimerRunning] = useState(false);

  const currentRoundData = GAME_DATA[currentRoundIdx];
  const currentQuestion = currentRoundData?.questions[currentQuestionIdx];
  const roundMultiplier = currentRoundIdx === 0 ? 1 : currentRoundIdx === 1 ? 2 : currentRoundIdx === 2 ? 3 : 1;

  // Audio effects (simulated with console for now, or could add real ones)
  const playSound = (type: 'correct' | 'wrong' | 'win') => {
    console.log(`Sound: ${type}`);
  };

  // Timer for Big Game
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isTimerRunning && bigGameTimer > 0) {
      interval = setInterval(() => {
        setBigGameTimer((prev) => prev - 1);
      }, 1000);
    } else if (bigGameTimer === 0) {
      setIsTimerRunning(false);
      playSound('wrong');
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, bigGameTimer]);

  const handleStartGame = () => {
    setPhase('PLAYING');
  };

  const handleOpenAnswer = (idx: number) => {
    if (openedAnswers[idx]) return;
    
    const newOpened = [...openedAnswers];
    newOpened[idx] = true;
    setOpenedAnswers(newOpened);
    
    const score = currentQuestion.answers[idx].score * roundMultiplier;
    setBank((prev) => prev + score);
    playSound('correct');
  };

  const handleStrike = (teamNum: 1 | 2) => {
    const setTeam = teamNum === 1 ? setTeam1 : setTeam2;
    const team = teamNum === 1 ? team1 : team2;

    if (team.strikes < 3) {
      setTeam((prev) => ({ ...prev, strikes: prev.strikes + 1 }));
      playSound('wrong');
      
      // Auto transition to steal phase if 3 strikes
      if (team.strikes === 2) {
        setIsStealPhase(true);
      }
    }
  };

  const handleAwardBank = (teamNum: 1 | 2, isBonus: boolean = false) => {
    const setTeam = teamNum === 1 ? setTeam1 : setTeam2;
    const amount = isBonus ? 150 : bank;
    setTeam((prev) => ({ ...prev, score: prev.score + amount }));
    setBank(0);
    playSound('win');
  };

  const handleResetGame = () => {
    if (confirm('Вы уверены, что хотите сбросить игру?')) {
      window.location.reload();
    }
  };

  const handleResetStrikes = () => {
    setTeam1((prev) => ({ ...prev, strikes: 0 }));
    setTeam2((prev) => ({ ...prev, strikes: 0 }));
    setIsStealPhase(false);
  };

  const handleNextQuestion = () => {
    if (currentQuestionIdx < currentRoundData.questions.length - 1) {
      setCurrentQuestionIdx((prev) => prev + 1);
      setOpenedAnswers(new Array(6).fill(false));
      setBank(0);
      handleResetStrikes();
      setActiveTeam(null);
    } else {
      handleNextRound();
    }
  };

  const handleNextRound = () => {
    if (currentRoundIdx < GAME_DATA.length - 1) {
      const nextIdx = currentRoundIdx + 1;
      setCurrentRoundIdx(nextIdx);
      setCurrentQuestionIdx(0);
      setOpenedAnswers(new Array(6).fill(false));
      setBank(0);
      handleResetStrikes();
      setActiveTeam(null);
      
      if (GAME_DATA[nextIdx].round.includes('Большая игра')) {
        setPhase('BIG_GAME');
      }
    } else {
      setPhase('END');
    }
  };

  const handleBigGameSubmit = (qIdx: number, text: string) => {
    const newAnswers = [...bigGameAnswers];
    newAnswers[qIdx] = text;
    setBigGameAnswers(newAnswers);

    // Find score
    const answer = currentRoundData.questions[qIdx].answers.find(
      a => a.text.toLowerCase().trim() === text.toLowerCase().trim()
    );
    const score = answer ? answer.score : 0;
    const newScores = [...bigGameScores];
    newScores[qIdx] = score;
    setBigGameScores(newScores);
  };

  if (phase === 'START') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-950 via-purple-900 to-indigo-950 flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-2xl w-full bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-8 shadow-2xl text-center"
        >
          <h1 className="text-6xl font-black text-white mb-2 tracking-tighter uppercase italic">
            Сто к Одному
          </h1>
          <p className="text-emerald-400 font-bold text-xl mb-8 uppercase tracking-widest">
            Спецвыпуск: 8 Марта
          </p>

          <div className="space-y-6 mb-10">
            <div className="flex flex-col gap-2 text-left">
              <label className="text-white/60 text-xs font-bold uppercase tracking-wider ml-2">Название первой команды</label>
              <input 
                type="text" 
                value={team1.name}
                onChange={(e) => setTeam1({ ...team1, name: e.target.value })}
                className="w-full bg-red-500/20 border border-red-500/30 rounded-2xl px-6 py-4 text-white font-bold focus:outline-none focus:ring-2 ring-red-500/50 transition-all"
                placeholder="Команда 1"
              />
            </div>
            <div className="flex flex-col gap-2 text-left">
              <label className="text-white/60 text-xs font-bold uppercase tracking-wider ml-2">Название второй команды</label>
              <input 
                type="text" 
                value={team2.name}
                onChange={(e) => setTeam2({ ...team2, name: e.target.value })}
                className="w-full bg-blue-500/20 border border-blue-500/30 rounded-2xl px-6 py-4 text-white font-bold focus:outline-none focus:ring-2 ring-blue-500/50 transition-all"
                placeholder="Команда 2"
              />
            </div>
          </div>

          <button 
            onClick={handleStartGame}
            className="group relative inline-flex items-center justify-center px-12 py-5 font-black text-white transition-all duration-200 bg-emerald-600 rounded-full hover:bg-emerald-500 active:scale-95 shadow-lg shadow-emerald-900/40"
          >
            <Play className="mr-2 h-6 w-6 fill-current" />
            НАЧАТЬ ИГРУ
          </button>
        </motion.div>
      </div>
    );
  }

  if (phase === 'END') {
    const winner = team1.score > team2.score ? team1 : team2;
    return (
      <div className="min-h-screen bg-indigo-950 flex items-center justify-center p-4">
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="max-w-lg w-full bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-12 text-center shadow-2xl"
        >
          <Trophy className="w-24 h-24 text-yellow-400 mx-auto mb-6" />
          <h2 className="text-4xl font-black text-white mb-2 uppercase italic">Игра окончена!</h2>
          <p className="text-white/60 mb-8">Результаты праздничного выпуска</p>
          
          <div className="space-y-4 mb-10">
            <div className={`p-6 rounded-2xl border ${team1.score > team2.score ? 'bg-emerald-500/20 border-emerald-500/50' : 'bg-white/5 border-white/10'}`}>
              <p className="text-white font-bold text-xl">{team1.name}</p>
              <p className="text-3xl font-black text-white">{team1.score}</p>
            </div>
            <div className={`p-6 rounded-2xl border ${team2.score > team1.score ? 'bg-emerald-500/20 border-emerald-500/50' : 'bg-white/5 border-white/10'}`}>
              <p className="text-white font-bold text-xl">{team2.name}</p>
              <p className="text-3xl font-black text-white">{team2.score}</p>
            </div>
          </div>

          <button 
            onClick={() => window.location.reload()}
            className="w-full py-4 bg-white text-indigo-950 font-black rounded-2xl hover:bg-white/90 transition-all flex items-center justify-center"
          >
            <RotateCcw className="mr-2 h-5 w-5" />
            НОВАЯ ИГРА
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white font-sans selection:bg-emerald-500/30">
      {/* Header Info */}
      <div className="bg-black/40 border-b border-white/5 p-4 sticky top-0 z-50 backdrop-blur-md">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Team 1 */}
          <div className={`flex items-center gap-4 p-3 rounded-2xl transition-all ${activeTeam === 1 ? 'bg-red-500/20 ring-2 ring-red-500/50' : 'bg-white/5'}`}>
            <div className="w-12 h-12 bg-red-600 rounded-xl flex items-center justify-center shadow-lg shadow-red-900/40">
              <Users className="text-white h-6 w-6" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-white/40 uppercase tracking-widest">{team1.name}</h3>
              <div className="flex items-center gap-2">
                <input 
                  type="number" 
                  value={team1.score}
                  onChange={(e) => setTeam1({ ...team1, score: parseInt(e.target.value) || 0 })}
                  className="w-20 bg-transparent border-b border-white/10 text-2xl font-black leading-none focus:outline-none focus:border-red-500 transition-all"
                />
              </div>
              <div className="flex gap-1 mt-1">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className={`w-3 h-3 rounded-full border border-red-500/30 ${i < team1.strikes ? 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]' : 'bg-transparent'}`} />
                ))}
              </div>
            </div>
          </div>

          {/* Round Indicator */}
          <div className="text-center">
            <div className="bg-emerald-500/10 border border-emerald-500/20 px-6 py-2 rounded-full mb-1">
              <span className="text-emerald-400 text-xs font-black uppercase tracking-[0.2em]">
                {currentRoundData.round}
              </span>
            </div>
            <p className="text-white/40 text-[10px] font-bold uppercase tracking-widest">
              Вопрос {currentQuestionIdx + 1} из {currentRoundData.questions.length}
            </p>
          </div>

          {/* Team 2 */}
          <div className={`flex items-center gap-4 p-3 rounded-2xl transition-all ${activeTeam === 2 ? 'bg-blue-500/20 ring-2 ring-blue-500/50' : 'bg-white/5'}`}>
            <div className="text-right">
              <h3 className="text-xs font-bold text-white/40 uppercase tracking-widest">{team2.name}</h3>
              <div className="flex items-center gap-2 justify-end">
                <input 
                  type="number" 
                  value={team2.score}
                  onChange={(e) => setTeam2({ ...team2, score: parseInt(e.target.value) || 0 })}
                  className="w-20 bg-transparent border-b border-white/10 text-2xl font-black leading-none focus:outline-none focus:border-blue-500 transition-all text-right"
                />
              </div>
              <div className="flex gap-1 mt-1 justify-end">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className={`w-3 h-3 rounded-full border border-blue-500/30 ${i < team2.strikes ? 'bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)]' : 'bg-transparent'}`} />
                ))}
              </div>
            </div>
            <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-900/40">
              <Users className="text-white h-6 w-6" />
            </div>
          </div>
        </div>
      </div>

      <main className="max-w-5xl mx-auto p-6 pb-32">
        {phase === 'PLAYING' ? (
          <div className="space-y-8">
            {/* Question Display */}
            <div className="text-center space-y-4">
              <h2 className="text-3xl md:text-4xl font-black tracking-tight leading-tight max-w-3xl mx-auto italic">
                «{currentQuestion.text}»
              </h2>
              <div className="inline-flex items-center gap-3 bg-yellow-500/10 border border-yellow-500/20 px-8 py-3 rounded-2xl relative group">
                <span className="text-yellow-500 text-xs font-bold uppercase tracking-widest">Накоплено на табло</span>
                <div className="flex items-center gap-3">
                  <input 
                    type="number" 
                    value={bank}
                    onChange={(e) => setBank(parseInt(e.target.value) || 0)}
                    className="w-24 bg-transparent border-b border-yellow-500/20 text-3xl font-black text-yellow-400 tabular-nums focus:outline-none focus:border-yellow-500 transition-all text-center"
                  />
                </div>
              </div>
            </div>

            {/* The Board */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {currentQuestion.answers.map((answer, idx) => (
                <motion.button
                  key={idx}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleOpenAnswer(idx)}
                  className={`relative h-20 rounded-2xl border-2 transition-all overflow-hidden flex items-center px-6 ${
                    openedAnswers[idx] 
                      ? 'bg-indigo-600 border-indigo-400 shadow-lg shadow-indigo-900/20' 
                      : 'bg-slate-900 border-yellow-500/30 hover:border-yellow-500/60'
                  }`}
                >
                  <span className="absolute left-0 top-0 bottom-0 w-12 bg-yellow-500/10 flex items-center justify-center font-black text-yellow-500/50 border-r border-yellow-500/20">
                    {idx + 1}
                  </span>
                  
                  <div className="flex-1 ml-10 flex justify-between items-center">
                    <AnimatePresence mode="wait">
                      {openedAnswers[idx] ? (
                        <motion.span 
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          className="text-xl font-bold uppercase tracking-tight"
                        >
                          {answer.text}
                        </motion.span>
                      ) : (
                        <span className="text-white/10 font-black text-2xl">••••••••</span>
                      )}
                    </AnimatePresence>
                    
                    {openedAnswers[idx] && (
                      <motion.span 
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="bg-yellow-400 text-indigo-950 px-3 py-1 rounded-lg font-black text-lg tabular-nums"
                      >
                        {answer.score * roundMultiplier}
                      </motion.span>
                    )}
                  </div>
                </motion.button>
              ))}
            </div>

            {/* Steal Alert */}
            {isStealPhase && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-orange-500/20 border border-orange-500/50 p-6 rounded-3xl text-center"
              >
                <p className="text-orange-400 font-black text-xl uppercase italic">Переход хода!</p>
                <p className="text-white/80">Команда-соперник отвечает 1 раз для кражи фонда</p>
              </motion.div>
            )}
          </div>
        ) : (
          /* Big Game UI */
          <div className="space-y-8">
            <div className="text-center space-y-6">
              <h2 className="text-4xl font-black italic uppercase tracking-tighter">Большая Игра</h2>
              
              <div className="flex items-center justify-center gap-8">
                <div className="bg-slate-900 border border-white/10 p-6 rounded-3xl flex flex-col items-center">
                  <Timer className="w-8 h-8 text-emerald-400 mb-2" />
                  <span className={`text-5xl font-black tabular-nums ${bigGameTimer < 10 ? 'text-red-500 animate-pulse' : 'text-white'}`}>
                    {bigGameTimer}
                  </span>
                </div>
                
                <div className="bg-slate-900 border border-white/10 p-6 rounded-3xl flex flex-col items-center">
                  <Trophy className="w-8 h-8 text-yellow-400 mb-2" />
                  <span className="text-5xl font-black tabular-nums text-white">
                    {bigGameScores.reduce((a, b) => a + b, 0)}
                  </span>
                  <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest mt-1">Цель: 200</span>
                </div>
              </div>

              {!isTimerRunning && bigGameTimer === 30 && (
                <button 
                  onClick={() => setIsTimerRunning(true)}
                  className="px-8 py-4 bg-emerald-600 rounded-2xl font-black hover:bg-emerald-500 transition-all"
                >
                  ЗАПУСТИТЬ ТАЙМЕР
                </button>
              )}
            </div>

            <div className="space-y-4">
              {currentRoundData.questions.map((q, i) => (
                <div key={i} className="bg-white/5 border border-white/10 p-6 rounded-2xl flex flex-col md:flex-row gap-4 items-center">
                  <p className="flex-1 font-bold text-white/80 italic">«{q.text}»</p>
                  <div className="flex gap-2 w-full md:w-auto">
                    <input 
                      type="text"
                      className="flex-1 md:w-64 bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-white font-bold focus:outline-none focus:ring-2 ring-emerald-500/50"
                      placeholder="Ваш ответ..."
                      value={bigGameAnswers[i]}
                      onChange={(e) => handleBigGameSubmit(i, e.target.value)}
                    />
                    <div className="w-16 h-10 bg-emerald-500/20 border border-emerald-500/40 rounded-xl flex items-center justify-center font-black text-emerald-400">
                      {bigGameScores[i]}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Host Controls Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-slate-900/80 backdrop-blur-xl border-t border-white/10 p-4 z-50">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-center gap-4">
          <div className="flex gap-2">
            <button 
              onClick={() => handleStrike(1)}
              className="px-4 py-3 bg-red-600 rounded-xl font-black text-xs hover:bg-red-500 transition-all flex items-center"
            >
              <X className="mr-1 h-4 w-4" /> ПРОМАХ К1
            </button>
            <button 
              onClick={() => handleStrike(2)}
              className="px-4 py-3 bg-blue-600 rounded-xl font-black text-xs hover:bg-blue-500 transition-all flex items-center"
            >
              <X className="mr-1 h-4 w-4" /> ПРОМАХ К2
            </button>
          </div>

          <div className="h-8 w-px bg-white/10 mx-2 hidden md:block" />

          <div className="flex gap-2">
            <button 
              onClick={() => handleAwardBank(1)}
              className="px-4 py-3 bg-emerald-600 rounded-xl font-black text-xs hover:bg-emerald-500 transition-all"
            >
              ФОНД → К1
            </button>
            {currentRoundData.round.includes('наоборот') && (
              <button 
                onClick={() => handleAwardBank(1, true)}
                className="px-4 py-3 bg-purple-600 rounded-xl font-black text-xs hover:bg-purple-500 transition-all"
              >
                БОНУС К1
              </button>
            )}
            <button 
              onClick={() => handleAwardBank(2)}
              className="px-4 py-3 bg-emerald-600 rounded-xl font-black text-xs hover:bg-emerald-500 transition-all"
            >
              ФОНД → К2
            </button>
            {currentRoundData.round.includes('наоборот') && (
              <button 
                onClick={() => handleAwardBank(2, true)}
                className="px-4 py-3 bg-purple-600 rounded-xl font-black text-xs hover:bg-purple-500 transition-all"
              >
                БОНУС К2
              </button>
            )}
          </div>

          <div className="h-8 w-px bg-white/10 mx-2 hidden md:block" />

          <div className="flex gap-2">
            <button 
              onClick={handleResetStrikes}
              className="px-4 py-3 bg-white/5 border border-white/10 rounded-xl font-black text-xs hover:bg-white/10 transition-all"
            >
              СБРОС ПРОМАХОВ
            </button>
            <button 
              onClick={handleNextQuestion}
              className="px-4 py-3 bg-yellow-500 text-indigo-950 rounded-xl font-black text-xs hover:bg-yellow-400 transition-all flex items-center"
            >
              СЛЕД. ВОПРОС <ChevronRight className="ml-1 h-4 w-4" />
            </button>
            <button 
              onClick={handleResetGame}
              className="px-4 py-3 bg-red-900/40 text-red-400 border border-red-500/20 rounded-xl font-black text-xs hover:bg-red-900/60 transition-all"
            >
              СБРОС ИГРЫ
            </button>
          </div>

          <div className="flex items-center gap-2 ml-4">
            <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Ход:</span>
            <div className="flex gap-2">
              <button 
                onClick={() => setActiveTeam(1)}
                className={`w-8 h-8 rounded-lg flex items-center justify-center font-black transition-all ${activeTeam === 1 ? 'bg-red-500 text-white shadow-lg shadow-red-500/50' : 'bg-white/5 text-white/40'}`}
              >
                1
              </button>
              <button 
                onClick={() => setActiveTeam(2)}
                className={`w-8 h-8 rounded-lg flex items-center justify-center font-black transition-all ${activeTeam === 2 ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/50' : 'bg-white/5 text-white/40'}`}
              >
                2
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
