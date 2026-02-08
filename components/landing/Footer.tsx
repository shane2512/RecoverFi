'use client';

import React from 'react';
import { Twitter, Instagram, Github } from 'lucide-react';
import Link from 'next/link';

const Footer: React.FC = () => {
  return (
    <footer className="px-16 py-12 border-t border-black/10 bg-white">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-12">
        <div className="flex items-center gap-6">
          <Twitter className="w-5 h-5 text-black opacity-40 hover:opacity-100 cursor-pointer transition-opacity" />
          <Instagram className="w-5 h-5 text-black opacity-40 hover:opacity-100 cursor-pointer transition-opacity" />
          <Github className="w-5 h-5 text-black opacity-40 hover:opacity-100 cursor-pointer transition-opacity" />
        </div>

        <div className="flex gap-10 text-[9px] font-pixel uppercase text-black/40">
          <Link href="/wallet" className="hover:text-black transition-colors">Dashboard</Link>
          <Link href="/setup" className="hover:text-black transition-colors">Setup</Link>
          <Link href="/recovery" className="hover:text-black transition-colors">Recovery</Link>
          <span className="">© 2026 NovaVault</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
