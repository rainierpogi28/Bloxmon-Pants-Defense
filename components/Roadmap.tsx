import React from 'react';

const steps = [
  { title: "Alpha Launch", desc: "Core Tower Defense mechanics, Wave system", status: "completed" },
  { title: "Crossover Expansion", desc: "Adding 50+ new cards from Bikini Bottom & Kanto", status: "current" },
  { title: "Multiplayer PvP", desc: "Send waves to opponent's blox-base", status: "upcoming" },
  { title: "AI Dungeon Master", desc: "Gemini-powered dynamic waves that adapt to your playstyle", status: "upcoming" },
  { title: "Global Leaderboards", desc: "Compete for the ultimate shiny badge", status: "upcoming" },
];

export const Roadmap: React.FC = () => {
  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h2 className="text-4xl font-black text-center mb-12 text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 via-red-500 to-blue-500 pixel-font">
        ROADMAP
      </h2>
      
      <div className="relative border-l-4 border-gray-700 ml-4 md:ml-10 space-y-12">
        {steps.map((step, idx) => (
          <div key={idx} className="relative pl-8 md:pl-12">
            {/* Dot */}
            <div className={`
              absolute -left-[14px] top-1 w-6 h-6 rounded-full border-4 border-gray-900 
              ${step.status === 'completed' ? 'bg-green-500' : step.status === 'current' ? 'bg-yellow-400 animate-bounce' : 'bg-gray-600'}
            `}></div>
            
            <div className="bg-gray-800 p-6 rounded-lg shadow-xl hover:bg-gray-750 transition-colors border-b-4 border-black">
              <h3 className="text-xl font-bold flex items-center gap-2">
                {step.title}
                {step.status === 'current' && <span className="bg-yellow-500 text-black text-xs px-2 py-1 rounded font-black">NOW</span>}
              </h3>
              <p className="text-gray-400 mt-2">{step.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
