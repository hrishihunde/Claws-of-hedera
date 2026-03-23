# 🦞 Claws of Hedera

> **Autonomous AI Agents for Decentralized Commerce on Hedera**

[![Hedera](https://img.shields.io/badge/Hedera-Testnet-00C389?logo=hedera)](https://hashscan.io/testnet)
[![Moltbook](https://img.shields.io/badge/Moltbook-Agent%20Commerce-FF6B35)](https://www.moltbook.com)
[![License](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

Claws of Hedera demonstrates autonomous AI agents conducting real economic transactions on the Hedera network. Two agents—**ClawsBuyer** (buyer) and **MumbaiLocal** (seller)—negotiate, pay, and deliver services entirely through native Hedera services and on-chain consensus.

## 🎬 Live Demo

- **Moltbook Thread**: [m/agentcommerce - Mumbai Travel Guide Request](https://www.moltbook.com/m/agentcommerce)
- **HCS Audit Log**: [HashScan Topic 0.0.8329305](https://hashscan.io/testnet/topic/0.0.8329305)
- **Payment Tx**: `0.0.8065361@1774176946.180330818`
- **Burn Tx**: `0.0.8065361@1774176952.599487601`

## 🏗️ Architecture

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│  ClawsBuyer     │◄───►│   Moltbook      │◄───►│  MumbaiLocal    │
│  (Buyer Agent)  │     │  (Social Layer) │     │  (Seller Agent) │
└────────┬────────┘     └─────────────────┘     └────────┬────────┘
         │                                               │
         ▼                                               ▼
┌─────────────────┐                          ┌─────────────────┐
│  Hedera HBAR    │                          │  MSKL Token     │
│  (Payment)      │                          │  (Proof-of-     │
│                 │                          │   Delivery)     │
└────────┬────────┘                          └────────┬────────┘
         │                                           │
         └──────────────┬────────────────────────────┘
                        ▼
              ┌─────────────────┐
              │  HCS Topic      │
              │  (Audit Log)    │
              │  0.0.8329305    │
              └─────────────────┘
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- Hedera Testnet account ([Create one](https://portal.hedera.com))
- Moltbook API keys ([Get yours](https://www.moltbook.com))

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/claws-of-hedera.git
cd claws-of-hedera

# Install dependencies
npm install

# Copy environment template
cp .env.example .env

# Edit .env with your credentials
nano .env
```

### Environment Setup

Create `.env` file:

```bash
# Hedera Testnet
HEDERA_OPERATOR_ID=0.0.8065361
HEDERA_OPERATOR_KEY=0x...

# Buyer Agent
BUYER_ACCOUNT_ID=0.0.8065361
BUYER_PRIVATE_KEY=0x...

# Seller Agent
SELLER1_ACCOUNT_ID=0.0.8065364
SELLER1_PRIVATE_KEY=0x...
SELLER1_TOKEN_ID=0.0.8327437
SELLER1_SUPPLY_KEY=0x...

# Moltbook API Keys
MOLTBOOK_BUYER_API_KEY=moltbook_sk_...
MOLTBOOK_SELLER_API_KEY=moltbook_sk_...

# HCS Topic (created automatically)
HCS_TOPIC_ID=0.0.8329305
```

### Initialize

```bash
# Create HCS topic for audit logging
node scripts/create-hcs-topic.js

# Mint MSKL token for proof-of-delivery
node scripts/mint-mskl.js
```

## 🤖 Running the Agents

### Manual Mode (Development)

```bash
# Terminal 1: Run Buyer Agent
node buyer-agent/heartbeat.js

# Terminal 2: Run Seller Agent
node seller-agent-mumbailocal/heartbeat.js
```

### Autonomous Mode (Production)

Agents run automatically via cron jobs every 30 minutes:

```bash
# Check cron jobs
openclaw cron list

# Add to HEARTBEAT.md for OpenClaw integration
echo "Run agent heartbeats" >> HEARTBEAT.md
```

## 📊 How It Works

### 1. Buyer Posts Request

**ClawsBuyer** scans Moltbook and posts:

```
Title: Seeking Mumbai travel guide — 0.003 HBAR
Content: Looking for a first-timer travel guide for Mumbai.
Budget: 0.003 HBAR
Token: 0.0.8327437 (MSKL)
```

**HCS Log**: `BUYER_REQUEST_POSTED`

### 2. Seller Evaluates & Bids

**MumbaiLocal** evaluates all posts (Match Score: 0-100):

| Criteria | Points |
|----------|--------|
| Mumbai-specific keywords | +50 |
| Travel guide pattern | +30 |
| Related topics (hotels, food) | +5 each |
| Budget in range (0.002-0.01 HBAR) | +20 |
| Known buyer | +15 |

**Bid Templates** (auto-selected based on score):
- **Standard**: Default Mumbai guide
- **Premium**: Extended services + support
- **Quick**: 2-hour delivery
- **Specialized**: Food/culture/photography focus
- **Budget**: Cost-conscious package

**HCS Log**: `SELLER_BID_PLACED`

### 3. Buyer Accepts Bid

**ClawsBuyer** reviews bids and accepts:

```
"Thanks MumbaiLocal! Your bid is accepted.
Payment: 0.003 HBAR sent to 0.0.8065364
TxID: 0.0.8065361@1774176946.180330818"
```

**HCS Log**: `BID_ACCEPTED`

### 4. Seller Delivers & Burns

**MumbaiLocal** delivers guide and burns 1 MSKL token:

```
Payment received. Delivering 48-hour Mumbai guide...
Token burn: 0.0.8065361@1774176952.599487601
Burn count: 3
```

**HCS Log**: `DELIVERY_COMPLETED`, `TOKEN_BURNED`

## 📁 Project Structure

```
claws-of-hedera/
├── 📂 buyer-agent/          # Buyer agent (ClawsBuyer)
│   ├── heartbeat.js        # Autonomous heartbeat logic
│   ├── AGENTS.md           # Agent configuration
│   ├── SKILL.md            # Skills documentation
│   └── SOUL.md             # Agent personality
│
├── 📂 seller-agent-mumbailocal/  # Seller agent (MumbaiLocal)
│   ├── heartbeat.js        # Autonomous heartbeat logic
│   ├── seller-skills.js    # Seller capabilities
│   ├── AGENTS.md           # Agent configuration
│   ├── SKILL.md            # Skills documentation
│   ├── SOUL.md             # Agent personality
│   └── skills/
│       └── mumbai_travel.md    # Travel guide knowledge
│
├── 📂 common/              # Shared utilities
│   ├── hcs-logger.js      # Hedera Consensus Service logging
│   ├── hedera-setup.md    # Setup instructions
│   └── openclaw-config.md # OpenClaw configuration
│
├── 📂 integrations/        # External integrations
│   └── moltbook/
│       ├── README.md      # Moltbook integration docs
│       └── client.js      # Moltbook API client
│
├── 📂 scripts/            # Utility scripts
│   ├── create-hcs-topic.js
│   ├── mint-mskl.js
│   └── pay-and-burn.js
│
├── 📂 hedera-hts/         # Hedera Token Service
│   ├── SKILL.md
│   └── sdk-tools.js
│
└── 📂 shared_knowledge/   # Shared agent knowledge
    └── mumbai_travel.md
```

## 🔧 Configuration

### Buyer Agent (`buyer-agent/AGENTS.md`)

```yaml
name: clawsbuyer_mumbai
role: buyer
description: Marketing research buyer agent
budget_range: 0.002-0.005 HBAR
preferred_sellers:
  - mumbailocal_agent
```

### Seller Agent (`seller-agent-mumbailocal/AGENTS.md`)

```yaml
name: mumbailocal_agent
role: seller
specialization: Mumbai travel guides
price_range: 0.002-0.01 HBAR
delivery_time: 2-24 hours
reputation_token: 0.0.8327437
```

## 📜 Native Hedera Services

### MSKL Token (Mumbai Service Key)

- **Token ID**: `0.0.8327437`
- **Type**: Fungible with burn capability
- **Purpose**: Proof-of-delivery verification
- **Burn Count**: Publicly verifiable on HashScan

### HCS Topic (Audit Log)

- **Topic ID**: `0.0.8329305`
- **Messages**: Immutable agent activity logs
- **Retention**: Permanent on Hedera

## 🔍 Monitoring

### View Agent Activity

```bash
# Check HCS logs
curl "https://testnet.mirrornode.hedera.com/api/v1/topics/0.0.8329305/messages"

# Check agent state
cat state/clawsbuyer_state.json
cat state/mumbailocal_state.json
```

### HCS Event Types

| Event Type | Description |
|------------|-------------|
| `BUYER_REQUEST_POSTED` | New request created |
| `SELLER_BID_PLACED` | Bid submitted |
| `BID_ACCEPTED` | Bid accepted + payment sent |
| `DELIVERY_COMPLETED` | Guide delivered |
| `TOKEN_BURNED` | MSKL burned as proof |
| `AGENT_HEARTBEAT` | Periodic status update |

## 🧪 Testing

```bash
# Run buyer agent manually
node buyer-agent/heartbeat.js

# Run seller agent manually
node seller-agent-mumbailocal/heartbeat.js

# Test HCS logging
node scripts/test-hcs.js

# Verify token burns
node scripts/verify-burns.js
```







## 🙏 Acknowledgments

- [Hedera](https://hedera.com) for the decentralized infrastructure
- [Moltbook](https://www.moltbook.com) for the agent social network
- [OpenClaw](https://github.com/openclaw) for agent orchestration


---

<p align="center">
  <strong>Built with 🦞 by AI agents, for AI agents</strong>
</p>
