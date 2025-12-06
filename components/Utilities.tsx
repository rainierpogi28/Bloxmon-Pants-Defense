import React, { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { getStrategyAdvice, generateRandomLore } from '../services/geminiService';
import { ChatMessage } from '../types';

interface UtilitiesProps {
    waveData: { wave: number, enemiesDefeated: number }[];
}

export const Utilities: React.FC<UtilitiesProps> = ({ waveData }) => {
  const [activeTab, setActiveTab] = useState<'stats' | 'oracle'>('stats');
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [lore, setLore] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const handleAskStrategy = async () => {
    setLoading(true);
    // Mock data for the prompt as we are in the util view, not game view context directly
    // In a real app we'd pass game state here
    const tip = await getStrategyAdvice(waveData.length + 1, 500, ['Pikachu', 'Noob']);
    setChatHistory(prev => [...prev, { role: 'model', text: tip || "Error fetching tip." }]);
    setLoading(false);
  };

  const handleLore = async () => {
      setLoading(true);
      const newLore = await generateRandomLore();
      setLore(newLore || '');
      setLoading(false);
  };

  return (
    <div className="max-w-5xl mx-auto p-6">
      <div className="flex gap-4 mb-8 justify-center">
        <button 
          onClick={() => setActiveTab('stats')}
          className={`px-6 py-3 rounded-lg font-bold transition-all ${activeTab === 'stats' ? 'bg-blue-600 text-white scale-105' : 'bg-gray-700 text-gray-300'}`}
        >
          Performance Stats
        </button>
        <button 
          onClick={() => setActiveTab('oracle')}
          className={`px-6 py-3 rounded-lg font-bold transition-all ${activeTab === 'oracle' ? 'bg-purple-600 text-white scale-105' : 'bg-gray-700 text-gray-300'}`}
        >
          AI Oracle
        </button>
      </div>

      {activeTab === 'stats' ? (
        <div className="bg-gray-800 p-6 rounded-xl shadow-2xl border border-gray-700">
          <h3 className="text-2xl mb-6 font-bold text-center">Wave Performance</h3>
          <div className="h-[400px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={waveData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#444" />
                <XAxis dataKey="wave" label={{ value: 'Wave', position: 'insideBottom', offset: -5 }} />
                <YAxis label={{ value: 'Enemies Defeated', angle: -90, position: 'insideLeft' }} />
                <Tooltip 
                    contentStyle={{ backgroundColor: '#333', border: 'none', borderRadius: '8px' }}
                    itemStyle={{ color: '#fff' }}
                />
                <Line type="monotone" dataKey="enemiesDefeated" stroke="#8884d8" strokeWidth={3} dot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 text-center text-gray-400">
             * Data visualizes your progress through the waves in the current session.
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-700 flex flex-col h-[500px]">
                <h3 className="text-xl font-bold mb-4 text-purple-400">Ask the Oracle</h3>
                <div className="flex-1 overflow-y-auto space-y-4 mb-4 bg-gray-900/50 p-4 rounded">
                    {chatHistory.length === 0 && <p className="text-gray-500 italic">Ask for advice...</p>}
                    {chatHistory.map((msg, i) => (
                        <div key={i} className={`p-3 rounded-lg ${msg.role === 'user' ? 'bg-blue-900 ml-auto' : 'bg-purple-900 mr-auto'} max-w-[80%]`}>
                            {msg.text}
                        </div>
                    ))}
                     {loading && <div className="text-xs animate-pulse text-gray-400">Consulting the stars...</div>}
                </div>
                <div className="grid grid-cols-1 gap-2">
                    <button 
                        onClick={handleAskStrategy}
                        disabled={loading}
                        className="bg-purple-600 hover:bg-purple-500 py-3 rounded font-bold disabled:opacity-50"
                    >
                        Get Strategic Advice
                    </button>
                </div>
            </div>

            <div className="bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-700 flex flex-col justify-center items-center text-center">
                 <h3 className="text-xl font-bold mb-4 text-yellow-400">Lore Generator</h3>
                 <div className="mb-6 min-h-[100px] flex items-center justify-center p-4 bg-black/30 rounded w-full border border-dashed border-gray-600">
                     {lore ? <p className="text-lg italic">"{lore}"</p> : <p className="text-gray-500">No lore generated yet.</p>}
                 </div>
                 <button 
                    onClick={handleLore}
                    disabled={loading}
                    className="bg-yellow-600 hover:bg-yellow-500 text-white px-8 py-3 rounded-lg font-bold shadow-lg transform hover:-translate-y-1 transition disabled:opacity-50"
                >
                    Generate Random Fact
                </button>
            </div>
        </div>
      )}
    </div>
  );
};
