'use client';

import { useState } from 'react';
import { X, AlertCircle } from 'lucide-react';
import axios from 'axios';
import { SlideAction } from './SlideAction';

interface SendModalProps {
  isOpen: boolean;
  onClose: () => void;
  walletId: string;
  blockchain: string;
  currentBalance: string;
  symbol: string;
}

export function SendModal({ isOpen, onClose, walletId, blockchain, currentBalance, symbol }: SendModalProps) {
  const [to, setTo] = useState('');
  const [amount, setAmount] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [explorerUrl, setExplorerUrl] = useState<string | null>(null);
  const [txMessage, setTxMessage] = useState<string>('');
  const [circleTransactionId, setCircleTransactionId] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  if (!isOpen) return null;

  const handleSend = async () => {
    setError('');
    setIsLoading(true);

    try {
      if (!to || !amount) {
        throw new Error('Please fill in all fields');
      }

      if (parseFloat(amount) <= 0) {
        throw new Error('Amount must be greater than 0');
      }

      if (parseFloat(amount) > parseFloat(currentBalance)) {
        throw new Error('Insufficient balance');
      }

      const response = await axios.post('/api/wallet/send', {
        walletId,
        to,
        amount,
        blockchain,
      });

      setSuccess(true);
      setExplorerUrl(response.data.explorerUrl || null);
      setTxMessage(response.data.message || 'Transaction submitted');
      setCircleTransactionId(response.data.circleTransactionId || null);
      setIsPending(!response.data.txHash || !response.data.txHash.startsWith('0x'));
      
      setTimeout(() => {
        onClose();
        setTo('');
        setAmount('');
        setSuccess(false);
        setExplorerUrl(null);
        setTxMessage('');
        setCircleTransactionId(null);
        setIsPending(false);
      }, 5000);
    } catch (err: any) {
      setError(err.response?.data?.error || err.message || 'Failed to send transaction');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSlideComplete = () => {
    if (!isLoading && !success) {
      handleSend();
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-gray-50 dark:bg-black rounded-[40px] w-full max-w-md max-h-[90vh] overflow-y-auto border border-black/10 dark:border-white/10 shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 bg-gray-50/90 dark:bg-black/90 backdrop-blur-xl p-6 border-b border-black/5 dark:border-white/5 flex justify-between items-center rounded-t-[40px] z-10">
          <h2 className="text-2xl md:text-3xl font-black tracking-tight text-black dark:text-white uppercase">Send</h2>
          <button
            onClick={onClose}
            className="w-10 h-10 bg-gray-100 dark:bg-[#1C1C1E] rounded-full flex items-center justify-center hover:bg-gray-200 dark:hover:bg-[#2C2C2E] transition-colors"
          >
            <X className="text-black dark:text-white" size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {success ? (
            <div className="text-center py-8">
              <div className="w-24 h-24 bg-green-500 rounded-[32px] flex items-center justify-center mb-6 mx-auto">
                <div className="text-5xl">{isPending ? '⏳' : '✅'}</div>
              </div>
              <h3 className="text-xl font-black text-black dark:text-white mb-2">
                {isPending ? 'Transaction Submitted!' : 'Transaction Confirmed!'}
              </h3>
              <p className="text-[#8E97A4] mb-6">{txMessage}</p>
              
              {circleTransactionId && (
                <div className="bg-white dark:bg-[#1C1C1E] rounded-[24px] p-4 border border-black/5 dark:border-white/5 mb-4">
                  <p className="text-xs text-[#8E97A4] font-black uppercase tracking-widest mb-2">Circle Transaction ID</p>
                  <p className="text-sm font-mono text-black dark:text-white break-all">{circleTransactionId}</p>
                </div>
              )}
              
              {explorerUrl && (
                <a
                  href={explorerUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-blue-500 hover:text-blue-600 text-sm font-black uppercase tracking-wider"
                >
                  View on Explorer →
                </a>
              )}
            </div>
          ) : (
            <>
              {/* To Address */}
              <div className="bg-white dark:bg-[#1C1C1E] rounded-[28px] p-6 border border-black/5 dark:border-white/5">
                <label className="text-[#8E97A4] text-xs font-black uppercase tracking-widest mb-3 block">
                  Recipient Address
                </label>
                <input
                  type="text"
                  value={to}
                  onChange={(e) => setTo(e.target.value)}
                  placeholder="0x..."
                  className="w-full bg-transparent text-black dark:text-white font-bold text-lg outline-none placeholder:text-gray-400"
                />
              </div>

              {/* Amount */}
              <div className="bg-white dark:bg-[#1C1C1E] rounded-[28px] p-6 border border-black/5 dark:border-white/5">
                <div className="flex justify-between items-center mb-3">
                  <label className="text-[#8E97A4] text-xs font-black uppercase tracking-widest">
                    Amount
                  </label>
                  <div className="flex items-center gap-2">
                    <span className="text-[#8E97A4] text-xs font-black uppercase tracking-wider">
                      Balance: {currentBalance} USDC
                    </span>
                    <button
                      onClick={() => setAmount(currentBalance)}
                      className="bg-black dark:bg-white text-white dark:text-black text-[10px] font-black px-3 py-1.5 rounded-full uppercase tracking-[0.2em] active:scale-90 transition-transform"
                    >
                      Max
                    </button>
                  </div>
                </div>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full bg-transparent text-3xl font-black text-black dark:text-white outline-none placeholder:text-gray-400"
                />
                <p className="text-[#8E97A4] text-xs font-black uppercase tracking-widest mt-2">
                  ≈ ${amount || '0.00'} USD
                </p>
              </div>

              {/* Network Info */}
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-[24px] p-4">
                <p className="text-xs text-blue-900 dark:text-blue-100 font-black uppercase tracking-wider">
                  Network: {blockchain}
                </p>
              </div>

              {/* Error */}
              {error && (
                <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-[24px] p-4 flex items-start gap-3">
                  <AlertCircle className="text-red-500 flex-shrink-0 mt-0.5" size={20} />
                  <p className="text-sm text-red-900 dark:text-red-100 font-bold">{error}</p>
                </div>
              )}

              {/* Slide to Send */}
              <div className="mt-8">
                <SlideAction
                  text="Slide to Send"
                  completedText="Sending..."
                  onComplete={handleSlideComplete}
                />
                <p className="text-center text-[#8E97A4] text-[10px] font-black mt-6 tracking-[0.3em] uppercase opacity-60">
                  powered by <span className="text-black dark:text-white tracking-normal font-black">Circle</span>
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
