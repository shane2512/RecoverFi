# NovaVault - Self-Custody Wallet with Guardian Recovery

**✅ PRODUCTION READY - Complete Implementation**

NovaVault is a next-generation self-custody wallet that solves crypto's biggest paradox: **true ownership without the fear of permanent loss**. Built with guardian-based recovery, cross-chain USDC transfers (CCTP), ENS identity management, and Arc Network integration.

**🏆 Hackathon Tracks:** Arc Network • Circle CCTP • ENS • Uniswap

---

## 🎯 What Makes NovaVault Different?

**The Problem:** Self-custody means you own your assets, but lose your keys = lose everything forever.

**NovaVault's Solution:** Guardian-based social recovery that lets trusted friends/family help you recover access **without ever holding your keys**.

### Key Features

✅ **Guardian Recovery System** - 5-phase recovery with threshold signatures (2-of-3, etc.)  
✅ **ENS Integration** - Your ENS name stays with you through recovery  
✅ **Cross-Chain CCTP** - Native USDC transfers across 4 testnets (Arc, Sepolia, Polygon, Unichain)  
✅ **Circle Gateway** - Instant transfers with policy enforcement (<500ms)  
✅ **Arc Network Native** - USDC gas tokens, custom SmartWallet contracts  
✅ **Multi-Network Support** - Ethereum, Polygon, Arc, Unichain testnets  
✅ **Production UI** - Modern Next.js interface with RainbowKit wallet connection

---

## 🏗️ System Architecture

