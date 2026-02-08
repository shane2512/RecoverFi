'use client';

import React, { useState, useEffect } from 'react';
import { X, AlertCircle, Loader2, CheckCircle2, ArrowRight, RefreshCw } from 'lucide-react';
import { SwapInput } from './SwapInput';
import { SlideAction } from './SlideAction';
import { useWalletStore } from '@/lib/wallet-store';

export type SupportedChain = 'ETH-SEPOLIA' | 'MATIC-AMOY' | 'ARC-TESTNET';

interface BridgeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

const CHAINS = [
  { id: 'ETH-SEPOLIA' as SupportedChain, name: 'Ethereum Sepolia', icon: '⟠', shortName: 'Ethereum' },
  { id: 'MATIC-AMOY' as SupportedChain, name: 'Polygon Amoy', icon: '⬣', shortName: 'Polygon' },
  { id: 'ARC-TESTNET' as SupportedChain, name: 'Arc Testnet', icon: '◈', shortName: 'Arc' },
];

const TOKEN = {
  symbol: 'USDC',
  name: 'USD Coin',
  color: 'blue',
};

export const BridgeModal: React.FC<BridgeModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const { selectedWallet, getActiveNetwork } = useWalletStore();
  const activeNetwork = getActiveNetwork();

  const [sourceChain, setSourceChain] = useState<SupportedChain>('ETH-SEPOLIA');
  const [destChain, setDestChain] = useState<SupportedChain>('ARC-TESTNET');
  const [amount, setAmount] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState<'idle' | 'burning' | 'attesting' | 'minting' | 'completed' | 'error'>('idle');
  const [error, setError] = useState('');
  const [explorerUrls, setExplorerUrls] = useState<{ burn?: string; mint?: string }>({});
  const [bridgeMethod, setBridgeMethod] = useState<string | null>(null);
  
  // Balance state
  const [balances, setBalances] = useState<Record<SupportedChain, string>>({
    'ETH-SEPOLIA': '0',
    'MATIC-AMOY': '0',
    'ARC-TESTNET': '0',
  });
  const [totalBalance, setTotalBalance] = useState('0');
  const [isLoadingBalances, setIsLoadingBalances] = useState(false);
  
  const walletAddress = activeNetwork?.address || selectedWallet?.networks?.[0]?.address;
  
  // Load balances on mount
  useEffect(() => {
    if (isOpen && walletAddress) {
      loadBalances();
    }
  }, [isOpen, walletAddress]);
  
  const loadBalances = async () => {
    setIsLoadingBalances(true);
    try {
      const timestamp = Date.now();
      const response = await fetch(`/api/cctp/balance?address=${walletAddress}&t=${timestamp}`);
      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.error || 'Failed to fetch balances');
      }
      
      setTotalBalance(result.total);
      
      const balanceMap: Record<SupportedChain, string> = {
        'ETH-SEPOLIA': '0',
        'MATIC-AMOY': '0',
        'ARC-TESTNET': '0',
      };
      
      result.breakdown.forEach((item: { chain: SupportedChain; balance: string }) => {
        balanceMap[item.chain] = item.balance;
      });
      
      setBalances(balanceMap);
    } catch (err) {
      console.error('Failed to load balances:', err);
    } finally {
      setIsLoadingBalances(false);
    }
  };
  
  const handleTransfer = async () => {
    if (parseFloat(amount) <= 0) {
      setError('Please enter a valid amount');
      return;
    }
    
    if (parseFloat(amount) > parseFloat(balances[sourceChain])) {
      setError('Insufficient balance on source chain');
      return;
    }
    
    if (sourceChain === destChain) {
      setError('Source and destination chains must be different');
      return;
    }

    if (!selectedWallet?.id) {
      setError('No Circle wallet selected');
      return;
    }

    setError('');
    setIsLoading(true);
    setStatus('burning');
    
    try {
      const involvesArc = sourceChain === 'ARC-TESTNET' || destChain === 'ARC-TESTNET';
      
      if (involvesArc) {
        console.log('🚀 Starting Manual CCTP (Arc) transfer');

        if (sourceChain !== 'ETH-SEPOLIA' &&destChain !== 'ARC-TESTNET') {
          throw new Error('Arc bridge currently supports Sepolia → Arc only');
        }
        
        const sepoliaNetwork = selectedWallet.networks.find(n => n.blockchain === 'ETH-SEPOLIA');
        const arcNetwork = selectedWallet.networks.find(n => n.blockchain === 'ARC-TESTNET');
        
        if (!sepoliaNetwork?.walletId || !arcNetwork?.walletId) {
          throw new Error('Wallet not configured for multi-chain transfers');
        }

        setStatus('burning');
        const response = await fetch('/api/cctp/manual-bridge', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sepoliaWalletId: sepoliaNetwork.walletId,
            arcWalletId: arcNetwork.walletId,
            amount,
            destinationAddress: walletAddress
          })
        });
        
        const result = await response.json();
        
        if (!response.ok) {
          throw new Error(result.error || 'Manual CCTP bridge failed');
        }
        
        setBridgeMethod('manual-cctp');
        setExplorerUrls({
          burn: result.explorerUrls?.burn,
          mint: result.explorerUrls?.mint,
        });
        
        setStatus('completed');
        
      } else {
        console.log('🌉 Starting Standard CCTP bridge');
        
        const response = await fetch('/api/cctp/bridge', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sourceChain,
            destinationChain: destChain,
            amount,
            recipient: walletAddress,
            circleWalletId: selectedWallet.id
          })
        });
        
        const result = await response.json();
        
        if (!response.ok) {
          throw new Error(result.error || 'Bridge failed');
        }
        
        setBridgeMethod('circle-cctp');
        setExplorerUrls({
          burn: result.burnExplorerUrl,
        });
        
        setStatus('completed');
      }
      
      // Optimistically update balances
      const newSourceBalance = (parseFloat(balances[sourceChain]) - parseFloat(amount)).toFixed(6);
      setBalances(prev => ({
        ...prev,
        [sourceChain]: newSourceBalance
      }));
      
      setTimeout(() => {
        loadBalances();
      }, 15000);
      
      if (onSuccess) {
        onSuccess();
      }
      
      setTimeout(() => {
        onClose();
        resetModal();
      }, 5000);
      
    } catch (err: any) {
      console.error('Transfer failed:', err);
      
      let errorMessage = err.message || 'Transfer failed';
      
      if (errorMessage.includes('\n')) {
        errorMessage = errorMessage.split('\n')[0];
      }
      
      setError(errorMessage);
      setStatus('error');
    } finally {
      setIsLoading(false);
    }
  };
  
  const resetModal = () => {
    setAmount('');
    setStatus('idle');
    setError('');
    setExplorerUrls({});
  };
  
  const setMaxAmount = () => {
    setAmount(balances[sourceChain]);
  };
  
  const switchChains = () => {
    const temp = sourceChain;
    setSourceChain(destChain);
    setDestChain(temp);
  };
  
  const getEstimatedTime = () => {
    if (sourceChain === 'ARC-TESTNET' || destChain === 'ARC-TESTNET') {
      return '~10-20 seconds';
    }
    return '~15-20 minutes';
  };

  const getSourceToken = () => {
    const chain = CHAINS.find(c => c.id === sourceChain);
    return {
      ...TOKEN,
      balance: balances[sourceChain],
      network: chain?.shortName || '',
      icon: chain?.icon || '',
    };
  };

  const getDestToken = () => {
    const chain = CHAINS.find(c => c.id === destChain);
    return {
      ...TOKEN,
      balance: balances[destChain],
      network: chain?.shortName || '',
      icon: chain?.icon || '',
    };
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-gray-50 dark:bg-black rounded-[40px] w-full max-w-md max-h-[90vh] overflow-y-auto border border-black/10 dark:border-white/10 shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 bg-gray-50/90 dark:bg-black/90 backdrop-blur-xl p-6 border-b border-black/5 dark:border-white/5 flex justify-between items-center rounded-t-[40px] z-10">
          <h2 className="text-2xl md:text-3xl font-black tracking-tight text-black dark:text-white uppercase">Bridge</h2>
          <button
            onClick={() => {
              onClose();
              resetModal();
            }}
            className="w-10 h-10 bg-gray-100 dark:bg-[#1C1C1E] rounded-full flex items-center justify-center hover:bg-gray-200 dark:hover:bg-[#2C2C2E] transition-colors"
          >
            <X className="text-black dark:text-white" size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          {status === 'completed' ? (
            /* Success Screen */
            <div className="text-center py-8">
              <div className="w-24 h-24 bg-green-500 rounded-[32px] flex items-center justify-center mb-6 mx-auto">
                <CheckCircle2 size={48} className="text-white" />
              </div>
              <h3 className="text-2xl font-black text-black dark:text-white mb-2">
                Transfer Complete!
              </h3>
              <p className="text-[#8E97A4] mb-6">
                Your USDC has been bridged from {CHAINS.find(c => c.id === sourceChain)?.shortName} to {CHAINS.find(c => c.id === destChain)?.shortName}
              </p>
              
              {explorerUrls.burn && (
                <a
                  href={explorerUrls.burn}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-blue-500 hover:text-blue-600 text-sm font-black uppercase tracking-wider mb-4"
                >
                  View on Explorer →
                </a>
              )}

              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-[24px] p-4 mt-6">
                <p className="text-xs text-blue-900 dark:text-blue-100 font-bold">
                  ⏱️ Bridge time: {getEstimatedTime()}
                </p>
              </div>
            </div>
          ) : (
            <>
              {/* Total Balance */}
              <div className="bg-gradient-to-br from-orange-400 to-pink-500 rounded-[32px] p-6 mb-4">
                <div className="flex justify-between items-center mb-2">
                  <p className="text-black/60 text-xs font-black uppercase tracking-widest">Total Balance</p>
                  <button 
                    onClick={loadBalances}
                    disabled={isLoadingBalances}
                    className="text-black/60 hover:text-black transition-colors"
                  >
                    <RefreshCw size={16} className={isLoadingBalances ? 'animate-spin' : ''} />
                  </button>
                </div>
                <p className="text-3xl font-black text-black mb-3">
                  {isLoadingBalances ? '...' : `${parseFloat(totalBalance).toFixed(2)} USDC`}
                </p>
                <div className="space-y-1">
                  {CHAINS.map(chain => (
                    <div key={chain.id} className="flex justify-between text-sm">
                      <span className="text-black/80 font-bold">{chain.icon} {chain.shortName}</span>
                      <span className="text-black font-black">{balances[chain.id]} USDC</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* From Network Selector */}
              <div className="bg-white dark:bg-[#1C1C1E] rounded-[28px] p-5 border border-black/5 dark:border-white/5">
                <label className="text-[#8E97A4] text-xs font-black uppercase tracking-widest mb-3 block">From Network</label>
                <div className="flex gap-2">
                  {CHAINS.map(chain => (
                    <button
                      key={chain.id}
                      onClick={() => setSourceChain(chain.id)}
                      disabled={isLoading}
                      className={`flex-1 p-3 rounded-2xl border-2 transition-all ${
                        sourceChain === chain.id
                          ? 'border-orange-500 bg-gradient-to-br from-orange-400 to-pink-500 text-white'
                          : 'border-gray-200 dark:border-white/10 hover:border-gray-300 dark:hover:border-white/20'
                      }`}
                    >
                      <div className="text-xl mb-1">{chain.icon}</div>
                      <div className="text-[10px] font-black uppercase tracking-wider">{chain.shortName}</div>
                    </button>
                  ))}
                </div>
              </div>

              <SwapInput 
                label="You Send" 
                token={getSourceToken()} 
                amount={amount}
                usdValue={(parseFloat(amount) * 1.0 || 0).toFixed(2)}
                onAmountChange={setAmount}
                showMax
                onMaxClick={setMaxAmount}
              />
              
              <div className="relative -my-2 z-10 flex justify-center">
                <button 
                  onClick={switchChains}
                  disabled={isLoading}
                  className="w-12 h-12 md:w-14 md:h-14 bg-gray-100 dark:bg-[#1C1C1E] rounded-[18px] shadow-2xl flex items-center justify-center hover:rotate-180 transition-all duration-500 border border-black/10 dark:border-white/10 active:scale-90 disabled:opacity-50"
                >
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M7 16V4M7 4L3 8M7 4L11 8M17 8v12M17 20l4-4M17 20l-4-4" />
                  </svg>
                </button>
              </div>

              {/* To Network Selector */}
              <div className="bg-white dark:bg-[#1C1C1E] rounded-[28px] p-5 border border-black/5 dark:border-white/5">
                <label className="text-[#8E97A4] text-xs font-black uppercase tracking-widest mb-3 block">To Network</label>
                <div className="flex gap-2">
                  {CHAINS.map(chain => (
                    <button
                      key={chain.id}
                      onClick={() => setDestChain(chain.id)}
                      disabled={isLoading}
                      className={`flex-1 p-3 rounded-2xl border-2 transition-all ${
                        destChain === chain.id
                          ? 'border-orange-500 bg-gradient-to-br from-orange-400 to-pink-500 text-white'
                          : 'border-gray-200 dark:border-white/10 hover:border-gray-300 dark:hover:border-white/20'
                      }`}
                    >
                      <div className="text-xl mb-1">{chain.icon}</div>
                      <div className="text-[10px] font-black uppercase tracking-wider">{chain.shortName}</div>
                    </button>
                  ))}
                </div>
              </div>

              <SwapInput 
                label="You Receive" 
                token={getDestToken()} 
                amount={amount ? (parseFloat(amount) - parseFloat(amount) * 0.003).toFixed(6) : '0'}
                usdValue={(parseFloat(amount) * 1.0 - parseFloat(amount) * 0.003 || 0).toFixed(2)}
              />

              {/* Bridge Info */}
              <div className="mt-6 px-2 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#8E97A4] font-black uppercase tracking-widest">Bridge Fee (0.3%)</span>
                  <span className="text-black dark:text-white font-black">{(parseFloat(amount) * 0.003 || 0).toFixed(6)} USDC</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#8E97A4] font-black uppercase tracking-widest">Estimated Time</span>
                  <span className="text-black dark:text-white font-black">{getEstimatedTime()}</span>
                </div>
              </div>

              {/* Error */}
              {error && (
                <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-[24px] p-4 flex items-start gap-3">
                  <AlertCircle className="text-red-500 flex-shrink-0 mt-0.5" size={20} />
                  <p className="text-sm text-red-900 dark:text-red-100 font-bold">{error}</p>
                </div>
              )}

              {/* Status Display */}
              {(status === 'burning' || status === 'attesting' || status === 'minting') && (
                <div className="space-y-2">
                  <div className={`flex items-center gap-3 p-3 rounded-2xl ${
                    status === 'burning' ? 'bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800' : 'bg-gray-100 dark:bg-[#1C1C1E]'
                  }`}>
                    {status === 'burning' ? (
                      <Loader2 size={20} className="text-blue-600 animate-spin" />
                    ) : (
                      <CheckCircle2 size={20} className="text-green-600" />
                    )}
                    <span className="text-sm font-black">Burning USDC...</span>
                  </div>
                  <div className={`flex items-center gap-3 p-3 rounded-2xl ${
                    status === 'attesting' ? 'bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800' : 'bg-gray-100 dark:bg-[#1C1C1E] opacity-50'
                  }`}>
                    {status === 'attesting' ? (
                      <Loader2 size={20} className="text-blue-600 animate-spin" />
                    ) : (
                      <div className="w-5 h-5 rounded-full bg-gray-300" />
                    )}
                    <span className="text-sm font-black">Circle Attestation...</span>
                  </div>
                  <div className={`flex items-center gap-3 p-3 rounded-2xl ${
                    status === 'minting' ? 'bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800' : 'bg-gray-100 dark:bg-[#1C1C1E] opacity-50'
                  }`}>
                    {status === 'minting' ? (
                      <Loader2 size={20} className="text-blue-600 animate-spin" />
                    ) : (
                      <div className="w-5 h-5 rounded-full bg-gray-300" />
                    )}
                    <span className="text-sm font-black">Minting on destination...</span>
                  </div>
                </div>
              )}

              {/* Bridge Button */}
              <div className="mt-8">
                <SlideAction 
                  text="Slide to Bridge"
                  completedText="Bridging..."
                  onComplete={handleTransfer}
                />
                <p className="text-center text-[#8E97A4] text-[10px] font-black mt-6 tracking-[0.3em] uppercase opacity-60">
                  powered by <span className="text-black dark:text-white tracking-normal font-black">Circle CCTP</span>
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

