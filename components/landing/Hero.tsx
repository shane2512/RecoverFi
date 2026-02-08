'use client';

import React from 'react';
import Link from 'next/link';

interface HeroProps {
  scrollY: number;
}

const Hero: React.FC<HeroProps> = ({ scrollY }) => {
  const horizontalScroll = scrollY * 0.5;

  return (
    <section className="relative h-[150vh] flex flex-col items-center justify-start pt-[20vh] overflow-hidden">
      <div 
        className="absolute top-[20%] left-0 whitespace-nowrap text-black/[0.15] pointer-events-none select-none flex flex-col gap-4"
        style={{ transform: `translateX(${-horizontalScroll}px)` }}
      >
        <h1 className="font-pixel text-[12rem] leading-none uppercase font-black">
          BTC ETH SAFE SECURE WALLET
        </h1>
        <h1 className="font-pixel text-[12rem] leading-none uppercase font-black ml-40">
          GUARDIAN RECOVERY + WEB 3 VERSION 1.0
        </h1>
        <h1 className="font-pixel text-[12rem] leading-none uppercase font-black -ml-20">
          MULTI-CHAIN SUPPORT → TRUST
        </h1>
      </div>

      <div className="w-full max-w-7xl px-12 grid grid-cols-1 md:grid-cols-3 gap-24 text-[#8E8E93] mt-auto pb-32 z-10">
        <div className="space-y-2">
          <p className="text-[12px] font-pixel leading-relaxed uppercase tracking-tight">Experience the future of<br/>finance with Web3.</p>
          <p className="text-[12px] font-pixel uppercase tracking-tight">Web3 made easy.</p>
        </div>
        <div className="space-y-2">
          <p className="text-[12px] font-pixel leading-relaxed uppercase tracking-tight">Guardian-based recovery<br/>for your digital assets.</p>
          <p className="text-[12px] font-pixel uppercase tracking-tight">Control of keys.</p>
        </div>
        <div className="text-right flex flex-col gap-4">
          <p className="text-[12px] font-pixel uppercase tracking-widest font-black text-black">Scroll Down</p>
          <Link href="/setup">
            <button className="bg-black text-white px-6 py-3 rounded-xl font-pixel text-[11px] uppercase tracking-wider hover:scale-105 transition-transform shadow-[0_5px_20px_rgba(0,0,0,0.2)]">
              Get Started
            </button>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default Hero;
