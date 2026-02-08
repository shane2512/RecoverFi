'use client';

import React from 'react';

interface Token {
  symbol: string;
  name: string;
  balance: string;
  usdValue: string;
  change: string;
  isPositive: boolean;
  color: string;
}

interface AssetCardProps {
  token: Token;
  onClick?: () => void;
}

export const AssetCard: React.FC<AssetCardProps> = ({ token, onClick }) => {
  return (
    <div 
      onClick={onClick}
      className="bg-white dark:bg-[#1C1C1E] rounded-[28px] p-4 md:p-5 flex items-center justify-between shadow-sm mb-3 group hover:scale-[1.01] transition-all cursor-pointer border border-black/5 dark:border-white/5 hover:border-black/10 dark:hover:border-white/10 active:scale-95"
    >
      <div className="flex items-center gap-4">
        <div 
          className="w-12 h-12 md:w-14 md:h-14 rounded-full flex items-center justify-center text-white font-black text-xl md:text-2xl shadow-inner" 
          style={{ backgroundColor: token.color }}
        >
          {token.symbol[0]}
        </div>
        <div>
          <h3 className="text-black dark:text-white font-black text-base md:text-lg leading-tight tracking-tight">
            {token.name}
          </h3>
          <p className="text-[#8E97A4] text-xs md:text-sm font-bold uppercase tracking-wide">
            {token.balance} {token.symbol}
          </p>
        </div>
      </div>
      <div className="text-right">
        <h3 className="text-black dark:text-white font-black text-base md:text-lg leading-tight tracking-tight">
          ${token.usdValue}
        </h3>
        <p className={`text-xs md:text-sm font-black flex items-center justify-end gap-1 ${token.isPositive ? 'text-green-500' : 'text-red-500'}`}>
          <span className="text-[10px]">{token.isPositive ? '▲' : '▼'}</span> {token.change}%
        </p>
      </div>
    </div>
  );
};
