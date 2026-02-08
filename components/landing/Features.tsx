'use client';

import React from 'react';

interface FeaturesProps {
  scrollY: number;
}

const Features: React.FC<FeaturesProps> = ({ scrollY }) => {
  const start = 1200;
  const duration = 2600; 
  const progress = Math.min(1, Math.max(0, (scrollY - start) / duration));

  const features = [
    {
      id: '01/03',
      title: 'GUARDIAN-BASED WALLET RECOVERY',
      description: 'Recover your wallet with trusted guardians. No seed phrases needed.',
      detail: 'Social Recovery',
      range: [0.0, 0.28]
    },
    {
      id: '02/03',
      title: 'CROSS-CHAIN ASSET MANAGEMENT',
      description: 'Manage assets across Ethereum, Polygon, Arc and more chains seamlessly.',
      detail: 'Multi-Chain',
      range: [0.35, 0.62]
    },
    {
      id: '03/03',
      title: 'CIRCLE CCTP INTEGRATION',
      description: 'Native USDC bridging across chains with Circle\'s Cross-Chain Transfer Protocol.',
      detail: 'Safe & Fast',
      range: [0.7, 0.95]
    }
  ];

  return (
    <section className="relative min-h-[400vh]">
      <div className="sticky top-0 h-screen flex items-center justify-center overflow-hidden">
        
        <div 
          className="absolute whitespace-nowrap font-pixel text-black/[0.15] text-[20vw] pointer-events-none select-none z-0"
          style={{ transform: `translateX(${100 - progress * 250}%)` }}
        >
          CRYPTO WALLET
        </div>

        <div className="absolute inset-0 z-10 w-full h-full px-16 pointer-events-none">
          {features.map((feature) => {
            const [fadeIn, fadeOut] = feature.range;
            
            let opacity = 0;
            let translateY = 20;

            if (progress >= fadeIn && progress <= fadeOut) {
              opacity = 1;
              translateY = 0;
            } else if (progress > fadeIn - 0.05 && progress < fadeIn) {
              const localProg = (progress - (fadeIn - 0.05)) / 0.05;
              opacity = localProg;
              translateY = 20 * (1 - localProg);
            } else if (progress > fadeOut && progress < fadeOut + 0.05) {
              const localProg = (progress - fadeOut) / 0.05;
              opacity = 1 - localProg;
              translateY = -20 * localProg;
            }

            return (
              <div 
                key={feature.id}
                className="absolute inset-0 flex items-center justify-between px-16 pointer-events-none transition-all duration-300 ease-out"
                style={{ 
                  opacity,
                  transform: `translateY(${translateY}px)`,
                  visibility: opacity > 0 ? 'visible' : 'hidden'
                }}
              >
                <div className="max-w-md">
                  <p className="font-pixel text-[10px] text-[#8E8E93] mb-8">● {feature.id}</p>
                  <h3 className="font-pixel text-4xl md:text-5xl lg:text-6xl leading-[1.1] text-black uppercase mb-8">
                    {feature.title}
                  </h3>
                </div>

                <div className="max-w-xs text-right mt-24 md:mt-0">
                   <p className="font-pixel text-sm text-black mb-4">{feature.description}</p>
                   <p className="font-pixel text-[10px] text-[#8E8E93] tracking-widest uppercase">{feature.detail}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="absolute right-8 top-1/2 -translate-y-1/2 flex flex-col gap-4 z-40 pointer-events-none">
          {features.map((_, i) => (
            <div 
              key={i} 
              className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${
                progress >= features[i].range[0] && progress <= features[i].range[1] 
                ? 'bg-black scale-150' 
                : 'bg-black/10'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;
