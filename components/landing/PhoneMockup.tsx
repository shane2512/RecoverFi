'use client';

import React from 'react';

interface PhoneMockupProps {
  phoneState: string;
  phoneTransform: { scale: number; translateY: number; rotate: number };
}

const PhoneMockup: React.FC<PhoneMockupProps> = ({ phoneState, phoneTransform }) => {
  const { scale, translateY, rotate } = phoneTransform;

  return (
    <div 
      className="fixed left-1/2 top-1/2 z-30 pointer-events-none transition-all duration-300 ease-out"
      style={{ 
        transform: `translate(-50%, calc(-50% + ${translateY}px)) scale(${scale}) rotate(${rotate}deg)`,
        transformOrigin: 'center center'
      }}
    >
      <div className="relative w-[280px] h-[580px]">
        {/* Phone frame */}
        <div className="absolute inset-0 rounded-[45px] bg-black p-[14px] shadow-[0_50px_100px_rgba(0,0,0,0.3)]">
          {/* Screen */}
          <div className="w-full h-full rounded-[35px] bg-gradient-to-b from-gray-50 to-white overflow-hidden relative">
            {/* Status bar */}
            <div className="absolute top-0 left-0 right-0 h-12 bg-white/80 backdrop-blur-sm flex items-center justify-between px-8">
              <span className="text-[10px] font-semibold">9:41</span>
              <div className="flex gap-1">
                <div className="w-4 h-3 bg-black/20 rounded-sm"></div>
                <div className="w-4 h-3 bg-black/20 rounded-sm"></div>
                <div className="w-4 h-3 bg-black/60 rounded-sm"></div>
              </div>
            </div>

            {/* Content */}
            <div className="pt-16 px-6 h-full flex flex-col">
              <div className="flex-1">
                {phoneState === 'eth-details' && (
                  <div className="space-y-6 animate-fadeIn">
                    <div className="text-center space-y-2">
                      <div className="text-5xl font-bold">$2,847</div>
                      <div className="text-sm text-green-500">+$124 (4.5%)</div>
                    </div>
                    <div className="bg-black/5 rounded-2xl p-6 space-y-4">
                      <div className="flex justify-between text-xs">
                        <span className="text-gray-500">Guardian Status</span>
                        <span className="font-semibold text-green-600">✓ Active</span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-gray-500">Recovery</span>
                        <span className="font-semibold">3/3 Guardians</span>
                      </div>
                    </div>
                  </div>
                )}

                {phoneState === 'send' && (
                  <div className="space-y-6 animate-fadeIn">
                    <div className="text-center">
                      <div className="text-2xl font-bold mb-2">Send Assets</div>
                      <div className="text-sm text-gray-500">Cross-chain transfer</div>
                    </div>
                    <div className="space-y-4">
                      <div className="bg-black/5 rounded-xl p-4">
                        <div className="text-xs text-gray-500 mb-2">Amount</div>
                        <div className="text-2xl font-bold">100 USDC</div>
                      </div>
                      <div className="bg-black/5 rounded-xl p-4">
                        <div className="text-xs text-gray-500 mb-2">To Network</div>
                        <div className="text-sm font-semibold">Arc Testnet</div>
                      </div>
                    </div>
                  </div>
                )}

                {phoneState === 'receive' && (
                  <div className="space-y-6 animate-fadeIn">
                    <div className="text-center">
                      <div className="text-2xl font-bold mb-2">Receive</div>
                      <div className="text-sm text-gray-500">Your wallet address</div>
                    </div>
                    <div className="flex items-center justify-center">
                      <div className="w-48 h-48 bg-black/10 rounded-2xl flex items-center justify-center">
                        <div className="text-xs text-center p-4 break-all font-mono">
                          0x742d...2D062
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {phoneState === 'trending' && (
                  <div className="space-y-4 animate-fadeIn">
                    <div className="text-xl font-bold">Your Assets</div>
                    {['Ethereum', 'Polygon', 'Arc'].map((chain, i) => (
                      <div key={i} className="bg-black/5 rounded-xl p-4 flex justify-between items-center">
                        <div>
                          <div className="font-semibold text-sm">{chain}</div>
                          <div className="text-xs text-gray-500">Connected</div>
                        </div>
                        <div className="text-green-500 text-sm font-semibold">✓</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Notch */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[120px] h-[30px] bg-black rounded-b-[20px] z-10"></div>
      </div>
    </div>
  );
};

export default PhoneMockup;
