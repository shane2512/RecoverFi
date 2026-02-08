'use client';

import React from 'react';
import Link from 'next/link';

const statsData = [
  { label: 'Guardians', value: '3+', description: 'Set up trusted recovery guardians.' },
  { label: 'Chains', value: '5+', description: 'Support for multiple blockchains.' },
  { label: 'Security', value: 'MPC', description: 'Circle\'s MPC wallet technology.' },
  { label: 'Recovery', value: '24/7', description: 'Guardian-based wallet recovery.' },
];

const Stats: React.FC = () => {
  return (
    <section className="py-60 px-16 bg-white">
      <div className="max-w-7xl mx-auto flex flex-col gap-32">
        <div className="flex flex-col gap-12">
            <div className="flex items-center gap-3">
                <div className="w-2 h-2 bg-[#31D173] rounded-full shadow-[0_0_10px_#31D173]"></div>
                <span className="font-pixel text-[10px] uppercase text-[#8E8E93] tracking-widest">Safe & Secure</span>
            </div>
            <h2 className="font-pixel text-4xl md:text-5xl lg:text-6xl max-w-5xl leading-[1.2] text-black uppercase">
                PROTECT YOUR ASSETS WITH GUARDIAN RECOVERY. START YOUR JOURNEY TODAY.
            </h2>
            <div className="flex gap-4 mt-8">
              <Link href="/recovery/guardian-dashboard">
                <button className="bg-black text-white px-8 py-4 rounded-xl font-pixel text-sm uppercase tracking-wider hover:scale-105 transition-transform shadow-[0_5px_20px_rgba(0,0,0,0.2)]">
                  Guardian Dashboard
                </button>
              </Link>
              <Link href="/recovery/initiate">
                <button className="bg-white border-2 border-black text-black px-8 py-4 rounded-xl font-pixel text-sm uppercase tracking-wider hover:scale-105 transition-transform shadow-[0_5px_20px_rgba(0,0,0,0.1)]">
                  Recover Wallet
                </button>
              </Link>
            </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-20">
          {statsData.map((stat, i) => (
            <div key={i} className="flex flex-col border-t border-black/10 pt-10">
              <span className="font-pixel text-5xl mb-4 text-black">{stat.value}</span>
              <span className="font-pixel text-xs text-[#8E8E93] uppercase mb-8 tracking-widest">{stat.label}</span>
              <p className="font-pixel text-[10px] text-black/40 leading-relaxed uppercase">{stat.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Stats;
