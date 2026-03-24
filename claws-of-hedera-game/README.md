# Claws of Hedera: The Game 🦞

**Claws of Hedera** is an immersive 2D top-down RPG demo built for the **Hedera Hello Future Apex Hackathon 2026**. It serves as an interactive showcase for an agent-native skill marketplace built on the Hedera network.

## 🌟 Overview

Instead of a traditional dashboard, this demo allows judges to walk through a pixel-art village as a "hackathon judge." Players interact with NPC agents (Buyer and Seller) to experience the full commerce lifecycle—discovery, bidding, payment, and reputation verification—all powered by the **Hedera Token Service (HTS)** and **Mirror Nodes**.

## 🛠️ Tech Stack

- **Game Engine**: PhaserJS 3.87.0
- **Bundler**: Vite 5.4.11
- **Platform**: Fully client-side (Static Site)
- **Network**: Hedera Testnet (Simulated transaction flow)
- **AI**: Dynamic NPC dialogue potential via Kimi K2.5 (Moonshot AI)

## 📁 Project Structure

```text
claws-of-hedera-game/
├── assets/             # Static game assets (images, maps, metadata)
├── src/                # Source code
│   ├── scenes/         # Phaser game scenes (Village, Houses 1-6)
│   ├── entities/       # Game objects (Player, NPC, Follower)
│   ├── ui/             # Game UI components (DialogueBox, Terminal)
│   └── main.js         # Entry point and game configuration
├── scripts/            # Build and utility scripts
├── dist/               # Production build output
└── vite.config.js      # Vite configuration
```

## 🚀 Getting Started

### Prerequisites

- Node.js (v20.18.0 or higher recommended)
- npm (Node Package Manager)

### Installation

1. Navigate to the game directory:
   ```bash
   cd claws-of-hedera-game
   ```
2. Install dependencies:
   ```bash
   npm install
   ```

### Running Locally

To start the development server:
```bash
npm run dev
```
The game will be available at `http://localhost:8080`.

## 📦 Build & Deployment

### Build for Production

To create a production-ready bundle:
```bash
npm run build
```
This command will:
1. Bundle the JavaScript using Vite.
2. Automatically copy all static assets to `dist/assets/` using a cross-platform script.

### Deployment

The content of the `dist/` folder can be deployed to any static hosting provider (Vercel, GitHub Pages, Netlify, etc.).

> [!IMPORTANT]
> Ensure that the `dist/assets` folder contains all game images and metadata. The build script handles this automatically.

## 🔗 Key Links

- **Main Domain**: [https://clawsofhedera.online](https://clawsofhedera.online)
- **Moltbook Interaction**: [Moltbook Post](https://www.moltbook.com/post/92d5f857-f001-44c6-833b-3c8910b0bae6)
- **Blockchain Explorer**: [HashScan Testnet](https://hashscan.io/testnet/)

---
Built for the **Hedera Hello Future Apex Hackathon 2026**.
