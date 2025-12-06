
import React, { useState, useEffect } from 'react';
import { GameBoard } from './components/GameBoard';
import { Card } from './components/Card';
import { Guide } from './components/Guide';
import { TOWERS } from './constants';
import { Difficulty } from './types';

export default function App() {
  const [view, setView] = useState<'game' | 'guide'>('game');
  
  // Game State
  const [difficulty, setDifficulty] = useState<Difficulty>('NORMAL');
  const [money, setMoney] = useState(100);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [lives, setLives] = useState(20);
  const [wave, setWave] = useState(1);
  const [selectedTower, setSelectedTower] = useState<string | null>(null);
  const [hoveredTowerId, setHoveredTowerId] = useState<string | null>(null);
  const [gameState, setGameState] = useState<'playing' | 'paused' | 'gameover' | 'victory'>('playing');
  const [waveStats, setWaveStats] = useState<{ wave: number, enemiesDefeated: number }[]>([]);
  const [gameKey, setGameKey] = useState(0); // Used to force remount of GameBoard

  // Load High Score
  useEffect(() => {
    const stored = localStorage.getItem('bloxmon_highscore');
    if (stored) setHighScore(parseInt(stored));
  }, []);

  // Update High Score
  useEffect(() => {
    if (score > highScore) {
        setHighScore(score);
        localStorage.setItem('bloxmon_highscore', score.toString());
    }
  }, [score, highScore]);

  const handleStartGame = (selectedDifficulty: Difficulty) => {
      setDifficulty(selectedDifficulty);
      
      // Reset game state for fresh start
      setMoney(selectedDifficulty === 'EASY' ? 150 : 100); 
      setLives(selectedDifficulty === 'EASY' ? 30 : 20); 
      setWave(1);
      setScore(0);
      setGameState('playing');
      setWaveStats([]);
      setSelectedTower(null);
      setHoveredTowerId(null);
      setView('game');
      setGameKey(prev => prev + 1); 
  };

  const handleRestart = () => {
      handleStartGame(difficulty);
  };

  const handleRecordStat = (killed: number) => {
    setWaveStats(prev => {
        const currentWaveStat = prev.find(p => p.wave === wave);
        if (currentWaveStat) {
            return prev.map(p => p.wave === wave ? { ...p, enemiesDefeated: p.enemiesDefeated + killed } : p);
        } else {
            return [...prev, { wave, enemiesDefeated: killed }];
        }
    });
  };

  const togglePause = () => {
      if (gameState === 'playing') setGameState('paused');
      else if (gameState === 'paused') setGameState('playing');
  };

  return (
    <div className="min-h-screen roblox-studs flex flex-col">
      {/* Header */}
      <header className="bg-gray-900 border-b-4 border-black p-4 sticky top-0 z-[200] shadow-xl">
        <div className="max-w-[1600px] mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 bg-yellow-400 rounded-lg border-2 border-white flex items-center justify-center text-black font-bold text-2xl shadow-[4px_4px_0_rgba(0,0,0,1)]">B</div>
             <div className="hidden md:block">
                 <h1 className="text-2xl font-bold tracking-tight text-white pixel-font leading-none">
                   BLOX<span className="text-yellow-400">MON</span>
                 </h1>
                 <div className="text-[10px] text-gray-400 font-mono tracking-widest uppercase">Competitive Defense</div>
             </div>
          </div>
          
          <nav className="flex gap-4 items-center">
            {view === 'game' && (
                <div className="hidden lg:flex items-center gap-6 mr-4 bg-black/30 px-4 py-2 rounded-lg border border-white/10">
                    <div className="text-right">
                        <div className="text-[9px] text-gray-400 uppercase tracking-widest">High Score</div>
                        <div className="text-sm font-black text-purple-400 font-mono">{highScore.toLocaleString()}</div>
                    </div>
                    <div className="h-8 w-px bg-gray-700"></div>
                    <div className="text-right">
                        <div className="text-[9px] text-gray-400 uppercase tracking-widest">Current</div>
                        <div className="text-xl font-black text-yellow-400 font-mono">{score.toLocaleString()}</div>
                    </div>
                </div>
            )}
            
            <button
                onClick={() => setView('guide')}
                className={`
                  px-4 py-2 rounded-lg font-bold uppercase tracking-wider text-sm transition-all border-b-4
                  ${view === 'guide' 
                    ? 'bg-blue-600 border-blue-800 text-white translate-y-0.5' 
                    : 'bg-gray-700 border-gray-900 text-gray-300 hover:bg-gray-600 hover:-translate-y-0.5'}
                `}
              >
                GUIDE / NEW GAME
            </button>
             
             {view === 'game' && (
                 <button
                    onClick={() => setView('game')} 
                    className="px-4 py-2 rounded-lg font-bold uppercase tracking-wider text-sm transition-all border-b-4 bg-blue-600 border-blue-800 text-white translate-y-0.5"
                 >
                    GAME
                 </button>
             )}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow p-4 md:p-8 overflow-hidden">
        {view === 'game' && (
          <div className="max-w-[1600px] mx-auto flex flex-col lg:flex-row gap-8 h-full">
            
            {/* Game Area */}
            <div className="flex-1 flex flex-col items-center">
              {/* Status Bar */}
              <div className="w-full max-w-3xl bg-gray-800 rounded-xl p-3 md:p-4 mb-6 flex justify-between items-center border-4 border-gray-700 shadow-lg relative overflow-hidden px-4 md:px-8">
                <div className="text-center z-10">
                  <span className="block text-[10px] md:text-xs text-gray-400 uppercase font-bold tracking-wider">Health</span>
                  <span className="text-xl md:text-3xl font-black text-red-500 drop-shadow-md">♥ {lives}</span>
                </div>
                
                <div className="flex flex-col items-center z-20 mx-2">
                    <button 
                        onClick={togglePause}
                        disabled={gameState === 'gameover' || gameState === 'victory'}
                        className={`
                            w-12 h-12 md:w-14 md:h-14 rounded-full flex items-center justify-center border-4 shadow-xl transition-all hover:scale-105 active:scale-95
                            ${gameState === 'paused' 
                                ? 'bg-green-500 border-green-600 text-white animate-pulse' 
                                : 'bg-yellow-400 border-yellow-600 text-black hover:bg-yellow-300'}
                            ${(gameState === 'gameover' || gameState === 'victory') ? 'opacity-50 grayscale cursor-not-allowed' : ''}
                        `}
                        title={gameState === 'paused' ? "Resume Game" : "Pause Game"}
                    >
                        <span className="text-lg md:text-xl font-black">{gameState === 'paused' ? '▶' : 'II'}</span>
                    </button>
                    <span className="text-[9px] font-bold text-gray-400 mt-1 uppercase tracking-wider hidden md:block">{gameState === 'paused' ? 'RESUME' : 'PAUSE'}</span>
                </div>

                <div className="text-center z-10">
                   <span className="block text-[10px] md:text-xs text-gray-400 uppercase font-bold tracking-wider">Wave</span>
                   <span className="text-xl md:text-3xl font-black text-white drop-shadow-md">{wave}</span>
                </div>
                <div className="text-center z-10">
                   <span className="block text-[10px] md:text-xs text-gray-400 uppercase font-bold tracking-wider">Cash</span>
                   <span className="text-xl md:text-3xl font-black text-green-400 drop-shadow-md">$ {money}</span>
                </div>
                {/* Background Decor */}
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-red-500 via-white to-green-500 opacity-50"></div>
              </div>

              {/* Canvas */}
              <div className="overflow-auto max-w-full rounded-xl border-4 border-black bg-black shadow-2xl">
                 <GameBoard 
                   key={gameKey} // Force remount on new game
                   money={money} setMoney={setMoney}
                   lives={lives} setLives={setLives}
                   wave={wave} setWave={setWave}
                   score={score} setScore={setScore}
                   selectedTowerId={selectedTower}
                   hoveredTowerId={hoveredTowerId}
                   difficulty={difficulty}
                   onClearSelection={() => setSelectedTower(null)}
                   onRecordStat={handleRecordStat}
                   gameState={gameState} setGameState={setGameState}
                   onRestart={handleRestart}
                 />
              </div>
            </div>

            {/* Deck / Hand */}
            <div className="lg:w-80 flex-shrink-0 bg-gray-900/90 p-4 rounded-xl border-2 border-gray-700 backdrop-blur-sm h-fit shadow-2xl">
               <div className="flex justify-between items-center mb-3 border-b border-gray-600 pb-2">
                 <h2 className="text-base font-bold text-white">UNIT DECK</h2>
                 <span className="text-xs bg-gray-700 text-gray-300 px-2 py-0.5 rounded-full">{TOWERS.length} Cards</span>
               </div>
               
               <div className="grid grid-cols-2 gap-3">
                 {TOWERS.map(tower => (
                   <Card 
                     key={tower.id}
                     tower={tower}
                     selected={selectedTower === tower.id}
                     disabled={money < tower.cost}
                     onClick={() => setSelectedTower(tower.id === selectedTower ? null : tower.id)}
                     onMouseEnter={() => setHoveredTowerId(tower.id)}
                     onMouseLeave={() => setHoveredTowerId(null)}
                   />
                 ))}
               </div>
               
               <div className="mt-4 bg-gradient-to-r from-blue-900/40 to-purple-900/40 p-3 rounded-lg text-xs text-blue-200 border border-blue-500/20 leading-tight">
                 <p className="font-bold mb-1 text-yellow-400 uppercase tracking-wider">PRO TIPS:</p>
                 <ul className="list-disc pl-3 space-y-1 text-gray-300">
                    <li>Build <strong>Combo</strong> for higher scores!</li>
                    <li>Save cash for <strong>10% Interest</strong> after waves.</li>
                    <li>Synergize tags for huge buffs.</li>
                 </ul>
               </div>
            </div>
          </div>
        )}

        {view === 'guide' && <Guide onPlay={handleStartGame} />}
      </main>
      
      <footer className="bg-black text-center p-4 text-gray-600 text-sm border-t border-gray-900">
         BloxMonPants Defense © 2024 - Competitive Edition
      </footer>
    </div>
  );
}
