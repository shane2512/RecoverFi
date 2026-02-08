'use client';

import React, { useState, useRef, useEffect } from 'react';

interface SlideActionProps {
  onComplete: () => void;
  text: string;
  completedText?: string;
}

export const SlideAction: React.FC<SlideActionProps> = ({ 
  onComplete, 
  text,
  completedText = "Success!" 
}) => {
  const [isSwiped, setIsSwiped] = useState(false);
  const [position, setPosition] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);
  const startX = useRef(0);

  const handleStart = (e: React.MouseEvent | React.TouchEvent) => {
    if (isSwiped) return; 
    isDragging.current = true;
    startX.current = 'touches' in e ? e.touches[0].clientX : e.clientX;
  };

  useEffect(() => {
    const handleMove = (e: MouseEvent | TouchEvent) => {
      if (!isDragging.current || !containerRef.current || !handleRef.current || isSwiped) return;
      
      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
      const containerWidth = containerRef.current.offsetWidth;
      const handleWidth = handleRef.current.offsetWidth;
      const maxMove = containerWidth - handleWidth - 12; 
      
      let newPos = clientX - startX.current;
      newPos = Math.max(0, Math.min(newPos, maxMove));
      setPosition(newPos);
      
      if (newPos >= maxMove - 2) {
        setIsSwiped(true);
        setPosition(maxMove); 
        isDragging.current = false;
        setTimeout(() => {
          onComplete();
        }, 300);
      }
    };

    const handleEnd = () => {
      if (!isDragging.current) return;
      isDragging.current = false;
      
      if (!isSwiped) {
        setPosition(0);
      }
    };

    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleEnd);
    window.addEventListener('touchmove', handleMove);
    window.addEventListener('touchend', handleEnd);

    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleEnd);
      window.removeEventListener('touchmove', handleMove);
      window.removeEventListener('touchend', handleEnd);
    };
  }, [isSwiped, onComplete]);

  const onButtonClick = () => {
    if (!isSwiped) {
      setIsSwiped(true);
      const maxMove = containerRef.current!.offsetWidth - handleRef.current!.offsetWidth - 12;
      setPosition(maxMove);
      setTimeout(() => {
        onComplete();
      }, 300);
    }
  };

  return (
    <div className="w-full">
      {/* Mobile/Tablet Slider Version */}
      <div 
        ref={containerRef}
        className={`md:hidden relative w-full h-[64px] rounded-full flex items-center p-1.5 overflow-hidden group select-none transition-all duration-500 shadow-sm ${isSwiped ? 'bg-green-500' : 'bg-white dark:bg-black border border-black/10 dark:border-white/10'}`}
      >
        <div 
          ref={handleRef}
          onMouseDown={handleStart}
          onTouchStart={handleStart}
          style={{ transform: `translateX(${position}px)` }}
          className={`w-[52px] h-[52px] rounded-full flex items-center justify-center bg-gradient-to-br from-orange-400 to-pink-500 shadow-lg transition-transform ${!isDragging.current ? 'duration-300' : ''} ${isSwiped ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'}`}
        >
          {isSwiped ? (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3">
              <path d="M20 6L9 17l-5-5" />
            </svg>
          ) : (
            <div className="flex gap-0.5">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 18l6-6-6-6" />
              </svg>
            </div>
          )}
        </div>
        
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <span className={`font-black text-xs transition-opacity duration-300 uppercase tracking-[0.2em] ${isSwiped ? 'text-white' : 'text-black dark:text-white'}`}>
            {isSwiped ? completedText : text}
          </span>
        </div>

        {!isSwiped && (
          <div className="absolute right-6 flex gap-0.5 opacity-50 pointer-events-none">
            <svg width="6" height="6" viewBox="0 0 24 24" fill="currentColor" className="text-black dark:text-white">
              <circle cx="12" cy="12" r="3" />
            </svg>
            <svg width="6" height="6" viewBox="0 0 24 24" fill="currentColor" className="text-black dark:text-white">
              <circle cx="12" cy="12" r="3" />
            </svg>
            <svg width="6" height="6" viewBox="0 0 24 24" fill="currentColor" className="text-black dark:text-white">
              <circle cx="12" cy="12" r="3" />
            </svg>
          </div>
        )}
      </div>

      {/* Desktop Button Version */}
      <button
        onClick={onButtonClick}
        disabled={isSwiped}
        className={`hidden md:block w-full h-[64px] rounded-full font-black text-sm uppercase tracking-[0.2em] transition-all duration-300 shadow-lg ${
          isSwiped 
            ? 'bg-green-500 text-white cursor-default' 
            : 'bg-gradient-to-br from-orange-400 to-pink-500 text-white hover:scale-[1.02] active:scale-95'
        }`}
      >
        {isSwiped ? completedText : text}
      </button>
    </div>
  );
};
