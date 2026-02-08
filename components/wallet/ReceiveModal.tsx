'use client';

import { useState } from 'react';
import { X, Copy, Check, QrCode, ExternalLink } from 'lucide-react';

interface ReceiveModalProps {
  isOpen: boolean;
  onClose: () => void;
  address: string;
  blockchain: string;
}

// Block Explorer URLs for each network
const BLOCK_EXPLORERS: Record<string, { url: string; name: string }> = {
  'ETH-SEPOLIA': {
    url: 'https://sepolia.etherscan.io',
    name: 'Etherscan'
  },
  'MATIC-AMOY': {
    url: 'https://amoy.polygonscan.com',
    name: 'PolygonScan'
  },
  'ARC-TESTNET': {
    url: 'https://testnet.arcscan.app',
    name: 'ArcScan'
  }
};

export function ReceiveModal({ isOpen, onClose, address, blockchain }: ReceiveModalProps) {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const copyAddress = () => {
    navigator.clipboard.writeText(address);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getExplorerUrl = () => {
    const explorer = BLOCK_EXPLORERS[blockchain];
    return explorer ? `${explorer.url}/address/${address}` : null;
  };

  const explorerUrl = getExplorerUrl();
  const explorerName = BLOCK_EXPLORERS[blockchain]?.name || 'Block Explorer';

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-gray-50 dark:bg-black rounded-[40px] w-full max-w-md max-h-[90vh] overflow-y-auto border border-black/10 dark:border-white/10 shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 bg-gray-50/90 dark:bg-black/90 backdrop-blur-xl p-6 border-b border-black/5 dark:border-white/5 flex justify-between items-center rounded-t-[40px] z-10">
          <h2 className="text-2xl md:text-3xl font-black tracking-tight text-black dark:text-white uppercase">Receive</h2>
          <button
            onClick={onClose}
            className="w-10 h-10 bg-gray-100 dark:bg-[#1C1C1E] rounded-full flex items-center justify-center hover:bg-gray-200 dark:hover:bg-[#2C2C2E] transition-colors"
          >
            <X className="text-black dark:text-white" size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* QR Code */}
          <div className="text-center">
            <div className="bg-white dark:bg-[#1C1C1E] p-8 rounded-[32px] mb-4 inline-block border border-black/5 dark:border-white/5">
              <QrCode size={150} className="text-black dark:text-white" />
            </div>
            <p className="text-sm text-[#8E97A4] font-bold uppercase tracking-wider">
              Scan QR code to get address
            </p>
          </div>

          {/* Network Badge */}
          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-[24px] p-4 text-center">
            <p className="text-xs text-blue-900 dark:text-blue-100 font-black uppercase tracking-wider">
              {blockchain} Network
            </p>
          </div>

          {/* Address */}
          <div className="bg-white dark:bg-[#1C1C1E] rounded-[28px] p-6 border border-black/5 dark:border-white/5">
            <label className="text-[#8E97A4] text-xs font-black uppercase tracking-widest mb-3 block">
              Your Address
            </label>
            <div className="flex items-center gap-3">
              <div className="flex-1 text-sm font-mono text-black dark:text-white break-all">
                {address}
              </div>
              <button
                onClick={copyAddress}
                className={`flex-shrink-0 w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${
                  copied 
                    ? 'bg-green-500 text-white' 
                    : 'bg-gradient-to-br from-orange-400 to-pink-500 text-white hover:scale-105'
                }`}
              >
                {copied ? <Check size={20} /> : <Copy size={20} />}
              </button>
            </div>
          </div>

          {copied && (
            <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-[24px] p-4 text-center animate-fadeIn">
              <p className="text-sm text-green-900 dark:text-green-100 font-black uppercase tracking-wider">
                ✅ Address Copied!
              </p>
            </div>
          )}

          {/* Explorer Link */}
          {explorerUrl && (
            <a
              href={explorerUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="block w-full"
            >
              <button className="w-full bg-white dark:bg-[#1C1C1E] border-2 border-black/10 dark:border-white/10 rounded-[24px] p-4 hover:border-black/20 dark:hover:border-white/20 transition-all active:scale-95">
                <div className="flex items-center justify-center gap-2">
                  <ExternalLink size={20} className="text-black dark:text-white" />
                  <span className="font-black text-black dark:text-white uppercase text-sm tracking-wider">
                    View on {explorerName}
                  </span>
                </div>
              </button>
            </a>
          )}

          {/* Warning */}
          <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-[24px] p-4">
            <p className="text-xs text-yellow-900 dark:text-yellow-100 font-bold text-center">
              ⚠️ Only send USDC on {blockchain} to this address
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
