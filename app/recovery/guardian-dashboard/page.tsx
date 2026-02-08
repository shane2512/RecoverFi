/**
 * Guardian Dashboard
 * Guardians view and approve recovery requests
 */

'use client';

import { useState, useEffect } from 'react';
import { Shield, CheckCircle2, XCircle, AlertCircle, Users, Clock } from 'lucide-react';
import Link from 'next/link';

interface RecoveryRequest {
  recoveryId: string;
  oldENSName: string;
  newWalletAddress: string;
  initiatedAt: string;
  threshold: number;
  currentApprovals: number;
  guardians: string[];
  status: 'pending' | 'approved' | 'rejected' | 'executed';
  hasApproved?: boolean;
  urgency?: 'high' | 'normal';
}

export default function GuardianDashboardPage() {
  const [guardianAddress, setGuardianAddress] = useState('');
  const [recoveries, setRecoveries] = useState<RecoveryRequest[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [loadedAddress, setLoadedAddress] = useState('');
  
  // Auto-refresh for pending recoveries
  useEffect(() => {
    if (loadedAddress && recoveries.some(r => r.status === 'pending')) {
      const interval = setInterval(() => {
        fetchRecoveries();
      }, 10000); // Refresh every 10s
      
      return () => clearInterval(interval);
    }
  }, [loadedAddress, recoveries]);
  
  const fetchRecoveries = async () => {
    if (!guardianAddress.trim()) {
      setError('Please enter your guardian address');
      return;
    }
    
    setError('');
    setIsLoading(true);
    
    try {
      const response = await fetch(`/api/recovery/guardian?address=${encodeURIComponent(guardianAddress)}`);
      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.error || 'Failed to fetch recovery requests');
      }
      
      setRecoveries(result.recoveries || []);
      setLoadedAddress(guardianAddress);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch recovery requests');
      setRecoveries([]);
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleApprove = async (recoveryId: string) => {
    try {
      const response = await fetch('/api/recovery/approve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recoveryId,
          guardianAddress: loadedAddress,
          approved: true
        })
      });
      
      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.error || 'Failed to approve recovery');
      }
      
      // Refresh the list
      await fetchRecoveries();
      
    } catch (err: any) {
      alert(err.message || 'Failed to approve recovery');
    }
  };
  
  const handleReject = async (recoveryId: string) => {
    try {
      const response = await fetch('/api/recovery/approve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recoveryId,
          guardianAddress: loadedAddress,
          approved: false
        })
      });
      
      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.error || 'Failed to reject recovery');
      }
      
      // Refresh the list
      await fetchRecoveries();
      
    } catch (err: any) {
      alert(err.message || 'Failed to reject recovery');
    }
  };
  
  return (
    <div className="min-h-screen bg-black text-white flex flex-col">
      {/* Fixed Background Gradients */}
      <div className="fixed top-[-10%] left-[-10%] w-[40%] h-[40%] bg-zinc-900/50 blur-[120px] rounded-full pointer-events-none" />
      <div className="fixed bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-zinc-900/50 blur-[120px] rounded-full pointer-events-none" />

      <div className="flex-1 py-12 px-4 relative">
        <div className="max-w-3xl mx-auto">
          {/* Header */}
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center">
              <Shield className="text-black" size={24} />
            </div>
            <div>
              <h1 className="text-2xl font-black leading-tight">NovaVault</h1>
              <p className="text-[10px] tracking-widest text-gray-500 font-bold uppercase">Guardian Dashboard</p>
            </div>
          </div>
          
          {/* Guardian Address Input */}
          <div className="bg-[#EDF1F5] text-black rounded-[40px] p-8 mb-6 shadow-2xl">
            <div className="mb-6">
              <h2 className="text-3xl font-black tracking-tight mb-2">Recovery Requests</h2>
              <p className="text-gray-600 text-sm font-medium">View and approve wallet recovery requests</p>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-2">
                  Your Guardian Address
                </label>
                <input
                  type="text"
                  value={guardianAddress}
                  onChange={(e) => setGuardianAddress(e.target.value)}
                  placeholder="0x..."
                  className="w-full px-5 py-4 bg-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-black focus:border-transparent font-mono text-sm"
                />
                <p className="text-xs text-gray-500 mt-2 font-medium">
                  Enter your wallet address to load pending recovery requests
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
                onClick={fetchRecoveries}
                disabled={isLoading}
                className="w-full bg-black text-white rounded-2xl py-5 font-black text-sm uppercase tracking-wider hover:bg-zinc-900 transition-all disabled:opacity-50 active:scale-[0.98]"
              >
                {isLoading ? (
                  <span className="flex items-center justify-center gap-2">
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    Loading Requests...
                  </span>
                ) : (
                  'Load Recovery Requests'
                )}
              </button>
            </div>
          </div>
          
          {/* Recovery Requests List */}
          {loadedAddress && (
            <div className="space-y-4">
              {recoveries.length === 0 ? (
                <div className="bg-[#111] border border-white/5 rounded-[32px] p-12 text-center">
                  <div className="inline-flex items-center justify-center w-20 h-20 bg-zinc-900 rounded-[28px] mb-4">
                    <Shield className="text-gray-500" size={32} />
                  </div>
                  <h3 className="text-xl font-black mb-2">No Pending Requests</h3>
                  <p className="text-gray-500 text-sm font-medium">
                    Enter your guardian address above to load pending requests
                  </p>
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-2 mb-4">
                    <Users size={20} />
                    <h3 className="font-black text-sm uppercase tracking-wider">
                      Recovery Requests ({recoveries.length})
                    </h3>
                  </div>
                  
                  {recoveries.map((recovery) => (
                    <div
                      key={recovery.recoveryId}
                      className="bg-[#111] border border-white/5 rounded-[32px] p-6 hover:border-white/10 transition-all"
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h4 className="font-black text-lg">{recovery.oldENSName}</h4>
                            {recovery.urgency === 'high' && (
                              <span className="px-3 py-1 bg-[#FF9500] text-black text-[10px] font-black uppercase tracking-wider rounded-full">
                                High Priority
                              </span>
                            )}
                          </div>
                          <div className="text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-1">
                            Recovery ID
                          </div>
                          <div className="font-mono text-xs text-gray-400 mb-3">
                            {recovery.recoveryId}
                          </div>
                        </div>
                        
                        {recovery.status === 'approved' && (
                          <div className="flex items-center gap-2 px-4 py-2 bg-green-500/10 border border-green-500/20 rounded-2xl">
                            <CheckCircle2 size={16} className="text-green-500" />
                            <span className="text-xs font-black uppercase text-green-500">Approved</span>
                          </div>
                        )}
                        
                        {recovery.status === 'rejected' && (
                          <div className="flex items-center gap-2 px-4 py-2 bg-red-500/10 border border-red-500/20 rounded-2xl">
                            <XCircle size={16} className="text-red-500" />
                            <span className="text-xs font-black uppercase text-red-500">Rejected</span>
                          </div>
                        )}
                        
                        {recovery.status === 'executed' && (
                          <div className="flex items-center gap-2 px-4 py-2 bg-blue-500/10 border border-blue-500/20 rounded-2xl">
                            <CheckCircle2 size={16} className="text-blue-500" />
                            <span className="text-xs font-black uppercase text-blue-500">Executed</span>
                          </div>
                        )}
                      </div>
                      
                      {/* Recovery Details */}
                      <div className="bg-white/5 border border-white/5 rounded-2xl p-5 mb-4 space-y-3">
                        <div>
                          <div className="text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-1">
                            New Wallet Address
                          </div>
                          <div className="font-mono text-sm text-white break-all">
                            {recovery.newWalletAddress}
                          </div>
                        </div>
                        
                        <div className="flex items-center justify-between pt-3 border-t border-white/5">
                          <div>
                            <div className="text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-1">
                              Approval Progress
                            </div>
                            <div className="text-2xl font-black text-white">
                              {recovery.currentApprovals} / {recovery.threshold}
                            </div>
                            <div className="text-xs text-gray-500 font-bold">
                              of {recovery.guardians.length} guardians
                            </div>
                          </div>
                          
                          <div className="text-right">
                            <div className="text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-1">
                              Initiated
                            </div>
                            <div className="flex items-center gap-1 text-gray-400 text-xs font-bold">
                              <Clock size={14} />
                              {new Date(recovery.initiatedAt).toLocaleDateString()}
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      {/* Action Buttons */}
                      {recovery.status === 'pending' && !recovery.hasApproved && (
                        <div className="flex gap-3">
                          <button
                            onClick={() => handleApprove(recovery.recoveryId)}
                            className="flex-1 bg-white text-black rounded-2xl py-4 font-black text-sm uppercase tracking-wider hover:bg-gray-200 transition-all active:scale-[0.98] flex items-center justify-center gap-2"
                          >
                            <CheckCircle2 size={18} />
                            Approve Recovery
                          </button>
                          <button
                            onClick={() => handleReject(recovery.recoveryId)}
                            className="flex-1 bg-red-500/10 text-red-500 border border-red-500/20 rounded-2xl py-4 font-black text-sm uppercase tracking-wider hover:bg-red-500/20 transition-all active:scale-[0.98] flex items-center justify-center gap-2"
                          >
                            <XCircle size={18} />
                            Reject
                          </button>
                        </div>
                      )}
                      
                      {recovery.hasApproved && recovery.status === 'pending' && (
                        <div className="bg-blue-500/10 border border-blue-500/20 rounded-2xl p-4 text-center">
                          <p className="text-sm text-blue-400 font-bold">
                            ✓ You have already approved this recovery
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                </>
              )}
            </div>
          )}
          
          {/* Footer Links */}
          <div className="mt-8 flex items-center justify-center gap-6 text-xs font-bold uppercase tracking-widest">
            <Link href="/recovery/initiate" className="text-gray-500 hover:text-white transition-colors">
              Initiate Recovery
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
