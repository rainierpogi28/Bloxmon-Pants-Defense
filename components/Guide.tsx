
import React from 'react';
import { Difficulty } from '../types';

interface GuideProps {
    onPlay: (difficulty: Difficulty) => void;
}

export const Guide: React.FC<GuideProps> = ({ onPlay }) => {
  return (
    <div className="max-w-5xl mx-auto p-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="bg-gray-800/90 border-4 border-yellow-500 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
        {/* Background Decos */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-yellow-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>

        <h2 className="text-4xl md:text-6xl font-black text-center mb-6 text-white pixel-font drop-shadow-[0_4px_0_rgba(0,0,0,1)] relative z-10">
          HOW TO <span className="text-yellow-400">PLAY</span>
        </h2>

        <div className="grid md:grid-cols-2 gap-8 relative z-10 mb-8">
            {/* Main Strategy */}
            <div className="col-span-1 md:col-span-2 bg-black/40 p-6 rounded-2xl border-2 border-white/10">
                <h3 className="text-2xl font-bold text-yellow-400 mb-3 flex items-center gap-2">
                    <span className="text-3xl">🛡️</span> MISSION OBJECTIVE
                </h3>
                <p className="text-lg text-gray-200 leading-relaxed">
                    Strategically place your <strong className="text-white">Bloxmon units</strong> along the path to stop Plankton's robots from reaching the Secret Formula. 
                    Utilize elemental advantages like <span className="text-blue-400 font-bold">Water</span> vs. <span className="text-red-400 font-bold">Fire</span> and combine unit tags for powerful synergies.
                </p>
            </div>

            {/* Collection */}
            <div className="bg-black/40 p-6 rounded-2xl border-2 border-white/10 hover:border-purple-500/50 transition-colors">
                <h3 className="text-xl font-bold text-purple-400 mb-3 flex items-center gap-2">
                     <span className="text-2xl">🃏</span> SUMMON & COLLECT
                </h3>
                <p className="text-gray-300">
                    Summon over 150 unique units from the <strong className="text-white">Bikini Bottom & Poke-verse</strong> crossover. 
                    Collect cards ranging from <span className="text-gray-400 font-bold">Common</span> to <span className="text-red-500 font-black">Mythical</span> like <em>'Squid-Weed'</em> or <em>'Pika-Sponge'</em>.
                </p>
            </div>

            {/* Multiplayer/Features */}
            <div className="bg-black/40 p-6 rounded-2xl border-2 border-white/10 hover:border-green-500/50 transition-colors">
                <h3 className="text-xl font-bold text-green-400 mb-3 flex items-center gap-2">
                    <span className="text-2xl">🌍</span> LIVE FEATURES
                </h3>
                <p className="text-gray-300">
                    Experience smooth physics and multiplayer co-op raids on our advanced custom engine. 
                    Trade cards with friends in the lobby, show off your shiny units, and climb the global leaderboards in real-time.
                </p>
            </div>
        </div>

        <div className="relative z-10 bg-black/50 p-6 rounded-2xl border-2 border-white/20">
            <h3 className="text-2xl font-black text-center text-white mb-4 uppercase tracking-wider">Select Difficulty</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <button 
                    onClick={() => onPlay('EASY')}
                    className="group relative px-6 py-4 bg-green-600 rounded-xl hover:bg-green-500 transition-all hover:-translate-y-1 shadow-lg border-b-4 border-green-800 active:border-b-0 active:translate-y-1 overflow-hidden"
                >
                    <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <div className="text-xl font-black text-white mb-1">EASY</div>
                    <div className="text-xs text-green-100 font-bold">Chill & Fun</div>
                    <div className="text-[10px] text-green-200 mt-1 opacity-80">Enemies: Weak<br/>Rewards: +20%</div>
                </button>

                <button 
                    onClick={() => onPlay('NORMAL')}
                    className="group relative px-6 py-4 bg-blue-600 rounded-xl hover:bg-blue-500 transition-all hover:-translate-y-1 shadow-lg border-b-4 border-blue-800 active:border-b-0 active:translate-y-1 overflow-hidden ring-2 ring-white/20"
                >
                    <div className="absolute top-0 right-0 p-1 bg-yellow-400 text-black text-[9px] font-bold">RECOMMENDED</div>
                    <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <div className="text-xl font-black text-white mb-1">NORMAL</div>
                    <div className="text-xs text-blue-100 font-bold">Strategic</div>
                    <div className="text-[10px] text-blue-200 mt-1 opacity-80">Enemies: Standard<br/>Rewards: Standard</div>
                </button>

                <button 
                    onClick={() => onPlay('HARD')}
                    className="group relative px-6 py-4 bg-red-600 rounded-xl hover:bg-red-500 transition-all hover:-translate-y-1 shadow-lg border-b-4 border-red-800 active:border-b-0 active:translate-y-1 overflow-hidden"
                >
                     <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent"></div>
                    <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <div className="text-xl font-black text-white mb-1">HARD</div>
                    <div className="text-xs text-red-100 font-bold">Dark Souls Mode</div>
                    <div className="text-[10px] text-red-200 mt-1 opacity-80">Enemies: +50% HP<br/>Rewards: -10%</div>
                </button>
            </div>
        </div>
      </div>
    </div>
  );
};
