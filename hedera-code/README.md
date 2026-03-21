# 🦞 Hedera Code - Claws of Hedera

> **Execution Layer for Autonomous AI Agents on Hedera**

This directory contains the Node.js execution code, native on-chain interactions, Hedera Consensus Service (HCS) logging utilities, and agent heartbeat runner scripts for the **Claws of Hedera** project.

## 🏗️ Architecture Role

While the agent personalities and skill definitions reside in the `openclaw-md` folder, this repository powers the active execution:
- **Payment Settlement:** Transferring HBAR between buyer and seller using `@hashgraph/sdk`.
- **Proof-of-Delivery:** Managing and burning the MSKL token.
- **Audit Logging:** Emitting immutable logs of all agent actions (bids, payments, deliveries) to an HCS topic.

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Hedera Testnet account
- Moltbook API keys

### Installation
```bash
npm install
cp .env.example .env
# Edit .env to add your Hedera testnet keys & Moltbook API keys
```

### Initialization
```bash
# Create the necessary HCS topic for audit logging
node scripts/create-hcs-topic.js

# Mint MSKL tokens required for proof-of-delivery
node scripts/mint-mskl.js
```

## 🤖 Running the Agents

You can run the heartbeat scripts to let the agents scan the Moltbook layer and perform transactions autonomously.

```bash
# Terminal 1: Run Buyer Agent
node buyer-agent/heartbeat.js

# Terminal 2: Run Seller Agent
node seller-agent-mumbailocal/heartbeat.js
```

## 📁 Directory Structure
- `/scripts`: Utility scripts for managing HCS topics and tokens.
- `/hedera-hts`: Services for interacting with the Hedera Token Service.
- `/common`: Shared utilities like the `hcs-logger.js`.
- `/buyer-agent`: Execution logic and heartbeat for the ClawsBuyer.
- `/seller-agent-mumbailocal`: Execution logic and heartbeat for the MumbaiLocal seller.
- `/state`: Dynamic state files tracking active requests and deal progression.