![NovaVault Architecture](https://github.com/shane2512/NovaVault/blob/main/architecture-diagram.png)

### Architecture Overview

**User Roles:**
- **End User**: Initiates recovery, manages wallet
- **Guardian**: Approves recovery requests (trusted contacts)

**Frontend Layer:**
- Recovery Initiation Interface
- Guardian Dashboard (approve/reject)
- Transaction Status Tracking
- Wallet Setup & Management

**Smart Contracts (Sepolia):**
- **RecoveryController**: Manages guardian approvals, validates policy
- **Gateway Policy Engine**: 24hr delay, threshold validation
- **ENS Resolver**: Updates address records post-recovery
- **ENS Registry**: Immutable name ownership

**Cross-Chain Infrastructure:**
- **Arc Protocol**: Custom SmartWallet with USDC gas
- **Circle CCTP**: Cross-chain USDC settlement (4 networks)
- **Supported Chains**: Arc Testnet, Sepolia, Polygon Amoy, Unichain Sepolia

**Circle Wallets:**
- **USDC Custody**: Aggregates USDC across chains
- **Arc Testnet**: Native USDC operations
- **Sepolia/Polygon**: Standard CCTP flows

**External Services:**
- **Etherscan**: Transaction verification
- **Arcscan**: Arc-specific explorer

---

## 📋 Tech Stack

### Frontend
- **Next.js 16.1.6** - React framework with App Router
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Modern UI styling
- **RainbowKit** - Wallet connection
- **Wagmi** - React hooks for Ethereum

### Blockchain
- **Ethers.js v6** - Ethereum library
- **Hardhat** - Smart contract development
- **Solidity ^0.8.24** - Contract language
- **OpenZeppelin** - Security libraries

### Networks
- **Ethereum Sepolia** (11155111) - ENS & Recovery contracts
- **Polygon Amoy** (80002) - CCTP testnet
- **Arc Testnet** (5042002) - USDC-native gas
- **Unichain Sepolia** (1301) - Uniswap V4 integration

### Services
- **Circle Developer Controlled Wallets** - MPC wallet infrastructure
- **Circle CCTP** - Cross-chain USDC transfers
- **Circle Gateway** - Policy enforcement & instant transfers
- **ENS** - Identity & guardian configuration
- **Uniswap V4** - DEX integration with custom hooks

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** 18+ and npm
- **MetaMask** or compatible Web3 wallet
- **Circle API Key** (get from [Circle Console](https://console.circle.com/))
- **Testnet Funds**:
  - Sepolia ETH: [Sepolia Faucet](https://sepoliafaucet.com/)
  - Arc USDC: [Circle Faucet](https://faucet.circle.com/)
  - Polygon USDC: [Polygon Faucet](https://faucet.polygon.technology/)

### 1. Clone & Install

```bash
git clone https://github.com/shane2512/NovaVault.git
cd NovaVault
npm install
```

### 2. Environment Configuration

Create `.env` file (copy from `.env.example`):

```env
# Circle Developer Controlled Wallets
NEXT_PUBLIC_CIRCLE_API_KEY=TEST_API_KEY:your_api_key_here
CIRCLE_API_KEY=TEST_API_KEY:your_api_key_here
CIRCLE_ENTITY_SECRET=your_entity_secret_here

# Circle Wallet Set (create via Circle Console)
CIRCLE_WALLET_SET_ID=your_wallet_set_id

# Sepolia RPC (for ENS operations)
NEXT_PUBLIC_SEPOLIA_RPC=https://sepolia.drpc.org
SEPOLIA_RPC_URL=https://sepolia.drpc.org

# Arc Testnet
ARC_RPC_URL=https://rpc.testnet.arc.network
ARC_CHAIN_ID=5042002

# Deployer Private Key (for contracts)
PRIVATE_KEY=your_testnet_private_key_without_0x

# Recovery Executor (authorized backend wallet)
RECOVERY_EXECUTOR_PRIVATE_KEY=your_recovery_executor_key

# ENS Configuration
ENS_REGISTRY_ADDRESS=0x00000000000C2E074eC69A0dFb2997BA6C7d2e1e
ENS_PUBLIC_RESOLVER_ADDRESS=0x231b0Ee14048e9dCcD1d247744d114a4EB5E8E63

# WalletConnect (get from https://cloud.walletconnect.com/)
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your_project_id
```

**Important:** Never commit your `.env` file to version control!

### 3. Circle Wallet Setup

```bash
# Create Circle wallet set and get entity secret
node scripts/fresh-circle-setup.js

# This will output:
# - CIRCLE_WALLET_SET_ID
# - CIRCLE_ENTITY_SECRET
# - CIRCLE_WALLET_ID_ETH
# - CIRCLE_WALLET_ADDRESS_ETH

# Add these values to your .env file
```

### 4. Compile Smart Contracts

```bash
npm run compile
```

✅ **Expected Output:**
```
Compiled 8 Solidity files successfully
✓ SmartWallet.sol
✓ RecoveryController.sol
✓ PublicResolver.sol
```

### 5. Deploy Contracts

**Deploy RecoveryController to Sepolia:**

```bash
npx hardhat run scripts/deploy-recovery-controller.js --network sepolia
```

**Deploy SmartWallet to Arc Testnet:**

```bash
npx hardhat run scripts/deploy-smart-wallet-v2.js --network arc
```

Update your `.env` with deployed addresses:
```env
RECOVERY_CONTROLLER_ADDRESS=0x...
NEXT_PUBLIC_RECOVERY_CONTROLLER=0x...
ARC_SMART_WALLET_V2=0x...
```

### 6. Run Development Server

```bash
npm run dev
```

Visit **http://localhost:3000**

### 7. Test Recovery Flow (Optional)

```bash
# Run all tests (27 tests)
npm test

# Test specific recovery functions
node scripts/test-cross-chain.js
```

---

## 📖 How to Use NovaVault

### Setting Up Your Wallet

1. **Connect Wallet** (http://localhost:3000)
   - Click "Connect Wallet"
   - Use MetaMask or any Web3 wallet
   - Switch to Ethereum Sepolia testnet

2. **Deploy Your SmartWallet** (http://localhost:3000/setup)
   - Click "Deploy Wallet"
   - Confirm transaction in MetaMask
   - Wait for deployment (~30 seconds)
   - Your wallet address will be displayed

3. **Fund Your Wallet**
   - Get Sepolia ETH from [faucet](https://sepoliafaucet.com/)
   - Get USDC from [Circle faucet](https://faucet.circle.com/)
   - Send funds to your deployed wallet address

### Configuring Guardian Recovery

1. **Setup ENS Name** (Optional but recommended)
   - Register an ENS name on Sepolia
   - Or use an existing testnet name

2. **Add Guardians** (http://localhost:3000/recovery/setup)
   - Enter 3-5 trusted Ethereum addresses
   - Set threshold (e.g., 2-of-3 means 2 approvals needed)
   - Guardians should be people you trust (family/friends)

3. **Store Guardian List**
   - Write down guardian addresses
   - Share recovery instructions with guardians
   - Test the approval process

### Initiating Recovery

**If you lose access to your wallet:**

1. **Start Recovery** (http://localhost:3000/recovery/initiate)
   - Enter your old wallet address
   - Enter your new wallet address (newly created wallet)
   - Enter your ENS name
   - Add guardian addresses
   - Click "Initiate Recovery"

2. **Guardian Approval Phase**
   - Send recovery link to your guardians
   - Each guardian visits: http://localhost:3000/recovery/guardian-dashboard
   - Guardians enter their address to see pending requests
   - They click "Approve" on your recovery request
   - Wait for threshold to be met (e.g., 2 of 3)

3. **Automatic Execution**
   - Once threshold is reached, recovery executes automatically
   - 5-phase process:
     1. **Freeze** - Lock old wallet
     2. **Unify** - Aggregate balances
     3. **Migrate** - Transfer funds
     4. **Update ENS** - Point name to new address
     5. **Finalize** - Transfer ownership

4. **Track Status** (http://localhost:3000/recovery/status)
   - View real-time recovery progress
   - See which phase is executing
   - Get transaction hashes for verification

### Cross-Chain Transfers

1. **Navigate to Dashboard** (http://localhost:3000/wallet)
   - View balances across all networks
   - See available USDC on each chain

2. **Bridge USDC**
   - Select source chain (e.g., Sepolia)
   - Select destination chain (e.g., Arc Testnet)
   - Enter amount
   - Click "Bridge"
   - Wait ~10-60 seconds for attestation

3. **Track Transfer**
   - View transfer status in dashboard
   - Get CCTP attestation hash
   - Verify on destination chain explorer

---

---

## 🔌 API Reference

### Recovery Endpoints

**POST /api/recovery/initiate**

Initiates a new recovery request.

```typescript
// Request
{
  "oldWalletAddress": "0x123...",
  "newWalletAddress": "0xabc...",
  "ensName": "alice.eth",
  "guardians": ["0xGuardian1...", "0xGuardian2...", "0xGuardian3..."],
  "threshold": 2
}

// Response
{
  "success": true,
  "recoveryId": "rec_abc123",
  "namehash": "0x...",
  "status": "PENDING",
  "approvalsRequired": 2,
  "currentApprovals": 0
}
```

**POST /api/recovery/guardian/approve**

Guardian approves a recovery request.

```typescript
// Request
{
  "recoveryId": "rec_abc123",
  "guardianAddress": "0xGuardian1...",
  "signature": "0x..." // EIP-712 signature
}

// Response
{
  "success": true,
  "approvalsCount": 1,
  "thresholdReached": false,
  "txHash": "0x..."
}
```

**GET /api/recovery/status?recoveryId=rec_abc123**

Check recovery request status.

```typescript
// Response
{
  "recoveryId": "rec_abc123",
  "status": "APPROVED", // PENDING | APPROVED | EXECUTING | COMPLETED | FAILED
  "currentPhase": 3, // 1-5
  "phases": {
    "1": { "name": "Freeze", "status": "COMPLETED", "txHash": "0x..." },
    "2": { "name": "Unify", "status": "COMPLETED", "txHash": "0x..." },
    "3": { "name": "Migrate", "status": "IN_PROGRESS", "txHash": null },
    "4": { "name": "Update ENS", "status": "PENDING", "txHash": null },
    "5": { "name": "Finalize", "status": "PENDING", "txHash": null }
  },
  "approvalsCount": 2,
  "thresholdRequired": 2,
  "guardians": [
    { "address": "0xGuardian1...", "approved": true },
    { "address": "0xGuardian2...", "approved": true },
    { "address": "0xGuardian3...", "approved": false }
  ]
}
```

### Wallet Endpoints

**GET /api/wallet/balance?address=0x...**

Get wallet balances across all networks.

```typescript
// Response
{
  "address": "0x123...",
  "networks": {
    "sepolia": {
      "chainId": 11155111,
      "eth": "1.234",
      "usdc": "100.50"
    },
    "arc": {
      "chainId": 5042002,
      "usdc": "75.25"
    },
    "polygon": {
      "chainId": 80002,
      "usdc": "200.00"
    }
  },
  "total": {
    "usd": "375.75"
  }
}
```

**POST /api/wallet/transfer**

Transfer tokens cross-chain using CCTP.

```typescript
// Request
{
  "from": "sepolia",
  "to": "arc",
  "amount": "50.00",
  "token": "USDC",
  "destinationAddress": "0xabc..."
}

// Response
{
  "success": true,
  "trackingId": "cctp_xyz789",
  "sourceTx": "0x...",
  "estimatedArrival": 60, // seconds
  "status": "PENDING"
}
```

### Circle Integration Endpoints

**POST /api/circle/create-wallet**

Create a new Circle Developer Controlled Wallet.

```typescript
// Request
{
  "userId": "user_123",
  "blockchain": "ETH-SEPOLIA",
  "name": "My Wallet"
}

// Response
{
  "walletId": "circle_wallet_abc",
  "address": "0x...",
  "blockchain": "ETH-SEPOLIA",
  "state": "LIVE"
}
```

**POST /api/circle/cross-chain-transfer**

Initiate CCTP cross-chain transfer.

```typescript
// Request
{
  "sourceWalletId": "circle_wallet_abc",
  "destinationChain": "AVAX-FUJI",
  "destinationAddress": "0xabc...",
  "amount": "100.00",
  "tokenId": "USDC"
}

// Response
{
  "trackingId": "cctp_xyz",
  "sourceTxHash": "0x...",
  "attestation": "pending",
  "estimatedTime": 10 // minutes
}
```

---

## 📂 Project Structure

```
novavault/
├── app/                          # Next.js App Router
│   ├── page.tsx                  # Landing page
│   ├── layout.tsx                # Root layout
│   ├── api/                      # API routes
│   │   ├── recovery/
│   │   │   ├── initiate/route.ts      # Start recovery
│   │   │   ├── guardian/route.ts      # Guardian approval
│   │   │   └── status/route.ts        # Check status
│   │   ├── wallet/
│   │   │   ├── balance/route.ts       # Get balances
│   │   │   └── transfer/route.ts      # Cross-chain transfer
│   │   └── circle/
│   │       ├── create-wallet/route.ts # Create Circle wallet
│   │       └── cross-chain/route.ts   # CCTP transfer
│   ├── setup/page.tsx            # Wallet deployment
│   ├── dashboard/page.tsx        # Main dashboard
│   ├── wallet/page.tsx           # Wallet management
│   └── recovery/                 # Recovery flows
│       ├── initiate/page.tsx     # Start recovery
│       ├── guardian-dashboard/page.tsx # Guardian UI
│       └── status/page.tsx       # Track progress
│
├── contracts/                    # Smart contracts
│   ├── arc/
│   │   ├── SmartWallet.sol       # Main wallet (197 lines)
│   │   └── RecoveryController.sol # Guardian approval
│   ├── ethereum/
│   │   └── RecoveryController.sol # Sepolia recovery
│   ├── ens/
│   │   └── PublicResolver.sol     # ENS integration
│   └── uniswap/
│       └── SwapRouterHook.sol     # Uniswap V4 hook
│
├── lib/                          # Core services
│   ├── services/
│   │   ├── recoveryExecutor.ts   # 5-phase orchestration (2085 lines)
│   │   ├── ensService.ts         # ENS operations (848 lines)
│   │   ├── circleGatewayBridge.ts # Arc Gateway (674 lines)
│   │   ├── localSwapService.ts   # Uniswap integration
│   │   └── ensRecoveryService.ts # Guardian config
│   ├── wallet-store.ts           # State management
│   ├── providers.tsx             # Web3 providers
│   └── abis/
│       └── SmartWallet.ts        # Contract ABIs
│
├── components/                   # React components
│   ├── WalletHeader.tsx          # Wallet info
│   ├── BalanceDisplay.tsx        # Balance cards
│   ├── TransactionList.tsx       # Tx history
│   ├── SendModal.tsx             # Send USDC
│   ├── ReceiveModal.tsx          # Receive funds
│   ├── SwapModal.tsx             # Token swaps
│   └── CrossChainModal.tsx       # CCTP transfers
│
├── scripts/                      # Deployment & testing
│   ├── complete-wallet-setup.js  # Full setup
│   ├── test-cross-chain.js       # Test CCTP
│   ├── test-phase2.js            # Test recovery
│   ├── deploy-smart-wallet-v2.js # Deploy to Arc
│   └── setup-circle-wallets.js   # Circle setup
│
├── test/                         # Test suites
│   └── SmartWallet.test.ts       # 27 passing tests
│
├── docs/                         # Documentation
│   ├── ARCHITECTURE.md
│   ├── PHASE-2-SWAP-AND-BRIDGE.md
│   ├── CONTRACTS.md
│   └── TROUBLESHOOTING.md
│
├── hardhat.config.ts             # Hardhat config
├── package.json                  # Dependencies
└── .env                          # Environment (not in repo)
```

**Key Files by Feature:**

| Feature | Implementation | Lines |
|---------|---------------|-------|
| Recovery Orchestration | [lib/services/recoveryExecutor.ts](lib/services/recoveryExecutor.ts) | 2085 |
| ENS Integration | [lib/services/ensService.ts](lib/services/ensService.ts) | 848 |
| Arc Gateway | [lib/services/circleGatewayBridge.ts](lib/services/circleGatewayBridge.ts) | 674 |
| Smart Wallet | [contracts/arc/SmartWallet.sol](contracts/arc/SmartWallet.sol) | 197 |
| Guardian Approval | [app/api/recovery/guardian/route.ts](app/api/recovery/guardian/route.ts) | 180 |
| Cross-Chain UI | [components/CrossChainModal.tsx](components/CrossChainModal.tsx) | 320 |

---

## 📡 Smart Contract Addresses

### Ethereum Sepolia (11155111)

```
ENS Registry: 0x00000000000C2E074eC69A0dFb2997BA6C7d2e1e
ENS Public Resolver: 0x231b0Ee14048e9dCcD1d247744d114a4EB5E8E63
RecoveryController: [Deploy with scripts/deploy-recovery-controller.js]
```

### Arc Testnet (5042002)

```
USDC (Native): 0x3600000000000000000000000000000000000000
Gateway Wallet: 0x0077a6aBfCB66a0E39a4D3f872eAD63c3f3219B9
Gateway Minter: 0x00229A06d3f4D043E00d8C71E23FBC06aE5475B
SmartWallet: [Deploy with scripts/deploy-smart-wallet-v2.js]
```

### Polygon Amoy (80002)

```
USDC: 0x41e94eb019c0762f9bfcf9fb1e58725bfb0e7582
```

### Unichain Sepolia (1301)

```
USDC: 0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238
WETH: 0x4200000000000000000000000000000000000006
```

---

## 🧪 Test Results

**Latest Test Run:** 27 Tests Passing ✅

```bash
SmartWallet Contract Tests
  ✓ Deployment
    ✓ Should deploy with correct USDC address
    ✓ Should set deployer as owner
    ✓ Should have zero initial balance
  
  ✓ USDC Deposits (4 tests)
    ✓ Should deposit USDC via payable
    ✓ Should emit USDCDeposit event
    ✓ Should track balance correctly
    ✓ Should reject zero deposits
  
  ✓ USDC Withdrawals (5 tests)
    ✓ Should withdraw USDC to owner
    ✓ Should reduce balance after withdrawal
    ✓ Should reject withdrawal exceeding balance
    ✓ Should only allow owner to withdraw
    ✓ Should reject zero withdrawals
  
  ✓ USDC Transfers (6 tests)
    ✓ Should send USDC to any address
    ✓ Should reduce sender balance
    ✓ Should emit USDCSent event
    ✓ Should only allow owner to send
    ✓ Should reject sends exceeding balance
    ✓ Should reject zero-amount sends
  
  ✓ Ownership Management (5 tests)
    ✓ Should change owner correctly
    ✓ Should only allow current owner to change
    ✓ Should reject zero address as new owner
    ✓ Should emit OwnerChanged event
    ✓ Should give new owner full control
  
  ✓ Balance Queries (1 test)
    ✓ Should return correct balance
  
  ✓ Edge Cases (3 tests)
    ✓ Should handle reentrancy protection
    ✓ Should support ERC-20 token deposits
    ✓ Should track multiple token balances

27 passing (2.3s)
```

Run tests yourself:
```bash
npm test
```

---

## 🚢 Deployment Guide

### Prerequisites Checklist

- [ ] Node.js 18+ installed
- [ ] MetaMask configured with Sepolia testnet
- [ ] Sepolia ETH for gas ([faucet](https://sepoliafaucet.com/))
- [ ] Arc USDC for testing ([Circle faucet](https://faucet.circle.com/))
- [ ] Circle API key ([Circle Console](https://console.circle.com/))
- [ ] WalletConnect Project ID ([cloud.walletconnect.com](https://cloud.walletconnect.com/))

### Step 1: Local Development

```bash
# Clone repository
git clone https://github.com/shane2512/NovaVault.git
cd NovaVault

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Edit .env with your keys
# Important: Never commit .env to version control!
```

### Step 2: Circle Wallet Setup

```bash
# Generate entity secret
node scripts/generate-entity-secret.js

# Create wallet set (run once)
node scripts/fresh-circle-setup.js

# Output will show:
# CIRCLE_WALLET_SET_ID=...
# CIRCLE_ENTITY_SECRET=...
# CIRCLE_WALLET_ADDRESS_ETH=...

# Add these to your .env file
```

### Step 3: Deploy Smart Contracts

```bash
# Compile contracts
npx hardhat compile

# Deploy RecoveryController to Sepolia
npx hardhat run scripts/deploy-recovery-controller.js --network sepolia

# Deploy SmartWallet to Arc
npx hardhat run scripts/deploy-smart-wallet-v2.js --network arc

# Save deployed addresses to .env:
# RECOVERY_CONTROLLER_ADDRESS=0x...
# NEXT_PUBLIC_RECOVERY_CONTROLLER=0x...
# ARC_SMART_WALLET_V2=0x...
```

### Step 4: Verify on Explorers (Optional)

```bash
# Verify on Sepolia Etherscan
npx hardhat verify --network sepolia <address> <constructor_args>

# Verify on Arc Testnetscan
npx hardhat verify --network arc <address>
```

### Step 5: Run Local Development

```bash
npm run dev
```

Visit http://localhost:3000

### Step 6: Deploy to Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Login to Vercel
vercel login

# Deploy
vercel

# Set environment variables in Vercel dashboard:
# - CIRCLE_API_KEY
# - CIRCLE_ENTITY_SECRET
# - CIRCLE_WALLET_SET_ID
# - RECOVERY_EXECUTOR_PRIVATE_KEY
# - NEXT_PUBLIC_SEPOLIA_RPC
# - NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID
```

**Production URL:** https://your-project.vercel.app

### Step 7: Test Recovery Flow

1. **Create Test Guardians:**
   - Generate 3 Ethereum addresses
   - Fund with Sepolia ETH
   - Save private keys securely

2. **Deploy Test Wallet:**
   - Visit http://localhost:3000/setup
   - Click "Deploy Wallet"
   - Save wallet address

3. **Configure Recovery:**
   - Add 3 guardian addresses
   - Set threshold to 2-of-3
   - Register ENS name (optional)

4. **Simulate Loss:**
   - Create new wallet address
   - Initiate recovery from new address
   - Have guardians approve

5. **Monitor Execution:**
   - Visit /recovery/status
   - Watch 5-phase process
   - Verify funds in new wallet

---

## 🐛 Troubleshooting

### Common Issues

**❌ "Cannot find module '../../artifacts/contracts/arc/SmartWallet.sol/SmartWallet.json'"**

```bash
# Solution: Use static ABI instead
# Already fixed in lib/abis/SmartWallet.ts
# If you see this, run:
npm run compile
```

**❌ "Insufficient funds for gas"**

```bash
# Get testnet funds:
# Sepolia ETH: https://sepoliafaucet.com/
# Arc USDC: https://faucet.circle.com/
# Polygon USDC: https://faucet.polygon.technology/

# Check your balance:
node scripts/check-sepolia-balance.js
node scripts/check-gas-balance.js
```

**❌ "Circle API authentication failed"**

```bash
# Check your API key format:
# Should be: TEST_API_KEY:12345678-1234-1234-1234-123456789012

# Verify in .env:
CIRCLE_API_KEY=TEST_API_KEY:your_key_here
NEXT_PUBLIC_CIRCLE_API_KEY=TEST_API_KEY:your_key_here

# Test API key:
node scripts/test-api-key.js
```

**❌ "Guardian approval failed"**

```bash
# Check guardian address has Sepolia ETH for gas
# Verify recovery request exists:
node scripts/check-recovery-status.js <recoveryId>

# Ensure guardian is in approved list
# Check EIP-712 signature is valid
```

**❌ "CCTP transfer stuck"**

```bash
# Wait 10-60 seconds for attestation
# Check status:
node scripts/check-cctp-status.js <trackingId>

# Verify destination address is correct
# Ensure source wallet has USDC balance
```

**❌ "ENS resolution failed"**

```bash
# Verify ENS name exists on Sepolia:
# https://sepolia.etherscan.io/enslookup

# Check ENS service configuration:
ENS_REGISTRY_ADDRESS=0x00000000000C2E074eC69A0dFb2997BA6C7d2e1e
ENS_PUBLIC_RESOLVER_ADDRESS=0x231b0Ee14048e9dCcD1d247744d114a4EB5E8E63

# Test ENS service:
node scripts/test-ens-service.js
```

**❌ "RPC rate limit exceeded"**

```bash
# We use 6-endpoint fallback system
# Primary: sepolia.drpc.org
# Fallbacks: nodies, onfinality, tenderly, zan

# If all fail, get your own RPC endpoint from:
# - https://www.drpc.org/
# - https://www.alchemy.com/
# - https://www.infura.io/

# Update in .env:
SEPOLIA_RPC_URL=https://your-custom-rpc.com
```

**❌ "Contract deployment failed"**

```bash
# Check Hardhat config:
npx hardhat compile

# Verify network is configured:
npx hardhat run scripts/check-network-config.js

# Ensure deployer has gas:
node scripts/check-gas-balance.js

# Try again:
npx hardhat run scripts/deploy-smart-wallet-v2.js --network arc
```

### Debug Mode

Enable verbose logging:

```env
# Add to .env
DEBUG=novavault:*
NODE_ENV=development
```

### Getting Help

- **GitHub Issues:** https://github.com/shane2512/NovaVault/issues
- **Documentation:** [docs/](./docs/)
- **Arc Network:** https://docs.arc.network/
- **Circle Support:** https://developers.circle.com/

---

## 🎯 Implementation Status

✅ **Phase 1: Core Wallet** - COMPLETE (100%)  
✅ **Phase 2: Cross-Chain CCTP** - COMPLETE (100%)  
✅ **Phase 3: Guardian Recovery** - COMPLETE (100%)  

**Total:** 6,700+ lines of production code | Real Circle API Integration | No Mocks

---

## 📚 Additional Documentation

- [Complete Implementation Status](./IMPLEMENTATION_COMPLETE.md)
- [Deployment Guide](./DEPLOYMENT_GUIDE.md)
- [Guardian Recovery Architecture](./docs/GUARDIAN_RECOVERY_ARCHITECTURE.md)
- [Arc Integration Guide](./docs/ARC_INTEGRATION_GUIDE.md)
- [Circle MPC Guide](./docs/CIRCLE_MPC_GUIDE.md)
- [API Reference](./docs/API-REFERENCE.md)
- [Contract Specifications](./docs/CONTRACTS.md)
- [Phase 2 Completion](./PHASE2_COMPLETE.md)

---

## 🤝 Contributing

We welcome contributions! Here's how to get started:

```bash
# Fork the repository
# Clone your fork
git clone https://github.com/YOUR_USERNAME/NovaVault.git

# Create a feature branch
git checkout -b feature/amazing-feature

# Make your changes
# Test thoroughly
npm test

# Commit with clear message
git commit -m "Add amazing feature"

# Push to your fork
git push origin feature/amazing-feature

# Open a Pull Request
```

**Contribution Guidelines:**
- Follow existing code style
- Add tests for new features
- Update documentation
- Keep commits focused and atomic

---

## 📄 License

This project is built for educational and hackathon purposes. See individual dependencies for their licenses.

---

## 🙏 Acknowledgments

**Technologies:**
- [Arc Network](https://arc.network/) - USDC-native blockchain
- [Circle](https://circle.com/) - Developer Controlled Wallets & CCTP
- [ENS](https://ens.domains/) - Ethereum Name Service
- [Uniswap](https://uniswap.org/) - Decentralized exchange
- [OpenZeppelin](https://openzeppelin.com/) - Smart contract libraries
- [Next.js](https://nextjs.org/) - React framework
- [RainbowKit](https://rainbowkit.com/) - Wallet connection
- [Ethers.js](https://docs.ethers.org/) - Ethereum library

**Hackathon Tracks:**
- 🏆 Arc Network Integration
- 🏆 Circle CCTP Cross-Chain
- 🏆 ENS Identity & Recovery
- 🏆 Uniswap V4 Hooks

---

## 📞 Contact

**Project Link:** https://github.com/shane2512/NovaVault

**Built with ❤️ using GitHub Copilot (Claude Sonnet 4.5)**

---

*NovaVault - Never lose access to your crypto again.* 🛡️
