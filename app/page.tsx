'use client';

import React, { useEffect, useState } from 'react';
import Header from '@/components/landing/Header';
import Hero from '@/components/landing/Hero';
import Features from '@/components/landing/Features';
import Stats from '@/components/landing/Stats';
import Footer from '@/components/landing/Footer';
import PhoneMockup from '@/components/landing/PhoneMockup';

export default function Home() {
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const getPhoneState = () => {
    if (scrollY < 800) return 'eth-details';
    if (scrollY < 1800) return 'send';
    if (scrollY < 2800) return 'receive';
    return 'trending';
  };

  const getPhoneTransform = () => {
    const startScale = 0.45;
    const peakScale = 0.65;
    let scale = startScale;
    let translateY = 0;
    let rotate = 0;

    if (scrollY < 600) {
      scale = startScale + (scrollY / 600) * (peakScale - startScale);
    } 
    else if (scrollY < 3000) {
      scale = peakScale;
    }
    else {
      scale = peakScale;
      translateY = (scrollY - 3000) * 1.8;
    }

    return { scale, translateY, rotate };
  };

  return (
    <div className="bg-white">
      <Header />
      <Hero scrollY={scrollY} />
      <Features scrollY={scrollY} />
      <Stats />
      <PhoneMockup phoneState={getPhoneState()} phoneTransform={getPhoneTransform()} />
      <Footer />
    </div>
  );
}
