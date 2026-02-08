'use client';

import React from 'react';
import { ChevronDown } from 'lucide-react';

interface Token {
  symbol: string;
  name: string;
  balance: string;
  color: string;
}

interface SwapInputProps {
  label: string;
  token: Token | any;
  amount: string;
  usdValue: string;
  onAmountChange?: (val: string) => void;
  showMax?: boolean;
  onMaxClick?: () => void;
  onTokenSelect?: () => void;
}

export const SwapInput: React.FC<SwapInputProps> = ({ 
  label, 
  token, 
  amount, 
  usdValue, 
  onAmountChange, 
  showMax,
  onMaxClick,
  onTokenSelect 
}) => {
  return (
    <div className="bg-white dark:bg-[#1C1C1E] rounded-[32px] p-6 w-full border border-black/5 dark:border-white/5 shadow-sm">
      <div className="flex justify-between items-center mb-4">
        <span className="text-[#8E97A4] text-xs font-black uppercase tracking-widest">{label}</span>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 bg-black/5 dark:bg-black/40 px-3 py-1.5 rounded-full text-[10px] font-black text-[#8E97A4] uppercase tracking-wider">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <rect x="3" y="4" width="18" height="16" rx="2" />
              <path d="M3 10h18" />
            </svg>
            <span>{token.balance} {token.symbol}</span>
          </div>
          {showMax && (
            <button 
              onClick={() => {
                onMaxClick ? onMaxClick() : onAmountChange?.(token.balance);
              }}
              className="bg-black dark:bg-white text-white dark:text-black text-[10px] font-black px-3 py-1.5 rounded-full uppercase tracking-[0.2em] active:scale-90 transition-transform"
            >
              Max
            </button>
          )}
        </div>
      </div>
      
      <div className="flex justify-between items-end">
        <div 
          onClick={onTokenSelect}
          className="flex items-center gap-2 cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 p-1 -ml-1 rounded-xl transition-colors"
        >
          <div className="relative">
            <div 
              className="w-10 h-10 rounded-full flex items-center justify-center text-white font-black text-lg" 
              style={{ backgroundColor: token.color || '#333' }}
            >
              {token.symbol[0]}
            </div>
          </div>
          <span className="text-xl font-black text-black dark:text-white ml-1">{token.symbol}</span>
          <div className="text-black/60 dark:text-white/60">
            <ChevronDown size={16} />
          </div>
        </div>
        
        <div className="text-right">
          <input 
            type="text" 
            value={amount}
            onChange={(e) => onAmountChange?.(e.target.value)}
            className="text-3xl font-black text-black dark:text-white bg-transparent outline-none w-full text-right"
            placeholder="0.00"
          />
          <div className="text-[#8E97A4] text-xs font-black uppercase tracking-widest mt-1">
            ≈ <span className="text-black/80 dark:text-white/80">{usdValue}</span> USD
          </div>
        </div>
      </div>
    </div>
  );
};
