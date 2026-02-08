'use client';

import { useEffect, useState, useRef } from 'react';
import { SendModal } from '@/components/wallet/SendModal';
import { ReceiveModal } from '@/components/wallet/ReceiveModal';
import { SwapModal } from '@/components/SwapModal';
import { CrossChainModal } from '@/components/CrossChainModal';
import { BridgeModal } from '@/components/wallet/BridgeModal';
import { BridgeContent } from '@/components/wallet/BridgeContent';
import { GuardianContent } from '@/components/wallet/GuardianContent';
import { AssetCard } from '@/components/wallet/AssetCard';
import { WalletManagementModal } from '@/components/WalletManagementModal';
import { useWalletStore, type NetworkBalance } from '@/lib/wallet-store';
import { 
  ChevronDown, 
  Settings, 
  Plus, 
  RefreshCw, 
  Shield, 
  Home,
  PieChart,
  ArrowUpDown,
  Send as SendIcon,
  User,
  Eye,
  Bell,
  ScanLine,
  Check
} from 'lucide-react';
import Link from 'next/link';

export default function WalletPage() {
  const { 
    wallets, 
    selectedWallet, 
    selectedNetwork,
    setSelectedWallet, 
    setSelectedNetwork,
    setWallets,
    fetchAllNetworkBalances,
    getActiveNetwork,
    addWallet 
  } = useWalletStore();
  
  const [activeTab, setActiveTab] = useState<'home' | 'guardian' | 'bridge' | 'profile'>('home');
  const [activeListTab, setActiveListTab] = useState<'Assets' | 'Activity'>('Assets');
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [showSendModal, setShowSendModal] = useState(false);
  const [showReceiveModal, setShowReceiveModal] = useState(false);
  const [showSwapModal, setShowSwapModal] = useState(false);
  const [showCrossChainModal, setShowCrossChainModal] = useState(false);
  const [showBridgeModal, setShowBridgeModal] = useState(false);
  const [showNetworkSelector, setShowNetworkSelector] = useState(false);
  const [showWalletManagement, setShowWalletManagement] = useState(false);
  const [balanceHidden, setBalanceHidden] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const lastFetchedWalletId = useRef<string | null>(null);

  const activeNetwork = getActiveNetwork();
  const themeClass = isDarkMode ? 'dark' : '';

  // Debug logging
  useEffect(() => {
    console.log('🔍 Wallet Debug:', {
      walletsCount: wallets.length,
      selectedWallet: selectedWallet?.id,
      selectedWalletNetworks: selectedWallet?.networks?.length,
      fullSelectedWallet: selectedWallet, // Show full wallet object
      selectedNetwork,
      activeNetwork: activeNetwork?.blockchain,
      isInitialized
    });
  }, [wallets, selectedWallet, selectedNetwork, activeNetwork, isInitialized]);

  // Load wallets from environment on first mount (backward compatibility)
  useEffect(() => {
    if (isInitialized) return;
    
    // MIGRATION: Clear old wallet structure from localStorage
    const storedData = localStorage.getItem('wallet-storage');
    if (storedData) {
      try {
        const parsed = JSON.parse(storedData);
        if (parsed.state?.wallets && parsed.state.wallets.length > 0) {
          // Check if ANY wallet is missing the networks array
          const needsMigration = parsed.state.wallets.some((w: any) => !w.networks);
          if (needsMigration) {
            console.log('🔄 Detected old wallet structure - clearing ALL localStorage');
            localStorage.removeItem('wallet-storage');
            // Force clear wallets from state
            setWallets([]);
            setSelectedWallet(null);
            setSelectedNetwork('ARC-TESTNET');
          }
        }
      } catch (e) {
        console.error('Failed to parse localStorage:', e);
        localStorage.removeItem('wallet-storage');
      }
    }
    
    // Check if we have env wallet configured
    const arcWalletId = process.env.NEXT_PUBLIC_CIRCLE_WALLET_ID_ARC;
    const arcAddress = process.env.NEXT_PUBLIC_CIRCLE_WALLET_ADDRESS_ARC;
    const ethAddress = process.env.NEXT_PUBLIC_CIRCLE_WALLET_ADDRESS_ETH;
    const polygonAddress = process.env.NEXT_PUBLIC_CIRCLE_WALLET_ADDRESS_POLYGON;

    if (arcWalletId && arcAddress) {
      // Create multi-network wallet from env variables
      // Note: EVM networks (Arc, Sepolia, Polygon) share the same address for a given wallet ID
      const envWallet = {
        id: arcWalletId,
        name: 'My Wallet',
        networks: [
          {
            blockchain: 'ARC-TESTNET',
            address: arcAddress,
            balance: '0',
            nativeBalance: '0',
            symbol: 'ETH',
          },
          {
            blockchain: 'ETH-SEPOLIA',
            address: ethAddress || arcAddress, // Use Arc address if Sepolia not set
            balance: '0',
            nativeBalance: '0',
            symbol: 'ETH',
          },
          {
            blockchain: 'MATIC-AMOY',
            address: polygonAddress || arcAddress, // Use Arc address if Polygon not set
            balance: '0',
            nativeBalance: '0',
            symbol: 'MATIC',
          },
        ],
        createdAt: new Date().toISOString(),
      };

      // Add env wallet if it doesn't exist
      if (!wallets.find(w => w.id === envWallet.id)) {
        addWallet(envWallet);
        // Don't select here - let the separate effect handle it
      } else if (!selectedWallet) {
        // If wallet already exists but not selected, select it
        const existingWallet = wallets.find(w => w.id === envWallet.id);
        if (existingWallet) {
          setSelectedWallet(existingWallet);
          if (existingWallet.networks && existingWallet.networks.length > 0 && !selectedNetwork) {
            setSelectedNetwork(existingWallet.networks[0].blockchain);
          }
        }
      }
    }

    setIsInitialized(true);
  }, [isInitialized, wallets, selectedWallet, selectedNetwork, addWallet, setSelectedWallet, setSelectedNetwork, setWallets]);

  // Separate effect: Auto-select first wallet if none selected
  useEffect(() => {
    if (isInitialized && !selectedWallet && wallets.length > 0) {
      console.log('🔄 Auto-selecting first wallet');
      setSelectedWallet(wallets[0]);
      if (wallets[0].networks && wallets[0].networks.length > 0) {
        setSelectedNetwork(wallets[0].networks[0].blockchain);
      }
    }
  }, [isInitialized, wallets, selectedWallet, setSelectedWallet, setSelectedNetwork]);

  // Ensure selectedNetwork is set when wallet changes
  useEffect(() => {
    if (selectedWallet && !selectedNetwork && selectedWallet.networks && selectedWallet.networks.length > 0) {
      console.log('🔄 Auto-selecting first network for wallet');
      setSelectedNetwork(selectedWallet.networks[0].blockchain);
    }
  }, [selectedWallet, selectedNetwork, setSelectedNetwork]);

  // Initial balance fetch - only triggers once per wallet selection
  useEffect(() => {
    if (selectedWallet && selectedWallet.id !== lastFetchedWalletId.current) {
      console.log('💰 Fetching initial balances for wallet:', selectedWallet.id);
      console.log('   Networks:', selectedWallet.networks.map(n => `${n.blockchain}: ${n.address}`));
      lastFetchedWalletId.current = selectedWallet.id;
      refreshBalances();
    }
  }, [selectedWallet?.id]);

  const refreshBalances = async () => {
    if (!selectedWallet) return;
    console.log('🔄 Manual refresh triggered');
    setIsRefreshing(true);
    try {
      await fetchAllNetworkBalances(selectedWallet);
      console.log('✅ Balances refreshed successfully');
    } catch (error) {
      console.error('❌ Failed to refresh balances:', error);
      alert('Failed to refresh balances. Check console for details.');
    } finally {
      setIsRefreshing(false);
    }
  };

  const getNetworkDisplay = (blockchain: string) => {
    const displays: Record<string, string> = {
      'ETH-SEPOLIA': '⟠ Ethereum',
      'MATIC-AMOY': '⬡ Polygon',
      'ARC-TESTNET': '🌊 Arc',
    };
    return displays[blockchain] || blockchain;
  };

  const getNetworkIcon = (blockchain: string) => {
    const icons: Record<string, string> = {
      'ETH-SEPOLIA': '⟠',
      'MATIC-AMOY': '⬡',
      'ARC-TESTNET': '🌊',
    };
    return icons[blockchain] || '🔷';
  };

  // Convert network balances to token format for display
  const tokens = selectedWallet?.networks.map(network => ({
    symbol: network.symbol,
    name: getNetworkDisplay(network.blockchain).replace(/^[⟠⬡🌊]\s/, ''),
    balance: network.balance || '0',
    usdValue: network.balance || '0',
    price: 1.0, // Mock price for USDC
    change: '+0.00',
    isPositive: true,
    color: network.blockchain === 'ETH-SEPOLIA' ? '#627EEA' : 
           network.blockchain === 'MATIC-AMOY' ? '#8247E5' : 
           '#0099FF',
  })) || [];

  const currentBalance = selectedWallet?.networks.reduce((sum, n) => sum + parseFloat(n.balance || '0'), 0) || 0;

  // Navigation Component
  const NavItemButton: React.FC<{ 
    icon: React.ReactNode; 
    label: string; 
    active: boolean; 
    onClick: () => void 
  }> = ({ icon, label, active, onClick }) => (
    <button onClick={onClick} className="flex flex-col items-center gap-2 flex-1 group transition-all">
      <div className={`p-2 rounded-2xl transition-all duration-300 ${active ? 'text-black dark:text-white shadow-lg dark:shadow-[0_0_20px_rgba(255,255,255,0.15)] bg-black/5 dark:bg-white/10 scale-110' : 'text-[#8E97A4] group-hover:text-black dark:group-hover:text-white/80'}`}>
        <div className="scale-90 md:scale-100">{icon}</div>
      </div>
      <span className={`text-[10px] md:text-[11px] font-black uppercase tracking-tight transition-colors duration-300 ${active ? 'text-black dark:text-white' : 'text-[#8E97A4]'}`}>{label}</span>
    </button>
  );

  const renderHome = () => (
    <div className="flex flex-col flex-1 pb-32 overflow-y-auto overflow-x-hidden scroll-smooth">
      {/* Header */}
      <div className="flex justify-between items-center p-6 md:px-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-black dark:bg-white flex items-center justify-center shadow-[0_0_15px_rgba(0,0,0,0.1)] dark:shadow-[0_0_15px_rgba(255,255,255,0.2)]">
            <svg width="24" height="24" viewBox="0 0 24 24" fill={isDarkMode ? "black" : "white"}>
              <path d="M19 7H5c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V9c0-1.1-.9-2-2-2zm0 12H5V9h14v10zm-7-2h2v-2h-2v2zm-3-4h2v-2H9v2z"/>
            </svg>
          </div>
          <div>
            <h2 className="text-xl md:text-2xl font-black leading-none tracking-tight text-black dark:text-white">NovaVault</h2>
            <p className="text-[#8E97A4] text-[10px] font-bold mt-1 uppercase tracking-widest">Crypto Wallet</p>
          </div>
        </div>
        <div className="flex gap-2 items-center">
          <button 
            onClick={() => setIsDarkMode(!isDarkMode)}
            className="text-[#8E97A4] hover:text-black dark:hover:text-white transition-colors p-2 bg-gray-100 dark:bg-[#1C1C1E] rounded-xl"
          >
            {isDarkMode ? (
              <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m12.728 0l-.707-.707M6.343 6.343l-.707-.707M12 8a4 4 0 100 8 4 4 0 000-8z" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            ) : (
              <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            )}
          </button>
          <button className="text-[#8E97A4] hover:text-black dark:hover:text-white transition-colors p-2 bg-gray-100 dark:bg-[#1C1C1E] rounded-xl">
            <Bell size={20} />
          </button>
          <button 
            onClick={() => setShowWalletManagement(true)}
            className="text-[#8E97A4] hover:text-black dark:hover:text-white transition-colors p-2 bg-gray-100 dark:bg-[#1C1C1E] rounded-xl"
          >
            <Settings size={20} />
          </button>
        </div>
      </div>

      {/* Balance Card */}
      <div className="px-5 md:px-8 mb-8 flex-shrink-0">
        <div className="bg-gradient-to-br from-orange-400 to-pink-500 rounded-[40px] p-8 md:p-10 shadow-2xl relative overflow-hidden border border-black/5 dark:border-white/10 hover:shadow-black/5 dark:hover:shadow-white/5 transition-shadow">
          <div className="flex justify-between items-center mb-2">
            <span className="text-black/60 text-sm font-semibold tracking-wide uppercase">Total Balance</span>
            <button 
              onClick={() => setBalanceHidden(!balanceHidden)}
              className="text-black/60 cursor-pointer hover:text-black transition-colors"
            >
              <Eye size={20} />
            </button>
          </div>
          <h2 className="text-[38px] md:text-[44px] font-black text-black mb-1 leading-tight tracking-tight">
            {balanceHidden ? '••••••' : `$${currentBalance.toFixed(2)}`}
          </h2>
          <div className="flex items-center gap-1.5 text-green-600 font-bold text-sm md:text-base mb-8">
            <span>↗</span> <span className="text-black/80">+0.00% ($0.00)</span>
          </div>

          <div className="flex gap-3">
            <button 
              onClick={() => setShowSendModal(true)}
              className="flex-1 bg-black h-14 md:h-16 rounded-2xl flex items-center justify-center gap-2 text-white font-bold shadow-md active:scale-95 transition-all hover:bg-black/90"
            >
              <span className="rotate-45 font-black text-lg">↗</span> Send
            </button>
            <button 
              onClick={() => setShowReceiveModal(true)}
              className="flex-1 bg-black/5 border border-black/10 h-14 md:h-16 rounded-2xl flex items-center justify-center gap-2 text-black font-bold active:scale-95 transition-all hover:bg-black/10"
            >
              <span className="rotate-[225deg] font-black text-lg">↗</span> Receive
            </button>
            <button 
              onClick={() => setShowReceiveModal(true)}
              className="w-14 md:w-16 h-14 md:h-16 bg-black/5 border border-black/10 rounded-2xl flex items-center justify-center text-black active:scale-95 transition-all hover:bg-black/10"
            >
              <ScanLine size={20} />
            </button>
          </div>
        </div>
      </div>

      {/* Network Selector */}
      <div className="px-5 md:px-8 mb-6 flex-shrink-0">
        <button 
          onClick={() => setShowNetworkSelector(!showNetworkSelector)}
          className="w-full bg-white dark:bg-[#1C1C1E] border-2 border-black/10 dark:border-white/10 rounded-[28px] p-5 hover:border-black/20 dark:hover:border-white/20 transition-all active:scale-[0.98] shadow-sm"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-purple-500 rounded-2xl flex items-center justify-center text-white font-black text-xl shadow-lg">
                {activeNetwork?.blockchain === 'ETH-SEPOLIA' ? '⟠' : 
                 activeNetwork?.blockchain === 'MATIC-AMOY' ? '⬣' : '◈'}
              </div>
              <div className="text-left">
                <p className="text-xs text-[#8E97A4] font-black uppercase tracking-widest">Network</p>
                <p className="text-base font-black text-black dark:text-white">
                  {activeNetwork?.blockchain === 'ETH-SEPOLIA' ? 'Ethereum Sepolia' : 
                   activeNetwork?.blockchain === 'MATIC-AMOY' ? 'Polygon Amoy' : 
                   activeNetwork?.blockchain === 'ARC-TESTNET' ? 'Arc Testnet' : 'Select Network'}
                </p>
              </div>
            </div>
            <ChevronDown className={`text-black dark:text-white transition-transform ${showNetworkSelector ? 'rotate-180' : ''}`} size={24} />
          </div>
        </button>

        {/* Network Selector Dropdown */}
        {showNetworkSelector && (
          <div className="mt-2 bg-white dark:bg-[#1C1C1E] border-2 border-black/10 dark:border-white/10 rounded-[28px] p-2 shadow-xl animate-fadeIn">
            {selectedWallet?.networks?.map((network) => (
              <button
                key={network.blockchain}
                onClick={() => {
                  setSelectedNetwork(network.blockchain);
                  setShowNetworkSelector(false);
                }}
                className={`w-full p-4 rounded-[20px] flex items-center gap-4 transition-all ${
                  selectedNetwork === network.blockchain 
                    ? 'bg-gradient-to-br from-orange-400 to-pink-500 text-white' 
                    : 'hover:bg-gray-100 dark:hover:bg-[#2C2C2E] text-black dark:text-white'
                }`}
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-lg ${
                  selectedNetwork === network.blockchain 
                    ? 'bg-white/20' 
                    : 'bg-gradient-to-br from-blue-400 to-purple-500 text-white'
                }`}>
                  {network.blockchain === 'ETH-SEPOLIA' ? '⟠' : 
                   network.blockchain === 'MATIC-AMOY' ? '⬣' : '◈'}
                </div>
                <div className="flex-1 text-left">
                  <p className="font-black text-sm">
                    {network.blockchain === 'ETH-SEPOLIA' ? 'Ethereum Sepolia' : 
                     network.blockchain === 'MATIC-AMOY' ? 'Polygon Amoy' : 
                     network.blockchain === 'ARC-TESTNET' ? 'Arc Testnet' : network.blockchain}
                  </p>
                  <p className={`text-xs font-bold ${
                    selectedNetwork === network.blockchain ? 'text-white/80' : 'text-[#8E97A4]'
                  }`}>
                    {network.balance || '0.00'} USDC
                  </p>
                </div>
                {selectedNetwork === network.blockchain && (
                  <Check size={20} className="flex-shrink-0" />
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-4 gap-4 px-5 md:px-8 mb-8 flex-shrink-0">
        {[
          { label: 'Bridge', action: () => setActiveTab('bridge'), icon: 'M7 16V4M7 4L3 8M7 4L11 8M17 8v12M17 20l4-4M17 20l-4-4' },
          { label: 'Swap', action: () => setShowSwapModal(true), icon: 'M7 16V4m0 0L3 8m4-4l4 4m6-4v12m0 0l-4-4m4 4l4-4' },
          { label: 'Cross-Chain', action: () => setShowCrossChainModal(true), icon: 'M12 5v14M5 12h14' },
          { label: 'Refresh', action: refreshBalances, icon: 'M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15' }
        ].map((action) => (
          <button key={action.label} onClick={action.action} className="flex flex-col items-center gap-2 group">
            <div className="w-16 h-16 md:w-20 md:h-20 bg-gray-100 dark:bg-[#1C1C1E] rounded-3xl flex items-center justify-center group-active:scale-90 transition-all border border-black/5 dark:border-white/5 group-hover:bg-gray-200 dark:group-hover:bg-[#2C2C2E] group-hover:border-black/10 dark:group-hover:border-white/20 shadow-sm">
              <svg width="24" height="24" className="md:scale-125" viewBox="0 0 24 24" fill="none" stroke={isDarkMode ? '#FFFFFF' : '#000000'} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d={action.icon} />
              </svg>
            </div>
            <span className="text-[10px] md:text-xs font-black text-[#8E97A4] group-hover:text-black dark:group-hover:text-white transition-colors uppercase tracking-widest">{action.label}</span>
          </button>
        ))}
      </div>

      {/* Assets/Activity Toggle */}
      <div className="px-5 md:px-8 mb-4 flex-shrink-0">
        <div className="bg-gray-100 dark:bg-[#1C1C1E] rounded-2xl p-1 flex border border-black/5 dark:border-white/5 shadow-inner">
          <button 
            onClick={() => setActiveListTab('Assets')}
            className={`flex-1 h-10 md:h-12 rounded-xl text-xs font-black uppercase tracking-wider transition-all ${activeListTab === 'Assets' ? 'bg-white dark:bg-black text-black dark:text-white shadow-lg border border-black/5 dark:border-white/10' : 'text-[#8E97A4] hover:text-black dark:hover:text-gray-300'}`}
          >
            Assets
          </button>
          <button 
            onClick={() => setActiveListTab('Activity')}
            className={`flex-1 h-10 md:h-12 rounded-xl text-xs font-black uppercase tracking-wider transition-all ${activeListTab === 'Activity' ? 'bg-white dark:bg-black text-black dark:text-white shadow-lg border border-black/5 dark:border-white/10' : 'text-[#8E97A4] hover:text-black dark:hover:text-gray-300'}`}
          >
            Activity
          </button>
        </div>
      </div>

      {/* Asset List */}
      <div className="px-5 md:px-8 space-y-1">
        {tokens.map((token) => (
          <AssetCard key={token.symbol} token={token} />
        ))}
      </div>
    </div>
  );

  const renderBridge = () => (
    <div className="flex flex-col flex-1 overflow-hidden">
      {/* Header */}
      <div className="p-6 md:px-8 flex justify-between items-center flex-shrink-0">
        <button 
          onClick={() => setActiveTab('home')}
          className="w-10 h-10 bg-gray-100 dark:bg-[#1C1C1E] rounded-full flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10 transition-colors border border-black/5 dark:border-white/5"
        >
          ←
        </button>
        <h1 className="text-2xl md:text-3xl font-black tracking-tight text-black dark:text-white uppercase">Bridge</h1>
        <button 
          onClick={refreshBalances}
          disabled={isRefreshing}
          className="w-10 h-10 bg-gray-100 dark:bg-[#1C1C1E] rounded-full flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10 transition-colors border border-black/5 dark:border-white/5"
        >
          <RefreshCw size={16} className={isRefreshing ? 'animate-spin' : ''} />
        </button>
      </div>

      <BridgeContent onSuccess={refreshBalances} />
    </div>
  );

  const renderGuardian = () => (
    <div className="flex flex-col flex-1 overflow-hidden">
      {/* Header */}
      <div className="p-6 md:px-8 flex justify-between items-center flex-shrink-0">
        <button 
          onClick={() => setActiveTab('home')}
          className="w-10 h-10 bg-gray-100 dark:bg-[#1C1C1E] rounded-full flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10 transition-colors border border-black/5 dark:border-white/5"
        >
          ←
        </button>
        <h1 className="text-2xl md:text-3xl font-black tracking-tight text-black dark:text-white uppercase">Guardians</h1>
        <div className="w-10 h-10" />
      </div>

      <GuardianContent 
        currentENSName={selectedWallet?.ensName}
        currentWalletAddress={activeNetwork?.address || selectedWallet?.networks[0]?.address}
        circleWalletId={selectedWallet?.id}
        onSuccess={refreshBalances}
      />
    </div>
  );

   const renderProfile = () => (
    <div className="flex flex-col flex-1 pb-32 overflow-y-auto overflow-x-hidden">
      {/* Header */}
      <div className="p-6 md:px-8 flex justify-between items-center">
        <button 
          onClick={() => setActiveTab('home')}
          className="w-10 h-10 bg-gray-100 dark:bg-[#1C1C1E] rounded-full flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10 transition-colors border border-black/5 dark:border-white/5"
        >
          ←
        </button>
        <h1 className="text-2xl md:text-3xl font-black tracking-tight text-black dark:text-white uppercase">Profile</h1>
        <div className="w-10 h-10" />
      </div>

      <div className="px-5 md:px-8 space-y-4">
        <div className="bg-white dark:bg-[#1C1C1E] rounded-[28px] p-6 border border-black/5 dark:border-white/5">
          <h3 className="font-black text-lg mb-4 text-black dark:text-white">Wallet Settings</h3>
          <button 
            onClick={() => setShowWalletManagement(true)}
            className="w-full bg-gray-100 dark:bg-black/40 rounded-2xl p-4 text-left hover:bg-gray-200 dark:hover:bg-black/60 transition-colors"
          >
            <p className="font-bold text-black dark:text-white">Manage Wallets</p>
            <p className="text-sm text-[#8E97A4]">Create, import, or switch wallets</p>
          </button>
        </div>
      </div>
    </div>
  );

  // Show wallet creation prompt if no wallets
  if (wallets.length === 0) {
    return (
      <div className={`min-h-screen flex items-center justify-center p-4 ${themeClass}`}>
        <div className="bg-white dark:bg-black rounded-[40px] p-8 text-center shadow-xl max-w-md border border-black/5 dark:border-white/10">
          <div className="text-6xl mb-4">💳</div>
          <h2 className="text-2xl font-black text-black dark:text-white mb-2">No Wallets Found</h2>
          <p className="text-[#8E97A4] mb-4">
            Create your first multi-network Circle wallet
          </p>
          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-4 mb-6 text-left">
            <p className="text-sm text-blue-900 dark:text-blue-100 font-medium mb-2">Each wallet includes:</p>
            <ul className="text-xs text-blue-800 dark:text-blue-200 space-y-1">
              <li>🌊 Arc Network (native USDC)</li>
              <li>⟠ Ethereum Sepolia</li>
              <li>⬡ Polygon Amoy</li>
            </ul>
          </div>
          <button
            onClick={() => setShowWalletManagement(true)}
            className="inline-flex items-center gap-2 bg-gradient-to-br from-orange-400 to-pink-500 text-white px-6 py-3 rounded-2xl hover:scale-105 transition-all font-black mb-4 w-full justify-center uppercase text-sm tracking-wider"
          >
            <Plus className="w-5 h-5" />
            Create Wallet
          </button>
          <div className="pt-4 border-t border-gray-200 dark:border-white/10">
            <p className="text-sm text-[#8E97A4] mb-3">Or import existing wallet</p>
            <Link
              href="/setup"
              className="inline-block text-blue-500 hover:text-blue-600 font-medium text-sm"
            >
              Go to Setup Page →
            </Link>
          </div>
        </div>

        <WalletManagementModal
          isOpen={showWalletManagement}
          onClose={() => setShowWalletManagement(false)}
        />
      </div>
    );
  }

  if (!selectedWallet || !activeNetwork) {
    return (
      <div className={`min-h-screen bg-gray-50 dark:bg-black flex items-center justify-center ${themeClass}`}>
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-orange-400 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className={`h-screen w-full overflow-hidden flex items-center justify-center bg-gray-50 dark:bg-black ${themeClass}`}>
      <div className="h-full w-full max-w-[440px] md:max-w-[480px] bg-gray-50 dark:bg-black flex flex-col relative overflow-hidden md:border-x border-black/5 dark:border-white/10 md:shadow-[0_0_100px_rgba(0,0,0,0.05)] dark:md:shadow-[0_0_100px_rgba(255,255,255,0.05)]">
        <div className="flex-1 flex flex-col min-h-0">
          {activeTab === 'home' ? renderHome() : 
           activeTab === 'bridge' ? renderBridge() : 
           activeTab === 'guardian' ? renderGuardian() : 
           renderProfile()}
        </div>

        {/* Bottom Nav */}
        <nav className="fixed bottom-0 left-0 right-0 max-w-[440px] md:max-w-[480px] mx-auto bg-white/80 dark:bg-black/90 backdrop-blur-2xl border-t border-black/5 dark:border-white/10 px-2 py-5 md:py-6 flex justify-between items-center rounded-t-[40px] shadow-[0_-15px_40px_rgba(0,0,0,0.05)] dark:shadow-[0_-15px_40px_rgba(0,0,0,0.8)] z-50">
          <NavItemButton 
            icon={<Home size={24} />} 
            label="Home" 
            active={activeTab === 'home'} 
            onClick={() => setActiveTab('home')} 
          />
          <NavItemButton 
            icon={<Shield size={24} />} 
            label="Guardian" 
            active={activeTab === 'guardian'} 
            onClick={() => setActiveTab('guardian')} 
          />
          <NavItemButton 
            icon={<ArrowUpDown size={24} />} 
            label="Bridge" 
            active={activeTab === 'bridge'} 
            onClick={() => setActiveTab('bridge')} 
          />
          <NavItemButton 
            icon={<User size={24} />} 
            label="Profile" 
            active={activeTab === 'profile'} 
            onClick={() => setActiveTab('profile')} 
          />
        </nav>
      </div>

      {/* Modals */}
      <SendModal
        isOpen={showSendModal}
        onClose={() => setShowSendModal(false)}
        walletId={activeNetwork?.walletId || selectedWallet.id}
        blockchain={selectedNetwork}
        currentBalance={activeNetwork.balance}
        symbol={activeNetwork.symbol}
      />

      <ReceiveModal
        isOpen={showReceiveModal}
        onClose={() => setShowReceiveModal(false)}
        address={activeNetwork.address}
        blockchain={selectedNetwork}
      />

      <SwapModal
        isOpen={showSwapModal}
        onClose={() => setShowSwapModal(false)}
        onSuccess={refreshBalances}
      />

      <CrossChainModal
        isOpen={showCrossChainModal}
        onClose={() => setShowCrossChainModal(false)}
        onSuccess={refreshBalances}
      />

      <BridgeModal
        isOpen={showBridgeModal}
        onClose={() => setShowBridgeModal(false)}
        onSuccess={refreshBalances}
      />

      <WalletManagementModal
        isOpen={showWalletManagement}
        onClose={() => setShowWalletManagement(false)}
      />
    </div>
  );
}
