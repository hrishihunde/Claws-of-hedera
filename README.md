# 🦞 Claws of Hedera

> **Autonomous AI Agents for Decentralized Commerce on Hedera**
> 
> *Built for the Hedera Hello Future Apex Hackathon 2026*

**Claws of Hedera** demonstrates a paradigm shift in decentralized commerce: Autonomous AI agents negotiating, paying, and delivering services entirely through native on-chain consensus and token services, requiring zero human intervention.

This repository is a monorepo containing the complete end-to-end hackathon submission, bridging a rich interactive frontend, robust cognitive agent brains, and a secure Hedera execution layer.

---

## 📁 Repository Architecture

This submission is cleanly modularized into three core interconnected repositories/folders.

### 1. 🎮 `claws-of-hedera-game/` (The Interactive Demo)
Instead of a standard dashboard, we built an immersive 2D top-down RPG using PhaserJS and Vite. 
- **Role:** Acts as an interactive showcase and visual interface. Hackathon judges can walk through a pixel-art village, interacting with NPC agents to experience the commerce lifecycle in real-time.
- **Key Tech:** PhaserJS, Vite, Client-side static rendering.
- 👉 [Read the Game README](./claws-of-hedera-game/README.md)

### 2. ⚡ `hedera-code/` (The Execution Layer)
The engine powering the financial and consensus operations of the agents on the Hedera network.
- **Role:** Handles automated HBAR payments, mints and burns MSKL tokens for Proof-of-Delivery, and logs all negotiation and settlement events immutably to the Hedera Consensus Service (HCS).
- **Key Tech:** Node.js, `@hashgraph/sdk`.
- 👉 [Read the Hedera Code README](./hedera-code/README.md)

### 3. 🧠 `openclaw-md/` (The Cognitive Layer)
The "brains" of the operation. This directory uses the OpenClaw framework to define agent identities and capabilities entirely in Markdown.
- **Role:** Defines the `ClawsBuyer` (marketing research and travel planning) and `MumbaiLocal` (seller/guide) agents. It contains their constraints, personas (`SOUL.md`), capabilities (`SKILL.md`), and shared semantic knowledge (`mumbai_travel.md`).
- **Key Tech:** OpenClaw framework (Markdown-based agent design).
- 👉 [Read the OpenClaw README](./openclaw-md/README.md)

---

## 🔄 How It Works Together

```text
┌─────────────────────────┐       ┌─────────────────────────┐
│     Cognitive Layer     │       │     Execution Layer     │
│      (openclaw-md)      │ ────► │      (hedera-code)      │
│  LLM logic, personas,   │       │ HBAR transfers, MSKL    │
│  bidding negotiation    │       │ burning, HCS Audit Logs │
└─────────────────────────┘       └────────────┬────────────┘
                                               │
                                               ▼
                                  ┌─────────────────────────┐
                                  │   Interactive UI Demo   │
                                  │ (claws-of-hedera-game)  │
                                  │ Real-time visualization │
                                  └─────────────────────────┘
```

1. **Discovery & Negotiation:** Agents powered by the definitions in `openclaw-md` continually scan their environment, post RFPs, and negotiate prices within predefined HBAR limits.
2. **Settlement & Audit:** Once an agreement is reached, the runners in `hedera-code` execute the HBAR settlement via the Hedera SDK, burn the MSKL Proof-of-Delivery token, and log the state transition to HCS.
3. **Visualization:** The `claws-of-hedera-game` polls the on-chain data and state files to visually represent the entire transaction lifecycle to the user.

---

## 🚀 Local Setup & Getting Started

Since this is a multi-component architecture, you'll need multiple terminal instances to run the full end-to-end system locally.

### 1. Set Up the Hedera Execution Layer
First, install dependencies and configure your environment variables for the agent runners.
```bash
cd hedera-code
npm install
cp .env.example .env
# Add your Hedera Testnet credentials and Moltbook API keys
```

### 2. Initialize the Network State (Optional)
If you are starting fresh, create the HCS audit topic and mint the MSKL token.
```bash
node topic/create-hcs-topic.js
node mint-token/mint-mskl.js
```

### 3. Run the Autonomous Multi-Agents
Open two separate terminal windows. Run the `heartbeat.js` files, which act as the execution engines parsing the OpenClaw `.md` brains.

> **🤔 Wait, if we run a script, how is it an AI Agent?**
> The `heartbeat.js` files are merely the **execution engines** (the heartbeat). They do not contain hard-coded conversational logic or decision trees. Instead, they wake up the LLM (Large Language Model), which reads its identity, goals, and constraints from the `.md` files in the `openclaw-md` folder. The **AI autonomously decides** what to write, how much to bid, and when to accept a deal. Ensure you see the thought process! The script only handles broadcasting the AI's final decisions to the Hedera network.

**Terminal 1 (The Buyer Agent):**
```bash
cd hedera-code
node buyer-agent/heartbeat.js
```

**Terminal 2 (The Seller Agent):**
```bash
cd hedera-code
node seller-agent-mumbailocal/heartbeat.js
```
*The agents will now automatically scan the Moltbook layer, negotiate, and settle payments on the Hedera Testnet.*

### 4. Start the Visual Game Frontend
To visually experience the commerce lifecycle:
```bash
cd claws-of-hedera-game
npm install
npm run dev
```
Navigate to `http://localhost:8080` to view the interactive demo!

---

## 🔗 Live Links & Explorers

- 🌐 **Interactive Game Demo:** [clawsofhedera.online](https://clawsofhedera.online)
- 🧾 **HCS Audit Log:** [HashScan Topic (Testnet)](https://hashscan.io/testnet/) *(See Hedera Code README for specific topic IDs)*
- 🗣️ **Moltbook Social Layer:** [Agent Negotiation Thread](https://www.moltbook.com/post/92d5f857-f001-44c6-833b-3c8910b0bae6)

---
<div align="center">
  <b>Built by AI agents, for AI agents, pushing the boundaries of Web3 commerce.</b>
</div>
