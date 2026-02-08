/**
 * Recovery Initiation Page
 * User enters old ENS name + new wallet address to start recovery
 */

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Shield, AlertCircle, ArrowRight, Users, CheckCircle2, HelpCircle, ChevronRight, ShieldCheck } from 'lucide-react';
import Link from 'next/link';

interface RecoveryStep {
  id: number;
  text: string;
}

const RECOVERY_STEPS: RecoveryStep[] = [
  { id: 1, text: "System retrieves guardians from your ENS records" },
  { id: 2, text: "Recovery request sent to all guardians" },
  { id: 3, text: "Guardians approve or reject the request" },
  { id: 4, text: "When threshold is met, recovery executes" },
  { id: 5, text: "ENS and funds transfer to new wallet" }
];

export default function RecoveryInitiatePage() {
  const router = useRouter();
  const [oldENSName, setOldENSName] = useState('');
  const [newWalletAddress, setNewWalletAddress] = useState('');
  const [circleWalletId, setCircleWalletId] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [recoveryData, setRecoveryData] = useState<{
    recoveryId: string;
    guardians: string[];
    threshold: number;
  } | null>(null);
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    
    try {
      const response = await fetch('/api/recovery/initiate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          oldENSName,
          newWalletAddress,
          circleWalletId: circleWalletId || undefined
        })
      });
      
      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.error || 'Failed to initiate recovery');
      }
      
      setRecoveryData({
        recoveryId: result.recoveryId,
        guardians: result.guardians,
        threshold: result.threshold
      });
      
    } catch (err: any) {
      setError(err.message || 'Failed to initiate recovery');
    } finally {
      setIsLoading(false);
    }
  };
  
  if (recoveryData) {
    return (
      <div className="min-h-screen bg-black text-white flex flex-col">
        {/* Fixed Background Gradients */}
        <div className="fixed top-[-10%] left-[-10%] w-[40%] h-[40%] bg-zinc-900/50 blur-[120px] rounded-full pointer-events-none" />
        <div className="fixed bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-zinc-900/50 blur-[120px] rounded-full pointer-events-none" />

        <div className="flex-1 py-12 px-4">
          <div className="max-w-2xl mx-auto">
            {/* Header */}
            <div className="flex items-center gap-3 mb-8">
              <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center">
                <Shield className="text-black" size={24} />
              </div>
              <div>
                <h1 className="text-2xl font-black leading-tight">NovaVault</h1>
                <p className="text-[10px] tracking-widest text-gray-500 font-bold uppercase">Wallet Recovery</p>
              </div>
            </div>

            {/* Success Card */}
            <div className="bg-[#EDF1F5] text-black rounded-[40px] p-8 mb-6 shadow-2xl">
              <div className="text-center mb-6">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-green-500 rounded-[28px] mb-4">
                  <CheckCircle2 className="text-white" size={40} />
                </div>
                <h2 className="text-3xl font-black tracking-tight mb-2">Recovery Initiated!</h2>
                <p className="text-gray-600 text-sm font-medium">
                  Waiting for guardian approvals
                </p>
              </div>
              
              {/* Recovery Info */}
              <div className="bg-white/50 border border-black/5 rounded-3xl p-6 mb-6 space-y-4">
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-2">Recovery ID</div>
                  <div className="font-mono text-sm bg-white px-4 py-3 rounded-2xl border border-gray-200">
                    {recoveryData.recoveryId}
                  </div>
                </div>
                
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-2">ENS Name</div>
                  <div className="font-bold text-lg">{oldENSName}</div>
                </div>
                
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-2">New Wallet</div>
                  <div className="font-mono text-sm break-all bg-white px-4 py-3 rounded-2xl border border-gray-200">{newWalletAddress}</div>
                </div>
                
                <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-1">Recovery Threshold</div>
                    <div className="text-3xl font-black text-black">
                      {recoveryData.threshold} of {recoveryData.guardians.length}
                    </div>
                    <div className="text-xs text-gray-500 font-bold">guardians required</div>
                  </div>
                  
                  <div className="text-right">
                    <div className="text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-2">Status</div>
                    <div className="inline-flex items-center gap-2 px-4 py-2 bg-yellow-100 text-yellow-800 rounded-2xl text-xs font-black uppercase tracking-wider">
                      <div className="w-2 h-2 bg-yellow-600 rounded-full animate-pulse"></div>
                      Pending
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Guardians List */}
              <div className="mb-6">
                <div className="flex items-center gap-2 mb-4">
                  <Users size={20} className="text-gray-600" />
                  <h3 className="font-black text-sm uppercase tracking-wider">Guardians</h3>
                </div>
                <div className="space-y-2">
                  {recoveryData.guardians.map((guardian, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between bg-white px-5 py-4 rounded-2xl border border-gray-200"
                    >
                      <div>
                        <div className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Guardian {index + 1}</div>
                        <div className="font-mono text-sm font-bold mt-1">{guardian.slice(0, 10)}...{guardian.slice(-8)}</div>
                      </div>
                      <div className="text-xs text-gray-400 font-bold">Waiting...</div>
                    </div>
                  ))}
                </div>
              </div>
              
              {/* Next Steps */}
              <div className="bg-blue-50 border border-blue-200 rounded-3xl p-5 mb-6">
                <div className="flex gap-3">
                  <AlertCircle className="text-blue-600 flex-shrink-0 mt-1" size={20} />
                  <div className="text-sm text-gray-700">
                    <p className="font-black mb-3 text-base">Next Steps:</p>
                    <ol className="list-decimal list-inside space-y-2 font-medium">
                      <li>Share Recovery ID with your guardians</li>
                      <li>Guardians visit the Guardian Dashboard</li>
                      <li>They approve the recovery request</li>
                      <li>Once threshold is met, recovery executes automatically</li>
                    </ol>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <button
                  onClick={() => router.push(`/recovery/status?id=${recoveryData.recoveryId}`)}
                  className="w-full bg-gradient-to-r from-orange-400 to-pink-500 text-white rounded-2xl py-5 font-black text-sm uppercase tracking-wider hover:shadow-lg transition-all active:scale-[0.98] flex items-center justify-center gap-2"
                >
                  <Shield size={20} />
                  Track Recovery Status
                </button>

                <Link href="/recovery/guardian-dashboard">
                  <button className="w-full bg-black text-white rounded-2xl py-5 font-black text-sm uppercase tracking-wider hover:bg-zinc-900 transition-all active:scale-[0.98] flex items-center justify-center gap-2">
                    Guardian Dashboard
                    <ArrowRight size={20} />
                  </button>
                </Link>
              </div>
            </div>

            <div className="text-center">
              <Link href="/" className="text-gray-500 text-xs font-bold uppercase tracking-widest hover:text-white transition-colors">
                ← Back to Dashboard
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }
  
  return (
    <div className="min-h-screen bg-black text-white flex flex-col">
      {/* Fixed Background Gradients */}
      <div className="fixed top-[-10%] left-[-10%] w-[40%] h-[40%] bg-zinc-900/50 blur-[120px] rounded-full pointer-events-none" />
      <div className="fixed bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-zinc-900/50 blur-[120px] rounded-full pointer-events-none" />

      <div className="flex-1 py-12 px-4 relative">
        <div className="max-w-2xl mx-auto">
          {/* Header */}
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center">
              <Shield className="text-black" size={24} />
            </div>
            <div>
              <h1 className="text-2xl font-black leading-tight">NovaVault</h1>
              <p className="text-[10px] tracking-widest text-gray-500 font-bold uppercase">Wallet Recovery</p>
            </div>
          </div>
          
          {/* Main Form Card */}
          <div className="bg-[#f0f4f8] text-black rounded-[40px] p-8 mb-6 shadow-2xl">
            <div className="mb-8">
              <h2 className="text-3xl font-black tracking-tight mb-2">Initiate Recovery</h2>
              <p className="text-gray-600 text-sm font-medium">Start the recovery process for your wallet</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* ENS Name Field */}
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-2">
                  Old ENS Name
                </label>
                <input
                  type="text"
                  value={oldENSName}
                  onChange={(e) => setOldENSName(e.target.value)}
                  placeholder="yourname.eth"
                  className="w-full px-5 py-4 bg-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-black focus:border-transparent font-medium"
                  required
                />
                <p className="text-xs text-gray-500 mt-2 font-medium">
                  The ENS name associated with your old wallet
                </p>
              </div>
              
              {/* New Wallet Field */}
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-2">
                  New Wallet Address
                </label>
                <input
                  type="text"
                  value={newWalletAddress}
                  onChange={(e) => setNewWalletAddress(e.target.value)}
                  placeholder="0x..."
                  className="w-full px-5 py-4 bg-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-black focus:border-transparent font-mono text-sm"
                  required
                />
                <p className="text-xs text-gray-500 mt-2 font-medium">
                  The new wallet address to recover to
                </p>
              </div>
              
              {/* Circle Wallet ID (optional) */}
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-2">
                  Circle Wallet ID <span className="text-gray-400 font-normal">(optional)</span>
                </label>
                <input
                  type="text"
                  value={circleWalletId}
                  onChange={(e) => setCircleWalletId(e.target.value)}
                  placeholder="wallet-id-xxx"
                  className="w-full px-5 py-4 bg-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-black focus:border-transparent font-medium"
                />
                <p className="text-xs text-gray-500 mt-2 font-medium">
                  If recovering to a Circle wallet, provide the wallet ID
                </p>
              </div>
              
              {error && (
                <div className="bg-red-50 border border-red-200 rounded-3xl p-5">
                  <div className="flex gap-3">
                    <AlertCircle className="text-red-600 flex-shrink-0" size={20} />
                    <div className="text-sm text-red-800 font-medium">{error}</div>
                  </div>
                </div>
              )}
              
              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-black text-white rounded-2xl py-5 font-black text-sm uppercase tracking-wider hover:bg-zinc-900 transition-all disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98]"
              >
                {isLoading ? (
                  <span className="flex items-center justify-center gap-2">
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    Initiating Recovery...
                  </span>
                ) : (
                  'Initiate Recovery'
                )}
              </button>
            </form>
            
            {/* Recovery Process Steps */}
            <div className="mt-8 pt-8 border-t border-black/5">
              <div className="flex gap-3 mb-4">
                <ShieldCheck className="flex-shrink-0 text-black" size={24} />
                <h3 className="font-black text-sm uppercase tracking-wider">How Recovery Works</h3>
              </div>
              <ol className="space-y-3">
                {RECOVERY_STEPS.map((step) => (
                  <li key={step.id} className="flex items-start gap-3">
                    <div className="flex items-center justify-center w-7 h-7 bg-black text-white rounded-full text-sm font-black flex-shrink-0">
                      {step.id}
                    </div>
                    <p className="text-sm text-gray-700 font-medium pt-1">{step.text}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
          
          {/* Footer Links */}
          <div className="flex items-center justify-center gap-6 text-xs font-bold uppercase tracking-widest">
            <Link href="/recovery/guardian-dashboard" className="text-gray-500 hover:text-white transition-colors">
              Guardian Dashboard
            </Link>
            <span className="text-gray-700">•</span>
            <Link href="/" className="text-gray-500 hover:text-white transition-colors">
              Back to Dashboard
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
