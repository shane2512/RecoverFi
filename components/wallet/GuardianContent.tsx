'use client';

import { useState, useEffect } from 'react';
import { Plus, Trash2, Shield, AlertCircle, CheckCircle2 } from 'lucide-react';

interface GuardianContentProps {
  currentENSName?: string;
  currentWalletAddress?: string;
  circleWalletId?: string;
  onSuccess?: () => void;
}

export const GuardianContent: React.FC<GuardianContentProps> = ({
  currentENSName,
  currentWalletAddress,
  circleWalletId,
  onSuccess
}) => {
  const [guardians, setGuardians] = useState<string[]>(['']);
  const [threshold, setThreshold] = useState(1);
  const [ensName, setEnsName] = useState(currentENSName || '');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [txHashes, setTxHashes] = useState<string[]>([]);
  
  useEffect(() => {
    if (currentENSName) {
      setEnsName(currentENSName);
    }
  }, [currentENSName]);
  
  const addGuardian = () => {
    if (guardians.length < 5) {
      setGuardians([...guardians, '']);
    }
  };
  
  const removeGuardian = (index: number) => {
    if (guardians.length > 1) {
      const updated = guardians.filter((_, i) => i !== index);
      setGuardians(updated);
      if (threshold > updated.length) {
        setThreshold(updated.length);
      }
    }
  };
  
  const updateGuardian = (index: number, value: string) => {
    const updated = [...guardians];
    updated[index] = value;
    setGuardians(updated);
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    
    try {
      const validGuardians = guardians.filter(g => g.trim() !== '');
      
      if (validGuardians.length === 0) {
        throw new Error('At least one guardian required');
      }
      
      if (threshold > validGuardians.length) {
        throw new Error('Threshold cannot exceed number of guardians');
      }
      
      if (!ensName) {
        throw new Error('ENS name required');
      }
      
      if (!currentWalletAddress) {
        throw new Error('Wallet address not available');
      }
      
      for (const guardian of validGuardians) {
        if (!/^0x[a-fA-F0-9]{40}$/.test(guardian)) {
          throw new Error(`Invalid guardian address: ${guardian}`);
        }
      }
      
      const response = await fetch('/api/ens/set-guardians', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ensName,
          guardians: validGuardians,
          threshold,
          walletAddress: currentWalletAddress,
          circleWalletId: circleWalletId
        })
      });
      
      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.error || 'Failed to set guardians');
      }
      
      setSuccess(true);
      setTxHashes(result.txHashes || []);
      
      if (onSuccess) {
        setTimeout(onSuccess, 2000);
      }
      
    } catch (err: any) {
      setError(err.message || 'Failed to configure guardians');
    } finally {
      setIsLoading(false);
    }
  };
  
  if (success) {
    return (
      <div className="flex-1 flex items-center justify-center px-5 md:px-8 pb-32">
        <div className="text-center max-w-md">
          <div className="w-24 h-24 bg-green-500 rounded-[32px] flex items-center justify-center mb-6 mx-auto">
            <CheckCircle2 size={48} className="text-white" />
          </div>
          <h3 className="text-2xl font-black text-black dark:text-white mb-2">
            Guardians Configured!
          </h3>
          <p className="text-[#8E97A4] mb-6">
            Your wallet recovery guardians have been successfully set up.
          </p>
          
          {txHashes.length > 0 && (
            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-[24px] p-4 mb-6">
              <p className="text-xs text-blue-900 dark:text-blue-100 font-bold mb-2">
                Transaction Confirmed
              </p>
              {txHashes.map((hash, i) => (
                <p key={i} className="text-xs text-blue-700 dark:text-blue-300 font-mono break-all">
                  {hash}
                </p>
              ))}
            </div>
          )}

          <button
            onClick={() => setSuccess(false)}
            className="bg-gradient-to-br from-purple-500 to-purple-600 text-white px-8 py-4 rounded-2xl font-black uppercase text-sm tracking-wider hover:scale-105 active:scale-95 transition-transform shadow-lg"
          >
            Setup More Guardians
          </button>
        </div>
      </div>
    );
  }
  
  return (
    <div className="flex-1 pb-32 overflow-y-auto px-5 md:px-8">
      <div className="max-w-md mx-auto pt-4">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* ENS Name */}
          <div className="bg-white dark:bg-[#1C1C1E] rounded-[28px] p-6 border border-black/5 dark:border-white/5">
            <label className="text-[#8E97A4] text-xs font-black uppercase tracking-widest mb-3 block">
              ENS Name
            </label>
            <input
              type="text"
              value={ensName}
              onChange={(e) => setEnsName(e.target.value)}
              placeholder="yourname.eth"
              className="w-full bg-transparent text-black dark:text-white font-bold text-lg outline-none placeholder:text-gray-400"
              required
            />
          </div>

          {/* Guardians */}
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <label className="text-black dark:text-white text-sm font-black uppercase tracking-wider">
                Guardian Addresses
              </label>
              <button
                type="button"
                onClick={addGuardian}
                disabled={guardians.length >= 5}
                className="flex items-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-xl font-black text-xs uppercase tracking-wider hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Plus size={16} />
                Add Guardian
              </button>
            </div>
            
            {guardians.map((guardian, index) => (
              <div key={index} className="bg-white dark:bg-[#1C1C1E] rounded-[24px] p-4 border border-black/5 dark:border-white/5 flex items-center gap-3">
                <Shield className="text-purple-600 flex-shrink-0" size={20} />
                <input
                  type="text"
                  value={guardian}
                  onChange={(e) => updateGuardian(index, e.target.value)}
                  placeholder="0x..."
                  className="flex-1 bg-transparent text-black dark:text-white font-mono text-sm outline-none placeholder:text-gray-400"
                />
                {guardians.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeGuardian(index)}
                    className="text-red-500 hover:text-red-600 p-2 rounded-xl hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                  >
                    <Trash2 size={18} />
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Threshold */}
          <div className="bg-white dark:bg-[#1C1C1E] rounded-[28px] p-6 border border-black/5 dark:border-white/5">
            <label className="text-[#8E97A4] text-xs font-black uppercase tracking-widest mb-3 block">
              Recovery Threshold
            </label>
            <div className="flex items-center gap-4">
              <input
                type="range"
                min="1"
                max={guardians.filter(g => g.trim()).length || 1}
                value={threshold}
                onChange={(e) => setThreshold(parseInt(e.target.value))}
                className="flex-1"
              />
              <span className="text-2xl font-black text-black dark:text-white min-w-[3rem] text-center">
                {threshold}
              </span>
            </div>
            <p className="text-xs text-[#8E97A4] font-bold mt-2">
              {threshold} of {guardians.filter(g => g.trim()).length} guardians needed to recover wallet
            </p>
          </div>

          {/* Info Box */}
          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-[24px] p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="text-blue-600 flex-shrink-0 mt-0.5" size={20} />
              <div className="text-sm text-blue-900 dark:text-blue-100">
                <p className="font-bold mb-1">How Guardian Recovery Works</p>
                <ul className="space-y-1 text-xs">
                  <li>• Add trusted contacts as guardians</li>
                  <li>• Set how many approvals needed</li>
                  <li>• Guardians can help recover your wallet</li>
                  <li>• You maintain full control</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-[24px] p-4 flex items-start gap-3">
              <AlertCircle className="text-red-500 flex-shrink-0 mt-0.5" size={20} />
              <p className="text-sm text-red-900 dark:text-red-100 font-bold">{error}</p>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-gradient-to-br from-purple-500 to-purple-600 text-white px-8 py-5 rounded-[24px] font-black uppercase text-sm tracking-wider hover:scale-[1.02] active:scale-95 transition-transform shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <span className="flex items-center justify-center gap-2">
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Configuring...
              </span>
            ) : (
              'Configure Guardians'
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
