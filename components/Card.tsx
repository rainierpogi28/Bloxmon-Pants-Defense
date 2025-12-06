
import React from 'react';
import { TowerDef, Rarity, CardType } from '../types';

interface CardProps {
  tower: TowerDef;
  onClick: () => void;
  disabled: boolean;
  selected: boolean;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
}

export const Card: React.FC<CardProps> = ({ tower, onClick, disabled, selected, onMouseEnter, onMouseLeave }) => {
  const isPokemon = tower.type === CardType.POKEMON;
  
  // Dynamic styles based on card type
  const outerBorder = isPokemon ? 'border-yellow-500' : 'border-blue-400';
  const cardBg = isPokemon 
    ? 'bg-gradient-to-b from-red-600 to-red-800'
    : 'bg-gradient-to-b from-blue-400 to-blue-600';
    
  const typeIcon = isPokemon ? '🔴' : '🫧';
  
  const rarityColors = {
    [Rarity.COMMON]: 'text-white',
    [Rarity.RARE]: 'text-yellow-300 font-bold',
    [Rarity.LEGENDARY]: 'text-purple-300 font-extrabold animate-pulse'
  };

  return (
    <div
      onClick={!disabled ? onClick : undefined}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className={`
        relative group cursor-pointer transition-all duration-300 transform hover:-translate-y-2 overflow-hidden
        ${selected ? 'scale-105 ring-4 ring-yellow-400 z-10' : ''}
        ${disabled ? 'opacity-60 grayscale cursor-not-allowed' : 'hover:shadow-2xl hover:shadow-yellow-400/20'}
        w-full aspect-[2/3] rounded-xl p-2
        ${cardBg} border-4 ${outerBorder} shadow-xl
      `}
    >
      {/* Shine Effect Container */}
      {!disabled && <div className="shine-effect z-30"></div>}

      {/* Card Header */}
      <div className="flex justify-between items-center mb-1 px-1 relative z-20">
        <span className={`text-xs font-bold uppercase tracking-tighter text-white shadow-black drop-shadow-md`}>
          {tower.rarity}
        </span>
        <div className="flex items-center gap-1 bg-black/40 px-2 py-0.5 rounded-full">
            <span className="text-yellow-400 text-xs font-bold">$</span>
            <span className="text-white text-xs font-mono">{tower.cost}</span>
        </div>
      </div>

      {/* Image Area */}
      <div className={`
        w-full h-[45%] bg-white/10 rounded-lg mb-2 overflow-hidden relative border-2 border-white/20
        flex items-center justify-center backdrop-blur-sm group-hover:bg-white/20 transition-colors z-10
      `}>
          {/* Background decoration */}
          <div className="absolute inset-0 opacity-30 bg-[radial-gradient(circle,_var(--tw-gradient-stops))] from-white to-transparent scale-150"></div>
          
          {tower.image ? (
            <img 
              src={tower.image} 
              alt={tower.name}
              className="w-[90%] h-[90%] object-contain drop-shadow-lg z-10 transition-transform duration-500 group-hover:scale-110"
            />
          ) : (
            <span className="text-4xl select-none animate-bounce drop-shadow-lg">{typeIcon}</span>
          )}
      </div>

      {/* Info Area */}
      <div className="bg-gray-900/90 rounded-lg p-2 h-[40%] flex flex-col justify-between border border-white/10 relative z-20">
        <div>
            <div className="flex justify-between items-center mb-1">
                <h3 className="text-base font-bold text-white truncate leading-tight">{tower.name}</h3>
                <span className="text-xs">{typeIcon}</span>
            </div>
            <p className="text-[10px] text-gray-300 leading-3 line-clamp-2 min-h-[1.5em]">
                {tower.description}
            </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-3 gap-1 mt-1 pt-2 border-t border-gray-700">
            <div className="flex flex-col items-center">
                <span className="text-[9px] text-gray-500 uppercase">DMG</span>
                <span className="text-sm font-mono font-bold text-red-400">{tower.damage}</span>
            </div>
            <div className="flex flex-col items-center border-l border-gray-700">
                <span className="text-[9px] text-gray-500 uppercase">RNG</span>
                <span className="text-sm font-mono font-bold text-blue-400">{tower.range}</span>
            </div>
            <div className="flex flex-col items-center border-l border-gray-700">
                <span className="text-[9px] text-gray-500 uppercase">SPD</span>
                <span className="text-sm font-mono font-bold text-green-400">{tower.speed}</span>
            </div>
        </div>
      </div>

      {/* Selection Indicator */}
      {selected && (
          <div className="absolute -top-3 -right-3 w-8 h-8 bg-yellow-400 rounded-full flex items-center justify-center border-4 border-gray-900 z-30 shadow-lg animate-bounce">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-black" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
          </div>
      )}
    </div>
  );
};
