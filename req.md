# Requirements Document: DeFi Margin Trading Vault with Fixed Returns

**Version:** 1.0  
**Date:** October 21, 2025  
**Status:** Draft - Ready for Implementation

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [System Architecture](#2-system-architecture)
3. [Functional Requirements](#3-functional-requirements)
   - 3.1 [Deposit Plans & Returns](#31-deposit-plans--returns)
   - 3.2 [Withdrawal System](#32-withdrawal-system)
   - 3.3 [Referral Reward System](#33-referral-reward-system)
   - 3.4 [Collateral Management](#34-collateral-management)
   - 3.5 [Trading Operations](#35-trading-operations-access-controlled)
   - 3.6 [Access Control System](#36-access-control-system)
   - 3.7 [Risk Management](#37-risk-management)
   - 3.8 [Profit Distribution](#38-profit-distribution)
   - 3.9 [Emergency Procedures](#39-emergency-procedures)
4. [Technical Specifications](#4-technical-specifications)
5. [User Flows](#5-user-flows)
6. [Edge Cases & Handling](#6-edge-cases--handling)
7. [Security Considerations](#7-security-considerations)
8. [Testing Requirements](#8-testing-requirements)
9. [Deployment Plan](#9-deployment-plan)
10. [Monitoring & Maintenance](#10-monitoring--maintenance)
11. [Future Enhancements](#11-future-enhancements)
12. [Risk Disclosures](#12-risk-disclosures)
13. [Compliance & Legal](#13-compliance--legal)
14. [Documentation Requirements](#14-documentation-requirements)

---

## 1. Executive Summary

A decentralized vault contract that:
- Accepts user deposits (BNB/USDC) with fixed-duration, fixed-return plans
- Uses pooled funds for leveraged margin trading on Venus + PancakeSwap
- Pays guaranteed returns based on lock duration
- Implements multi-level referral rewards system
- Features TP/SL automated position closing with gas incentives

**Key Features:**
- Three deposit plans: 1 day (0.4%), 8 days (4%), 28 days (24%)
- Six-level referral system with up to 24% profit sharing
- $1 minimum deposit
- Public TP/SL execution with gas rewards
- Strict collateral segregation
- Role-based access control

---

## 2. System Architecture

### 2.1 High-Level Components

```
┌─────────────────────────────────────────────────────────┐
│                    USERS (Depositors)                    │
│  Deposit BNB/USDC → Lock for Period → Withdraw Principal + Fixed Returns │
│                    + Referral Rewards                     │
└─────────────────────┬───────────────────────────────────┘
                      │
        ┌─────────────▼─────────────┐
        │   VAULT CONTRACT           │
        │                            │
        │  • Fixed Return Plans      │
        │  • Referral Tracking       │
        │  • Maturity Management     │
        │  • Collateral Segregation  │
        └─────────────┬──────────────┘
                      │
        ┌─────────────▼──────────────┐
        │  TRADING MODULE             │
        │  (Admin/Trader + Public TP/SL) │
        │                             │
        │  • Open Long/Short          │
        │  • Set TP/SL                │
        │  • Anyone can close TP/SL   │
        │  • Risk Management          │
        └─────────────┬───────────────┘
                      │
        ┌─────────────▼───────────────┐
        │   EXTERNAL PROTOCOLS         │
        │                              │
        │  • Venus (Lending/Borrowing) │
        │  • PancakeSwap (DEX)         │
        │  • Price Oracles             │
        └──────────────────────────────┘
```

### 2.2 Contract Interactions

**User Interactions:**
- Deposit (BNB or USDC)
- Withdraw (after maturity)
- Claim referral rewards
- View dashboard data

**Trader/Admin Interactions:**
- Open long/short positions with TP/SL
- Close positions manually
- Manage parameters

**Public Interactions:**
- Execute TP/SL on any position (receive gas reward)
- View positions and prices

**Protocol Interactions:**
- Venus: Supply collateral, borrow assets, repay loans
- PancakeSwap: Swap tokens, convert BNB to USDC
- Oracles: Get price feeds for TP/SL validation

---

## 3. Functional Requirements

### 3.1 Deposit Plans & Returns

#### 3.1.1 Fixed Return Plans

**FR-1.1: Three Fixed Plans**

| Plan | Duration | Fixed Return | Multiplier | Minimum | Maximum |
|------|----------|--------------|------------|---------|---------|
| **Flexible** | 1 day | 0.4% | 1.004x | $1 | Unlimited |
| **Standard** | 8 days | 4% | 1.04x | $1 | Unlimited |
| **Premium** | 28 days | 24% | 1.24x | $1 | Unlimited |

**Return Calculation:**
```
Maturity Amount = Deposit Amount × Multiplier

Examples:
- $1,000 × 1.004 = $1,004 (Flexible, 1 day)
- $1,000 × 1.04 = $1,040 (Standard, 8 days)
- $1,000 × 1.24 = $1,240 (Premium, 28 days)
```

**FR-1.2: Return Guarantee**
- Returns are GUARANTEED regardless of trading performance
- Returns paid from trading profits when available
- If trading profits insufficient, paid from reserve fund
- Reserve fund maintained at minimum 10% of TVL

#### 3.1.2 Deposit Requirements

**FR-1.3: Multi-Asset Deposits**
- Users can deposit either BNB or USDC
- Minimum deposit: $1 equivalent (any asset)
- No maximum deposit limit
- BNB automatically converted to USDC on deposit

**FR-1.4: Multiple Concurrent Deposits**
- Users can create unlimited deposit contracts
- Each deposit tracked separately with unique ID
- User can have multiple active deposits in different plans simultaneously
- Example: User can have 5× Flexible + 3× Standard + 2× Premium active at once

**FR-1.5: Deposit Structure**
```
struct Deposit {
    uint256 depositId;        // Unique ID
    address user;             // Depositor address
    uint256 amount;           // USDC amount deposited
    uint256 maturityAmount;   // Principal + guaranteed return
    uint256 timestamp;        // Deposit time
    uint256 maturityTime;     // When user can withdraw
    uint8 plan;               // 0=Flexible, 1=Standard, 2=Premium
    address referrer;         // Who referred this user
    bool withdrawn;           // Withdrawal status
    bool isCollateral;        // Can be used for trading
}
```

#### 3.1.6 Deposit Process Flow

```
User Action: deposit(amount, asset, plan, referrer)
↓
1. Validate inputs
   - amount >= $1 equivalent
   - plan in [0, 1, 2]
   - referrer != user
↓
2. Transfer asset from user to contract
↓
3. IF asset == BNB:
   → Convert to USDC on PancakeSwap
   → Record USDC amount received
↓
4. Calculate maturity:
   - maturityAmount = amount × multiplier
   - maturityTime = now + duration
↓
5. Record referrer relationship (if provided)
↓
6. Create deposit record with isCollateral = true
↓
7. Add amount to tradable collateral pool
↓
8. Emit DepositCreated event
```

---

### 3.2 Withdrawal System

#### 3.2.1 Withdrawal Rules

**FR-2.1: Maturity-Only Withdrawals**
- Users can ONLY withdraw after maturity time
- No early withdrawals allowed (no penalties, just blocked)
- Withdrawals before maturity will revert
- Users receive: Principal + Guaranteed Return + Referral Rewards

**FR-2.2: Withdrawal Process**
```
User Action: withdraw(depositId)
↓
1. Validate deposit exists and not withdrawn
↓
2. Check block.timestamp >= maturityTime
   - IF not matured: REVERT "Not matured yet"
↓
3. Calculate total withdrawal:
   - base = deposit.maturityAmount
   - referralRewards = accumulated referral earnings
   - total = base + referralRewards
↓
4. Mark deposit as withdrawn
↓
5. Transfer total USDC to user
↓
6. Emit WithdrawalMade event
```

**FR-2.3: Batch Withdrawals**
- Users can withdraw multiple matured deposits in one transaction
- Function: `withdrawBatch(uint256[] depositIds)`
- Gas optimization for users with many deposits

**FR-2.4: Auto-Withdrawal (Optional Future)**
- V1: Manual withdrawal only
- V2: Optional auto-renewal or auto-withdrawal

---

### 3.3 Referral Reward System

#### 3.3.1 Multi-Level Referral Structure

**FR-3.1: Six Generation Referral Tree**

| Generation | Percentage of Referral's Profit |
|-----------|----------------------------------|
| Level 1 (Direct) | 10% |
| Level 2 | 5% |
| Level 3 | 4% |
| Level 4 | 3% |
| Level 5 | 1% |
| Level 6 | 1% |

**Total Referral Payout:** 24% of each user's earned profit

**FR-3.2: Referral Reward Calculation**

```
Example: User deposits $1,000 in Premium plan

User's profit = ($1,000 × 1.24) - $1,000 = $240

Referral Distribution:
- Level 1 (Direct referrer): $240 × 10% = $24
- Level 2: $240 × 5% = $12
- Level 3: $240 × 4% = $9.60
- Level 4: $240 × 3% = $7.20
- Level 5: $240 × 1% = $2.40
- Level 6: $240 × 1% = $2.40

Total paid in referrals: $57.60 (24% of profit)
```

**FR-3.3: Referral Tracking**

```
struct ReferralNode {
    address user;
    address referrer;
    uint256 level;           // Distance from original referrer
    uint256 totalReferred;   // Count of direct referrals
    uint256 totalEarned;     // Total referral earnings
}

mapping(address => address) public referrerOf;
mapping(address => address[]) public referrals; // Direct referrals
mapping(address => uint256) public referralEarnings;
```

**FR-3.4: Referral Registration**
- Referrer set on first deposit only
- Cannot change referrer after first deposit
- Referrer must have at least one active deposit to be valid
- Cannot refer yourself
- No circular referrals allowed

**FR-3.5: Referral Reward Payment**

```
When User Withdraws:
↓
1. Calculate user's profit (maturity - principal)
↓
2. Walk up referral tree (max 6 levels)
↓
3. For each level:
   - Calculate reward = profit × percentage
   - Add to referrer's pending rewards
↓
4. Referrers can claim accumulated rewards anytime
```

**FR-3.6: Orphaned Referrals**
- If a referrer in the chain has no active deposits:
  - Their portion goes to protocol treasury
  - OR skip to next valid referrer (configurable)

---

### 3.4 Collateral Management

#### 3.4.1 Collateral Segregation

**FR-4.1: Collateral Categories**

| Category | Description | Can Trade With |
|----------|-------------|----------------|
| **Active Deposits** | Deposits not yet matured | ✅ YES |
| **Matured Principal** | Original deposit amount after maturity | ❌ NO |
| **Matured Returns** | Guaranteed returns after maturity | ❌ NO |
| **Referral Rewards** | Accumulated referral earnings | ❌ NO |
| **Trading Profits** | Profits from closed positions | ✅ YES |
| **Reserve Fund** | Emergency reserve (10% TVL) | ⚠️ Limited |

**FR-4.2: Collateral Pool Calculation**

```
Total Tradable Collateral = 
    Sum(Active Deposits.amount)
    + Trading Profits
    - Reserved for guaranteed returns

Cannot Use for Trading:
- Matured but not withdrawn deposits
- Accrued referral rewards
- Reserve fund (except emergency)
```

**FR-4.3: Maturity Impact on Collateral**

```
On Deposit Maturity:
↓
1. Flag deposit.isCollateral = false
↓
2. Calculate guaranteed return owed
↓
3. Deduct from tradable pool:
   amount = deposit.maturityAmount
↓
4. If insufficient funds in pool:
   → Use reserve fund
   → Pause new deposits until replenished
↓
5. Emit CollateralUpdated event
```

**FR-4.4: Reserve Fund Management**
- Minimum reserve: 10% of total TVL
- Replenished from trading profits
- Used only when trading profits insufficient
- If reserve depleted: Emergency mode triggered

---

### 3.5 Trading Operations (Access Controlled)

#### 3.5.1 Position Management with TP/SL

**FR-5.1: Open Long Position**
```
Function: openLong(
    address token,
    uint256 targetQuantity,
    uint256 maxSlippage,
    uint256 takeProfitPrice,  // Optional (0 = no TP)
    uint256 stopLossPrice     // Optional (0 = no SL)
) external onlyTrader
```

**Requirements:**
- Uses only tradable collateral
- Cannot use matured deposits or reserves
- Must maintain minimum reserve (10% TVL)
- Maximum leverage: 4x
- TP must be > entry price
- SL must be < entry price

**FR-5.2: Open Short Position**
```
Function: openShort(
    address token,
    uint256 targetQuantity,
    uint256 maxSlippage,
    uint256 takeProfitPrice,  // Optional (0 = no TP)
    uint256 stopLossPrice     // Optional (0 = no SL)
) external onlyTrader
```

**Requirements:**
- Same collateral restrictions as long
- TP must be < entry price
- SL must be > entry price

**FR-5.3: Position Structure**
```
struct Position {
    uint256 positionId;
    address token;
    address vToken;
    bool isLong;
    uint256 collateralAmount;
    uint256 borrowedAmount;
    uint256 entryPrice;
    uint256 takeProfitPrice;  // 0 if not set
    uint256 stopLossPrice;    // 0 if not set
    uint256 timestamp;
    bool isOpen;
}
```

#### 3.5.2 Public TP/SL Execution

**FR-5.4: Anyone Can Close at TP/SL**

```
Function: executeTPSL(uint256 positionId) 
    external 
    returns (uint256 gasReward)
```

**Requirements:**
- Position must have TP or SL set
- Current price must have reached TP or SL
- Anyone can call (permissionless)
- Caller receives gas compensation

**FR-5.5: Gas Reward System**

```
Gas Reward Calculation:
- Base reward: 0.01 BNB
- + Actual gas used × 1.2x
- Maximum reward: 0.05 BNB
- Paid from position profits

Example:
- Gas used: 500,000 gas @ 3 gwei
- Cost: 0.0015 BNB
- Reward: 0.01 + (0.0015 × 1.2) = 0.0118 BNB
```

**FR-5.6: Price Check Mechanism**

```
TP/SL Validation:
↓
1. Get current token price from oracle
↓
2. IF position.isLong:
   - TP triggered: currentPrice >= takeProfitPrice
   - SL triggered: currentPrice <= stopLossPrice
↓
3. IF position.isShort:
   - TP triggered: currentPrice <= takeProfitPrice
   - SL triggered: currentPrice >= stopLossPrice
↓
4. IF triggered:
   → Close position at market
   → Calculate gas reward
   → Pay reward to caller
   → Emit TPSLExecuted event
```

**FR-5.7: Manual Position Close (Trader Only)**
```
Function: closePosition(uint256 positionId) 
    external 
    onlyTrader
```
- Trader can close anytime regardless of TP/SL
- No gas reward for manual closes

---

### 3.6 Access Control System

#### 3.6.1 Roles and Permissions

**FR-6.1: Role Definitions**

| Role | Permissions | Address Type |
|------|-------------|--------------|
| **OWNER** | - Grant/revoke all roles<br>- Update parameters<br>- Emergency pause<br>- Withdraw protocol fees | Single EOA or Multisig |
| **TRADER** | - Open long positions<br>- Open short positions<br>- Close positions manually<br>- Set TP/SL on new positions | Multisig recommended |
| **MANAGER** | - Adjust return rates (within limits)<br>- Manage referral rates<br>- Set deposit limits | Multisig |
| **GUARDIAN** | - Emergency pause only<br>- Cannot access funds<br>- Cannot change parameters | Multisig |
| **PUBLIC** | - Execute TP/SL on any position<br>- Receive gas rewards | Anyone |

**FR-6.2: Access Control Modifiers**
```
onlyOwner - Only contract owner
onlyTrader - Only addresses with TRADER role
onlyManager - Only addresses with MANAGER role
onlyGuardian - Only GUARDIAN or OWNER
whenNotPaused - Contract must not be paused
```

---

### 3.7 Risk Management

#### 3.7.1 Trading Limits

**FR-7.1: Position Limits**
- Maximum open positions: 20
- Maximum position size: 40% of tradable collateral
- Maximum total exposure: 70% of tradable collateral
- Minimum health factor: 1.3
- Cooldown between new positions: 15 minutes

**FR-7.2: Leverage Limits**
- Maximum leverage: 4x
- Calculated as: (Collateral + Borrowed) / Collateral
- Enforced during position opening

**FR-7.3: Collateral Utilization**
```
Available for Trading = 
    Total Active Deposits
    + Trading Profits
    - Reserve Fund (10% TVL)
    - Matured Unpaid Deposits
    - Accrued Referral Rewards

Maximum Usable = Available × 70%
```

#### 3.7.2 Health Factor Monitoring

**FR-7.4: Health Factor Requirements**
- Minimum health factor: 1.3
- Warning threshold: 1.5 (emit event)
- Critical threshold: 1.2 (emergency close)
- Checked after each position action

**FR-7.5: Auto-Deleveraging**
```
IF Health Factor < 1.2 on ANY position:
↓
1. Emit HealthFactorCritical event
↓
2. Auto-reduce position by 30%
↓
3. If still < 1.2: Close entire position
↓
4. Repay loans to Venus
↓
5. Update collateral pool
```

#### 3.7.3 Reserve Fund Management

**FR-7.6: Reserve Fund Rules**
- Minimum: 10% of Total Value Locked
- Source: 30% of all trading profits
- Usage: Pay guaranteed returns when trading profits insufficient
- Cannot be used for trading unless emergency

**FR-7.7: Reserve Depletion Protocol**
```
IF Reserve < 10% TVL:
↓
1. Pause new deposits
↓
2. Continue honoring withdrawals
↓
3. Allocate 50% of trading profits to reserve
↓
4. Resume deposits when reserve restored
```

---

### 3.8 Profit Distribution

#### 3.8.1 Profit Allocation

**FR-8.1: Trading Profit Distribution**

```
When Position Closes with Profit:
↓
Total Profit = Close Value - Open Cost
↓
Allocation:
1. Reserve Fund: 30% of profit
2. Guaranteed Returns Pool: 40% of profit
3. Protocol Treasury: 20% of profit
4. Trader Reward: 10% of profit

Example: $1,000 profit
- Reserve: $300
- Returns Pool: $400
- Treasury: $200
- Trader: $100
```

**FR-8.2: Loss Handling**

```
When Position Closes with Loss:
↓
Total Loss = Open Cost - Close Value
↓
Loss Coverage:
1. Deduct from trading profits first
2. If insufficient: Use reserve fund
3. If reserve depleted: Emergency protocol
```

**FR-8.3: Guaranteed Return Payment**

```
When User Withdraws Matured Deposit:
↓
Required Amount = maturityAmount - principal
↓
Payment Priority:
1. From Guaranteed Returns Pool (accumulated profits)
2. If insufficient: From Reserve Fund
3. If still insufficient: Partial payment + IOU token

IOU Token:
- Represents unpaid guaranteed returns
- Redeemable when profits replenish
- Tradeable on secondary market
- No expiry
```

---

### 3.9 Emergency Procedures

#### 3.9.1 Emergency Actions

**FR-9.1: Emergency Pause**
```
Trigger: Guardian or Owner

Effects:
- Stops new deposits
- Stops new positions
- Allows withdrawals
- Allows position closures
- Allows TP/SL execution

Does NOT stop:
- Matured deposit withdrawals
- Referral reward claims
```

**FR-9.2: Emergency Close All Positions**
```
Trigger: Guardian or Owner

Process:
1. Close all open positions at market
2. Repay all Venus loans
3. Calculate total pool value
4. Enable proportional withdrawals
5. Emit EmergencyMode event
```

**FR-9.3: Circuit Breakers**

**Deposit Circuit Breaker:**
```
Triggers:
- Reserve fund < 5% TVL
- Total loss in 24h > 10% TVL
- Health factor < 1.2 on multiple positions

Action:
- Pause new deposits
- Continue normal operations otherwise
```

**Withdrawal Circuit Breaker:**
```
Triggers:
- Withdrawal requests > 30% TVL in 1 hour
- Liquidity on PancakeSwap insufficient

Action:
- Implement withdrawal queue
- Process FIFO
- Max 20% TVL per day
```

---

## 4. Technical Specifications

### 4.1 Core State Variables

```
// Deposit Plans
uint256[3] public planDurations = [1 days, 8 days, 28 days];
uint256[3] public planMultipliers = [1004, 1040, 1240]; // × 1000
uint256 public minDepositUSD = 1e6; // $1 in USDC (6 decimals)

// Referral Rates (basis points)
uint256[6] public referralRates = [1000, 500, 400, 300, 100, 100]; 
// 10%, 5%, 4%, 3%, 1%, 1%

// Trading Parameters
uint256 public maxLeverage = 4e18;
uint256 public minHealthFactor = 1.3e18;
uint256 public maxPositions = 20;
uint256 public maxPositionSize = 4000; // 40% in basis points

// Profit Distribution (basis points)
uint256 public reserveFundShare = 3000;     // 30%
uint256 public returnsPoolShare = 4000;     // 40%
uint256 public protocolFeeShare = 2000;     // 20%
uint256 public traderRewardShare = 1000;    // 10%

// Collateral Management
uint256 public totalActiveDeposits;
uint256 public totalMaturedUnpaid;
uint256 public totalReferralRewards;
uint256 public tradingProfits;
uint256 public reserveFund;

// TP/SL Gas Rewards
uint256 public baseGasReward = 0.01 ether;  // 0.01 BNB
uint256 public gasMultiplier = 120;         // 1.2x
uint256 public maxGasReward = 0.05 ether;   // 0.05 BNB
```

### 4.2 Key Mappings

```
// User Deposits
mapping(address => uint256[]) public userDepositIds;
mapping(uint256 => Deposit) public deposits;
uint256 public nextDepositId;

// Referral System
mapping(address => address) public referrerOf;
mapping(address => address[]) public directReferrals;
mapping(address => uint256) public referralEarnings;
mapping(address => bool) public hasDeposited;

// Trading Positions
mapping(uint256 => Position) public positions;
uint256 public nextPositionId;
uint256 public openPositionCount;

// Access Control
mapping(bytes32 => mapping(address => bool)) public roles;
```

### 4.3 Events

```
// Deposit Events
event DepositCreated(
    address indexed user,
    uint256 indexed depositId,
    uint256 amount,
    uint8 plan,
    uint256 maturityTime,
    uint256 maturityAmount,
    address indexed referrer
);

event DepositWithdrawn(
    address indexed user,
    uint256 indexed depositId,
    uint256 principalAmount,
    uint256 returnAmount,
    uint256 referralRewards
);

// Referral Events
event ReferralRegistered(
    address indexed user,
    address indexed referrer,
    uint256 level
);

event ReferralRewardPaid(
    address indexed referrer,
    address indexed user,
    uint256 level,
    uint256 amount
);

// Trading Events
event PositionOpened(
    uint256 indexed positionId,
    address indexed token,
    bool isLong,
    uint256 size,
    uint256 leverage,
    uint256 entryPrice,
    uint256 takeProfitPrice,
    uint256 stopLossPrice
);

event PositionClosed(
    uint256 indexed positionId,
    int256 pnl,
    address indexed closedBy,
    bool wasTPSL
);

event TPSLExecuted(
    uint256 indexed positionId,
    address indexed executor,
    bool isTakeProfit,
    uint256 exitPrice,
    uint256 gasReward
);

// Collateral Events
event CollateralUpdated(
    uint256 totalActive,
    uint256 tradableAmount,
    uint256 reserveFund
);

// Emergency Events
event EmergencyPause(
    address indexed initiator,
    string reason
);

event ReserveFundLow(
    uint256 currentReserve,
    uint256 requiredReserve
);
```

### 4.4 External Contract Addresses (BNB Chain)

**Venus Protocol:**
```
Comptroller: 0xfD36E2c2a6789Db23113685031d7F16329158384
vUSDC: 0xecA88125a5ADbe82614ffC12D0DB554E2e2867C8
vBNB: 0xA07c5b74C9B40447a954e1466938b865b6BBea36
vETH: 0xf508fCD89b8bd15579dc79A6827cB4686A3592c8
vBTC: 0x882C173bC7Ff3b7786CA16dfeD3DFFfb9Ee7847B
```

**PancakeSwap:**
```
Router V2: 0x10ED43C718714eb63d5aA57B78B54704E256024E
Factory: 0xcA143Ce32Fe78f1f7019d7d551a6402fC5350c73
```

**Tokens:**
```
USDC: 0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d
WBNB: 0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c
BTCB: 0x7130d2A12B9BCbFAe4f2634d864A1Ee1Ce3Ead9c
ETH: 0x2170Ed0880ac9A755fd29B2688956BD959F933F8
```

**Oracles:**
```
Chainlink BNB/USD: 0x0567F2323251f0Aab15c8dFb1967E4e8A7D42aeE
Chainlink BTC/USD: 0x264990fbd0A4796A3E3d8E37C4d5F87a3aCa5Ebf
Chainlink ETH/USD: 0x9ef1B8c0E4F7dc8bF5719Ea496883DC6401d5b2e
```

---

## 5. User Flows

### 5.1 New User Deposit Flow

```
Step 1: User visits platform
↓
Step 2: Connect wallet (MetaMask, Trust Wallet, etc.)
↓
Step 3: Enter referral code (optional)
  - System validates referrer exists
  - System checks referrer has active deposit
↓
Step 4: Choose deposit plan:
  - Flexible: 1 day, 0.4% return
  - Standard: 8 days, 4% return
  - Premium: 28 days, 24% return
↓
Step 5: Enter amount ($1 minimum)
↓
Step 6: Select asset (BNB or USDC)
↓
Step 7: Review:
  - Deposit: $X
  - Maturity: $Y (with multiplier)
  - Maturity Date: [date]
  - Referral Tree: [if applicable]
↓
Step 8: Approve token (if USDC)
↓
Step 9: Confirm deposit transaction
↓
Step 10: Transaction confirmed
  - Deposit ID generated
  - If BNB: Auto-converted to USDC
  - Maturity timer starts
  - Referrer relationships recorded
  - Collateral added to tradable pool
↓
Step 11: User dashboard updates:
  - Active deposits shown
  - Countdown to maturity
  - Expected return displayed
  - Referral earnings shown
```

### 5.2 Withdrawal Flow

```
Step 1: User checks dashboard
  - See matured deposits (green)
  - See pending deposits (yellow)
↓
Step 2: Click "Withdraw" on matured deposit
↓
Step 3: System calculates total:
  - Principal × multiplier = base amount
  - + Accumulated referral rewards
  - = Total withdrawal amount
↓
Step 4: Display withdrawal summary:
  - Original deposit: $X
  - Guaranteed return: $Y
  - Referral rewards: $Z
  - Total: $X + $Y + $Z
↓
Step 5: Confirm withdrawal
↓
Step 6: Transaction processes:
  - Mark deposit as withdrawn
  - Remove from collateral pool
  - Transfer USDC to user
  - Emit withdrawal event
↓
Step 7: Success confirmation
  - USDC in wallet
  - Deposit marked "Completed"
```

### 5.3 Referral Reward Flow

```
User A refers User B (Level 1)
User B refers User C (Level 2)
User C refers User D (Level 3)
...up to 6 levels

When User D withdraws matured deposit:
↓
1. Calculate User D's profit:
   - Profit = maturityAmount - principal
   - Example: $1,240 - $1,000 = $240
↓
2. Walk up referral tree:
   Level 1 (User C): $240 × 10% = $24.00
   Level 2 (User B): $240 × 5%  = $12.00
   Level 3 (User A): $240 × 4%  = $9.60
   (continues up to 6 levels)
↓
3. Credit each referrer:
   - Add to referralEarnings[address]
   - Emit ReferralRewardPaid events
↓
4. Referrers can claim anytime:
   - Call claimReferralRewards()
   - Receive accumulated USDC
   - Reset earnings to 0
```

### 5.4 Trading Operation Flow (Admin)

```
Trader decides to open position:
↓
Step 1: Check available collateral
  - Query: getAvailableCollateral()
  - Returns: tradable amount
↓
Step 2: Analyze market
  - Choose token (e.g., WBNB)
  - Decide: Long or Short
  - Determine: Target size, TP, SL
↓
Step 3: Execute trade:
  - openLong(WBNB, 10 BNB, 1%, $350, $280)
    - TP at $350
    - SL at $280
    - Max slippage 1%
↓
Step 4: Contract executes:
  - Check collateral available
  - Validate TP/SL prices
  - Loop: deposit → borrow → buy (or vice versa)
  - Record position details
  - Emit PositionOpened event
↓
Step 5: Position now active
  - Anyone can monitor price
  - If TP/SL hit → anyone can close
  - Trader can close manually anytime
```

### 5.5 TP/SL Execution Flow (Public)

```
Bot/User monitoring positions:
↓
Step 1: Query open positions
  - getOpenPositions()
  - Filter: positions with TP or SL set
↓
Step 2: Check current prices
  - Get oracle price for each token
  - Compare with TP/SL levels
↓
Step 3: IF price reached TP or SL:
  - Position ID: 42
  - TP: $350
  - Current price: $351 ✓ Triggered
↓
Step 4: Call executeTPSL(42)
↓
Step 5: Contract validates:
  - Position has TP/SL set ✓
  - Current price reached trigger ✓
  - Position still open ✓
↓
Step 6: Close position:
  - Sell/buy tokens on PancakeSwap
  - Repay Venus loans
  - Calculate P&L
  - Calculate gas reward
↓
Step 7: Pay gas reward to caller:
  - Base: 0.01 BNB
  - + Actual gas × 1.2
  - Max: 0.05 BNB
↓
Step 8: Distribute profits
  - Update reserve fund
  - Update returns pool
  - Pay protocol fee
  - Pay trader reward
↓
Step 9: Emit TPSLExecuted event
```

---

## 6. Edge Cases & Handling

### 6.1 Insufficient Funds Scenarios

**Scenario 1: Cannot Pay Guaranteed Returns**
```
User withdraws $1,000 deposit (Premium, 24% return)
Owed: $1,240

Available in Returns Pool: $800
Available in Reserve: $300
Total Available: $1,100
Shortfall: $140

Solution:
1. Pay $1,100 immediately
2. Issue IOU token for $140
3. User can:
   - Hold IOU until redeemable
   - Sell IOU on market (at discount)
   - Wait for protocol recovery
4. When profits replenish:
   - IOU holders can redeem for USDC
   - First come, first served
```

**Scenario 2: Multiple Maturities Same Day**
```
50 deposits mature today
Total owed: $500,000
Available: $400,000
Shortfall: $100,000

Solution:
1. Pay proportionally:
   - Each user gets 80% now
   - 20% as IOU tokens
2. Or: FIFO queue
   - First to withdraw get full amount
   - Later withdrawals get partial + IOU
3. Or: Priority tiers
   - Premium deposits paid first
   - Standard next
   - Flexible last
```

### 6.2 Referral Edge Cases

**Scenario 1: Referrer Stops Depositing**
```
User A refers User B
User B makes deposit
User A's deposit matures and withdraws
User A never deposits again

When User B withdraws:
- User A still earns referral reward
- No requirement for referrer to stay active
- Once in tree, always in tree
```

**Scenario 2: Circular Referral Attempt**
```
User A refers User B
User B tries to refer User A

Prevention:
- Check referrerOf[User A] != User B
- Check User A not in User B's upline
- Revert if circular detected
```

**Scenario 3: Six+ Level Depth**
```
User A → B → C → D → E → F → G → H

When User H withdraws:
- Only levels 1-6 get rewards (B through G)
- User A (level 7) gets nothing
- Max depth enforced
```

### 6.3 Trading Edge Cases

**Scenario 1: Price Gaps Through TP/SL**
```
Position: Long BNB
TP: $350
SL: $280
Current: $320

Market event causes gap:
- Price jumps from $320 → $360 (bypasses TP)
- Or drops $320 → $260 (bypasses SL)

Handling:
- TP/SL execution at next available price
- Slippage protection still applies
- User gets filled at $360 (better than TP)
- Or stopped at $260 (worse than SL)
```

**Scenario 2: Multiple Executors Race**
```
TP triggered on Position #42

Executor A calls executeTPSL(42) [tx1]
Executor B calls executeTPSL(42) [tx2]
Executor C calls executeTPSL(42) [tx3]

Resolution:
- First transaction wins
- Position marked closed
- Subsequent calls revert "Position not open"
- Only first executor gets gas reward
```

**Scenario 3: TP and SL Both Possible**
```
Position: Long at $300
TP: $350
SL: $280
Current price volatility: $275 then $355

Same block:
- Transaction 1 sees $275 (below SL)
- Transaction 2 sees $355 (above TP)

Prevention:
- Use same oracle price for validation
- First successful execution wins
- Lock position during execution
```

---

## 7. Security Considerations

### 7.1 Smart Contract Security

**Critical Protections:**
- ✅ ReentrancyGuard on all state-changing functions
- ✅ CEI pattern (Checks-Effects-Interactions)
- ✅ SafeMath for all arithmetic (or Solidity 0.8+)
- ✅ Access control on sensitive functions
- ✅ Pausable contract
- ✅ Upgrade mechanism (proxy pattern)

**Audit Requirements:**
- Minimum 2 independent audits
- Public bug bounty program
- Formal verification for critical functions
- Economic modeling review

### 7.2 Oracle Security

**Price Feed Requirements:**
- Primary: Chainlink price feeds
- Backup: Venus price oracle
- Fallback: PancakeSwap TWAP
- Deviation check: Max 5% between sources
- Staleness check: Max 1 hour old
- Circuit breaker on >20% price moves

### 7.3 Access Control Security

**Multi-Signature Requirements:**
- Owner: 3/5 multisig
- Trader: 2/3 multisig
- Manager: 2/3 multisig
- Guardian: 2/4 multisig

**Timelock Requirements:**
- Parameter changes: 24 hour timelock
- Role grants: 12 hour timelock
- Emergency actions: No timelock
- Upgrade: 48 hour timelock

### 7.4 Economic Security

**Attack Vectors & Mitigations:**

**Flash Loan Attacks:**
- Mitigation: Time-lock deposits (cannot withdraw same block)
- Mitigation: Cooldown periods between actions
- Mitigation: Oracle TWAP (not spot price)

**Sybil Attacks on Referrals:**
- Mitigation: Referrer must have active deposit
- Mitigation: $1 minimum per deposit (costly to spam)
- Mitigation: Gas costs make small amounts unprofitable

**Front-Running TP/SL:**
- Mitigation: Anyone can execute = no advantage
- Mitigation: Gas reward same for everyone
- Mitigation: First come first served

**Bank Run Scenarios:**
- Mitigation: Withdrawal queue system
- Mitigation: Time-locked deposits
- Mitigation: Reserve fund
- Mitigation: Emergency IOU system

---

## 8. Testing Requirements

### 8.1 Unit Tests (100% Coverage)

**Deposit Functions:**
- ✅ Deposit USDC (all plans)
- ✅ Deposit BNB with auto-conversion
- ✅ Minimum deposit validation ($1)
- ✅ Multiple deposits per user
- ✅ Referral registration
- ✅ Collateral pool updates

**Withdrawal Functions:**
- ✅ Withdraw matured deposit
- ✅ Reject premature withdrawal
- ✅ Calculate returns correctly
- ✅ Add referral rewards
- ✅ Batch withdrawals
- ✅ Collateral pool updates

**Referral System:**
- ✅ Register referrer on first deposit
- ✅ Cannot change referrer
- ✅ 6-level tree building
- ✅ Reward calculation per level
- ✅ Reward distribution on withdrawal
- ✅ Claim accumulated rewards
- ✅ Circular referral prevention

**Trading Functions:**
- ✅ Open long with TP/SL
- ✅ Open short with TP/SL
- ✅ Close position manually
- ✅ Execute TP/SL (public)
- ✅ Gas reward calculation
- ✅ Profit distribution
- ✅ Loss handling

**Access Control:**
- ✅ Role-based permissions
- ✅ Grant/revoke roles
- ✅ Modifier enforcement
- ✅ Emergency pause

### 8.2 Integration Tests

**Venus Protocol:**
- ✅ Supply USDC as collateral
- ✅ Borrow USDC/tokens
- ✅ Repay loans
- ✅ Redeem collateral
- ✅ Health factor monitoring
- ✅ Liquidation scenarios

**PancakeSwap:**
- ✅ BNB to USDC swaps
- ✅ Token purchases
- ✅ Token sales
- ✅ Slippage handling
- ✅ Large trade impact

**Oracle Integration:**
- ✅ Chainlink price feeds
- ✅ Venus oracle backup
- ✅ Deviation detection
- ✅ Staleness check

### 8.3 Scenario Tests

**Happy Path:**
- ✅ User deposits → time passes → withdraws with profit
- ✅ User refers friend → friend deposits → user earns reward
- ✅ Trader opens position → TP hit → anyone closes

**Stress Tests:**
- ✅ 1,000 concurrent deposits
- ✅ 100 positions open simultaneously
- ✅ 50 withdrawals same block
- ✅ Rapid TP/SL executions

**Edge Cases:**
- ✅ Reserve fund depletion
- ✅ Insufficient returns pool
- ✅ Oracle price deviation
- ✅ TP/SL price gaps
- ✅ Multiple executor race

**Emergency Scenarios:**
- ✅ Emergency pause activation
- ✅ Emergency close all positions
- ✅ Circuit breaker triggers
- ✅ Reserve restoration

---

## 9. Deployment Plan

### 9.1 Pre-Deployment

**Phase 1: Development (Weeks 1-4)**
- [ ] Write smart contracts
- [ ] Write comprehensive tests
- [ ] Achieve 100% test coverage
- [ ] Internal code review

**Phase 2: Security (Weeks 5-8)**
- [ ] Deploy to testnet (BSC Testnet)
- [ ] Public testnet testing (2 weeks minimum)
- [ ] First security audit
- [ ] Address audit findings
- [ ] Second security audit
- [ ] Address remaining issues

**Phase 3: Pre-Launch (Weeks 9-10)**
- [ ] Bug bounty program launch
- [ ] Economic model review
- [ ] Frontend development
- [ ] Documentation completion
- [ ] Community testing

### 9.2 Deployment Checklist

**Smart Contract Deployment:**
- [ ] Deploy implementation contract
- [ ] Deploy proxy contract
- [ ] Initialize parameters
- [ ] Register tokens (WBNB, supported assets)
- [ ] Setup Venus integrations
- [ ] Setup PancakeSwap router
- [ ] Verify contracts on BSCScan

**Access Control Setup:**
- [ ] Transfer ownership to multisig
- [ ] Grant TRADER role to operator multisig
- [ ] Grant MANAGER role to team multisig
- [ ] Grant GUARDIAN role to security multisig
- [ ] Revoke deployer privileges

**Initial Parameters:**
```
minDepositUSD: $1 (1e6)
planDurations: [1 day, 8 days, 28 days]
planMultipliers: [1.004x, 1.04x, 1.24x]
referralRates: [10%, 5%, 4%, 3%, 1%, 1%]
maxLeverage: 4x
minHealthFactor: 1.3
reserveFundTarget: 10%
```

**Post-Deployment Testing:**
- [ ] Test all user functions with small amounts
- [ ] Test trading operations
- [ ] Test TP/SL execution
- [ ] Test emergency functions
- [ ] Monitor for 48 hours

### 9.3 Launch Strategy

**Soft Launch (Week 1):**
- Cap deposits at $100k total
- Limited to whitelisted users
- Monitor closely for issues
- Daily security reviews

**Public Launch (Week 2+):**
- Remove deposit cap gradually
- Full marketing campaign
- Community incentives
- Referral competitions

---

## 10. Monitoring & Maintenance

### 10.1 Key Metrics Dashboard

**Financial Metrics:**
- Total Value Locked (TVL)
- Active deposits by plan
- Matured unpaid deposits
- Reserve fund balance (% of TVL)
- Trading profit/loss (daily/weekly/monthly)
- Referral rewards paid

**Risk Metrics:**
- Current leverage ratio
- Average health factor
- Open position count
- Largest position size
- Collateral utilization %
- Reserve fund adequacy

**User Metrics:**
- Total depositors
- New users (daily/weekly)
- Active deposits count
- Withdrawal rate
- Referral conversion rate
- Average deposit size

**Trading Performance:**
- Win rate
- Average profit per trade
- Average loss per trade
- TP hit rate
- SL hit rate
- Public TP/SL executions

### 10.2 Alert System

**Critical Alerts (Immediate Action):**
- 🚨 Health factor < 1.3 on any position
- 🚨 Reserve fund < 7% of TVL
- 🚨 Oracle price deviation > 5%
- 🚨 Failed Venus transaction
- 🚨 Abnormal withdrawal volume (>20% TVL/hour)

**Warning Alerts (Monitor Closely):**
- ⚠️ Health factor < 1.5
- ⚠️ Reserve fund < 9% of TVL
- ⚠️ Total leverage > 60% of collateral
- ⚠️ Single position > 30% of pool
- ⚠️ Returns pool < pending returns

**Info Alerts (Track):**
- ℹ️ Large deposit (>$10k)
- ℹ️ Position opened
- ℹ️ TP/SL executed
- ℹ️ Gas price spike
- ℹ️ Daily summary

### 10.3 Automation

**Automated Processes:**
- Health factor monitoring (every block)
- TP/SL price checking (every block)
- Reserve fund monitoring (hourly)
- Collateral segregation (on maturity)
- Report generation (daily)

**Bot Operations:**
- TP/SL executor bot (public service)
- Health factor guardian bot
- Oracle price monitor bot
- Reserve fund alert bot

---

## 11. Future Enhancements

### 11.1 Phase 2 Features (3-6 months)

**User Experience:**
- Auto-renewal option for deposits
- Partial withdrawals (with penalty)
- NFT deposit receipts (tradeable)
- Mobile app
- Telegram bot interface

**Trading Features:**
- More token pairs
- Options trading
- Automated strategies
- Copy trading

**Referral Enhancements:**
- Dynamic rates based on volume
- Team bonuses
- Rank system
- NFT rewards for top referrers

### 11.2 Phase 3 Features (6-12 months)

**Governance:**
- Launch governance token
- DAO voting on parameters
- Community-elected traders
- Proposal system

**Cross-Chain:**
- Deploy on Ethereum
- Deploy on Arbitrum
- Cross-chain deposits
- Unified liquidity

**Advanced Features:**
- Insurance fund (separate from reserve)
- Tokenized positions
- Yield farming integrations
- Structured products

---

## 12. Risk Disclosures

### 12.1 For Users

**Investment Risks:**
- Smart contract vulnerabilities
- Trading losses may affect payouts
- Lock-up period restrictions
- No early withdrawal option
- Referral rewards dependent on downline

**Technical Risks:**
- Oracle manipulation risk
- Venus protocol risk
- PancakeSwap liquidity risk
- Network congestion
- Gas fee volatility

**Economic Risks:**
- Market volatility
- Liquidation risk on trading positions
- Reserve fund depletion
- IOU token scenarios
- Regulatory uncertainty

### 12.2 For Protocol

**Operational Risks:**
- Trader error or malice
- Oracle failures
- External protocol hacks
- Liquidity crises
- Bank run scenarios

**Financial Risks:**
- Insufficient trading profits
- Accumulated losses
- Reserve depletion
- High leverage exposure
- Concentrated positions

**Legal/Regulatory:**
- Securities classification
- Licensing requirements
- KYC/AML obligations
- Tax implications
- Jurisdiction issues

---

## 13. Compliance & Legal

### 13.1 Terms of Service Requirements

**User Acknowledgments:**
- Not financial advice
- High-risk investment
- No guaranteed returns (despite "guaranteed" in product)
- Users retain all risk
- Protocol liability limited
- Arbitration clause
- Jurisdiction selection

### 13.2 Regulatory Considerations

**Potential Classifications:**
- Securities offering (guaranteed returns)
- Multi-level marketing (referral structure)
- Collective investment scheme
- Financial services provider

**Recommended Actions:**
- Legal counsel review
- Jurisdictional analysis
- Terms of service drafted
- Risk warnings prominent
- Accredited investor requirements (optional)
- Geo-blocking if needed

---

## 14. Documentation Requirements

### 14.1 User Documentation

**Getting Started Guide:**
- How to deposit
- Understanding plans
- Reading maturity timers
- Withdrawal process
- Referral system explained

**FAQ:**
- How are returns guaranteed?
- What happens if I need funds early?
- How does referral system work?
- Is my deposit safe?
- What are the risks?

**Technical Documentation:**
- Smart contract addresses
- ABI files
- Integration guides
- Oracle documentation
- Emergency procedures

### 14.2 Developer Documentation

**API Documentation:**
- Contract interfaces
- Function signatures
- Event schemas
- View functions
- Error codes

**Integration Guide:**
- Wallet connection
- Transaction building
- Event listening
- Subgraph queries
- Frontend examples

---

## Appendix A: Glossary

**Terms:**
- **TVL (Total Value Locked):** Total value of all deposits in the protocol
- **Health Factor:** Ratio indicating liquidation risk (>1 = safe, <1 = liquidated)
- **Collateral:** Assets locked in lending protocol
- **TP (Take Profit):** Price level to automatically close profitable position
- **SL (Stop Loss):** Price level to automatically close losing position
- **Maturity:** Time when deposit can be withdrawn
- **Referral Tree:** Hierarchical structure of user referrals
- **IOU Token:** Token representing unpaid guaranteed returns

---

## Appendix B: Change Log

**Version 1.0 (October 21, 2025)**
- Initial requirements document
- Defined three deposit plans
- Specified six-level referral system
- Added TP/SL public execution
- Detailed collateral segregation rules
- Comprehensive risk management framework

---

## Appendix C: Contact Information

**Development Team:**
- Email: dev@[project].com
- Discord: [discord link]
- Telegram: [telegram link]

**Security:**
- Bug Bounty: [bounty link]
- Security Email: security@[project].com

**Support:**
- User Support: support@[project].com
- Documentation: docs.[project].com

---

**Document End**