'use client';

import React from 'react';
import Link from 'next/link';

const Header: React.FC = () => {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 px-12 py-8 flex justify-between items-center pointer-events-none">
      <div className="flex items-center gap-3 pointer-events-auto">
        <div className="w-9 h-9 bg-black rounded-xl flex items-center justify-center shadow-[0_0_15px_rgba(0,0,0,0.1)]">
          <div className="w-4 h-4 bg-white rounded-[2px] flex items-center justify-center">
            <div className="w-1 h-1 bg-black rounded-full"></div>
          </div>
        </div>
        <span className="font-pixel text-lg text-black">NovaVault</span>
      </div>
      <div className="flex gap-4 pointer-events-auto">
        <Link href="/wallet">
          <button className="bg-black text-white px-6 py-2.5 rounded-xl font-heavy text-[11px] uppercase tracking-wider hover:opacity-80 transition-opacity shadow-[0_5px_15px_rgba(0,0,0,0.1)]">
            Launch App
          </button>
        </Link>
      </div>
    </header>
  );
};

export default Header;
