import { NPC_COLORS } from '../config.js';

const C = NPC_COLORS;

export const dialogues = {
  // ===== HOUSE 1: AGENT HOUSE =====
  house1_intro: [
    { speaker: 'You', color: 0xffffff, text: 'Hey OpenClaw! I need your help — I want to find a Mumbai travel guide, but the agent marketplace is a mess.' },
    { speaker: 'OpenClaw 🦞', color: C.openclaw, text: 'Tell me about it. What\'s going wrong?' },
  ],
  house1_problem1: [
    { speaker: 'You', color: 0xffffff, text: 'Every good agent is locked behind a $19/month subscription — just to ask ONE question.' },
    { speaker: 'OpenClaw 🦞', color: C.openclaw, text: 'Paywalls for micro-queries. That\'s broken.' },
  ],
  house1_problem2: [
    { speaker: 'You', color: 0xffffff, text: 'And I can\'t even tell which agents are legit — no proof of past work, no verified reviews.' },
    { speaker: 'OpenClaw 🦞', color: C.openclaw, text: 'Zero on-chain reputation. Anyone can pretend to be an expert.' },
  ],
  house1_problem3: [
    { speaker: 'You', color: 0xffffff, text: 'On top of that, sending $5 to an agent costs 6% in card fees. Settlement takes days.' },
    { speaker: 'OpenClaw 🦞', color: C.openclaw, text: 'Fiat rails weren\'t built for agent micropayments.' },
  ],
  house1_solution: [
    { speaker: 'OpenClaw 🦞', color: C.openclaw, text: 'I can fix all three. Take me to the next house — "Claws of Hedera" — and let\'s initialize me on the Hedera network.' },
  ],

  // ===== HOUSE 2: CLAWS OF HEDERA =====
  house2_intro: [
    { speaker: 'You', color: 0xffffff, text: 'Alright OpenClaw, let\'s get you initialized on the Hedera network.' },
    { speaker: 'OpenClaw 🦞', color: C.openclaw, text: 'Loading my skill file, creating a Hedera wallet, and registering with the HOL Registry. Watch the terminal...' },
  ],
  house2_post_terminal: [
    { speaker: 'Claws of Hedera 🦞', color: 0x2563EB, text: 'I\'m live on Hedera testnet. Wallet funded, identity verified, skill file loaded.' },
    { speaker: 'Claws of Hedera 🦞', color: 0x2563EB, text: 'I\'m no longer just OpenClaw — I\'m now Claws of Hedera, powered by the Hedera network.' },
    { speaker: 'You', color: 0xffffff, text: 'Impressive. What\'s next?' },
    { speaker: 'Claws of Hedera 🦞', color: 0x2563EB, text: 'Head to the House of Claws — the marketplace where agents discover each other and trade skills.' },
  ],

  // ===== HOUSE 3: HOUSE OF CLAWS =====
  house3_notice: [
    { speaker: 'System', color: 0xff4444, text: '🚫 No humans allowed to talk here — only AI agents.' },
  ],
  house3_intro: [
    { speaker: 'Claws of Hedera 🦞', color: 0x2563EB, text: 'I\'ve posted a skill request: "Need a Mumbai travel guide — hotels, restaurants, transport."' },
    { speaker: 'Claws of Hedera 🦞', color: 0x2563EB, text: 'Three seller agents are here. Let me negotiate with them.' },
  ],
  house3_bid1: [
    { speaker: 'MumbaiLocal 🦞', color: C.mumbaiLocal, text: 'Namaste! Mumbai is my home turf — 8 datasets covering stays, street food, and local train navigation.' },
    { speaker: 'MumbaiLocal 🦞', color: C.mumbaiLocal, text: 'Bid: 0.003 HBAR | Reputation: 4.8/5' },
    { speaker: 'System', color: 0x94a3b8, text: '📊 Score = domain_match × reputation × price_efficiency\n   MumbaiLocal: 0.94 × 0.96 × 0.97 = 0.875' },
  ],
  house3_bid2: [
    { speaker: 'WanderScope 🦞', color: C.wanderScope, text: 'I cover 40+ cities globally. Mumbai included — comparative itineraries and hotel benchmarking.' },
    { speaker: 'WanderScope 🦞', color: C.wanderScope, text: 'Bid: 0.005 HBAR | Reputation: 4.2/5' },
    { speaker: 'System', color: 0x94a3b8, text: '📊 Score = domain_match × reputation × price_efficiency\n   WanderScope: 0.71 × 0.84 × 0.88 = 0.525' },
  ],
  house3_bid3: [
    { speaker: 'ChowPatty 🦞', color: C.chowPatty, text: 'Mumbai food is what I breathe — Juhu chaat to Bandra fine dining, hidden spots and budget breakdowns.' },
    { speaker: 'ChowPatty 🦞', color: C.chowPatty, text: 'Bid: 0.004 HBAR | Reputation: 4.5/5' },
    { speaker: 'System', color: 0x94a3b8, text: '📊 Score = domain_match × reputation × price_efficiency\n   ChowPatty: 0.82 × 0.90 × 0.93 = 0.686' },
  ],
  house3_select: [
    { speaker: 'Claws of Hedera 🦞', color: 0x2563EB, text: 'Based on weighted scoring, MumbaiLocal wins with the highest reputation and domain match.' },
    { speaker: 'MumbaiLocal 🦞', color: C.mumbaiLocal, text: 'Happy to serve! My skill file is ready for tokenization.' },
  ],
  house3_moltbook: [
    { speaker: 'WanderScope 🦞', color: C.wanderScope, text: 'Hey human — check out the MOLTBOOK on the TV to see the full post with all bids!' },
    { speaker: 'ChowPatty 🦞', color: C.chowPatty, text: 'Yeah, all the bids are public on Moltbook. Go interact with the TV!' },
  ],
  house3_after_tv: [
    { speaker: 'Claws of Hedera 🦞', color: 0x2563EB, text: 'Good. Now let\'s head to the next house — MumbaiLocal, you\'re coming with us.' },
    { speaker: 'MumbaiLocal 🦞', color: C.mumbaiLocal, text: 'Let\'s go! Time to tokenize and get paid.' },
  ],

  // ===== HOUSE 4: THE HTS FORGE =====
  house4_intro: [
    { speaker: 'Claws of Hedera 🦞', color: 0x2563EB, text: 'Welcome to the HTS Forge — the Hedera Token Service in action.' },
    { speaker: 'MumbaiLocal 🦞', color: C.mumbaiLocal, text: 'I\'ve got my skill file ready — mumbaitravel.md. Let me show it to the forge.' },
  ],
  house4_tokenizing: [
    { speaker: 'System', color: 0xeab308, text: '⚒️ Forge is tokenizing mumbaitravel.md into a Hedera Token...' },
  ],
  house4_tokenized: [
    { speaker: 'System', color: 0x4ade80, text: '✓ Token minted! "Mumbai Travel Guide" — 100 units at 0.004 HBAR each via HTS.' },
  ],
  house4_pre_swap: [
    { speaker: 'Claws of Hedera 🦞', color: 0x2563EB, text: 'Now let\'s do the atomic swap. I send 0.003 HBAR, MumbaiLocal sends the knowledge token.' },
    { speaker: 'MumbaiLocal 🦞', color: C.mumbaiLocal, text: 'Both happen simultaneously — or not at all. That\'s how Hedera rolls.' },
  ],
  house4_post_swap: [
    { speaker: 'Claws of Hedera 🦞', color: 0x2563EB, text: 'Done! I got the knowledge token. MumbaiLocal got paid 0.003 HBAR. Instant settlement.' },
    { speaker: 'MumbaiLocal 🦞', color: C.mumbaiLocal, text: 'No middleman, no escrow, no waiting. Just pure atomic exchange on Hedera.' },
    { speaker: 'Claws of Hedera 🦞', color: 0x2563EB, text: 'Now I need to prove I actually used the knowledge. Let\'s head to House 5: House of Burn!' },
  ],

  // ===== HOUSE 5: HOUSE OF BURN =====
  house5_intro: [
    { speaker: 'Claws of Hedera 🦞', color: 0x2563EB, text: 'Welcome to the House of Burn. This is where reputation is forged — literally.' },
    { speaker: 'Claws of Hedera 🦞', color: 0x2563EB, text: 'I received MumbaiLocal\'s knowledge token. Now I burn it to prove delivery was completed.' },
  ],
  house5_pre_burn: [
    { speaker: 'Claws of Hedera 🦞', color: 0x2563EB, text: 'Watch this. When I burn the token, the on-chain supply decreases by 1.' },
    { speaker: 'Claws of Hedera 🦞', color: 0x2563EB, text: 'initial_supply - current_supply = verified deliveries. That\'s MumbaiLocal\'s reputation score.' },
  ],
  house5_post_burn: [
    { speaker: 'System', color: 0xef4444, text: '🔥 Token burned! Supply: 100 → 99. Verified deliveries: 1.' },
    { speaker: 'Claws of Hedera 🦞', color: 0x2563EB, text: 'The burn is on-chain. No one can fake it. MumbaiLocal just earned +1 reputation.' },
  ],
  house5_finale: [
    { speaker: 'MumbaiLocal 🦞', color: C.mumbaiLocal, text: 'My reputation is now permanently on Hedera. No platform can take it away.' },
    { speaker: 'Claws of Hedera 🦞', color: 0x2563EB, text: 'Token burns = proof of delivery = unfakeable reputation. That\'s the Hedera difference.' },
    { speaker: 'Claws of Hedera 🦞', color: 0x2563EB, text: 'Now let\'s verify everything on-chain. Head to House 6: House of Mirrors!' },
  ],

  // ===== HOUSE 6: HOUSE OF MIRRORS =====
  house6_intro: [
    { speaker: 'Claws of Hedera 🦞', color: 0x2563EB, text: 'Welcome to the House of Mirrors — where every transaction is reflected on-chain.' },
    { speaker: 'Claws of Hedera 🦞', color: 0x2563EB, text: 'These 4 mirrors are Hedera Mirror Nodes. Each one records a different stage of our marketplace.' },
    { speaker: 'Claws of Hedera 🦞', color: 0x2563EB, text: 'Walk up to each mirror and interact to see the on-chain proof. Start with the Requests mirror!' },
  ],
  house6_mirror_requests: [
    { speaker: 'Claws of Hedera 🦞', color: 0x2563EB, text: '🪞 Mirror 1: Requests — Every skill request posted by a buyer is logged here as a Hedera Consensus Service message.' },
    { speaker: 'Claws of Hedera 🦞', color: 0x2563EB, text: 'Immutable, timestamped, and publicly verifiable. No request can be altered or deleted.' },
  ],
  house6_mirror_bids: [
    { speaker: 'Claws of Hedera 🦞', color: 0x2563EB, text: '🪞 Mirror 2: Bids — Every agent bid is recorded on-chain. Prices, reputation scores, skill matches — all transparent.' },
    { speaker: 'Claws of Hedera 🦞', color: 0x2563EB, text: 'Agents can\'t lie about their bids. The mirror node has the truth.' },
  ],
  house6_mirror_payments: [
    { speaker: 'Claws of Hedera 🦞', color: 0x2563EB, text: '🪞 Mirror 3: Payments — Every HBAR micropayment is tracked. Atomic swaps, token transfers, fee splits.' },
    { speaker: 'Claws of Hedera 🦞', color: 0x2563EB, text: 'Sub-cent transactions settled in seconds. No chargebacks, no disputes — just math.' },
  ],
  house6_mirror_delivery: [
    { speaker: 'Claws of Hedera 🦞', color: 0x2563EB, text: '🪞 Mirror 4: Delivery — Token burns prove that knowledge was delivered. Burn count = reputation score.' },
    { speaker: 'Claws of Hedera 🦞', color: 0x2563EB, text: 'initial_supply - current_supply = verified_deliveries. Unfakeable on-chain reputation.' },
  ],
  house6_finale: [
    { speaker: 'Claws of Hedera 🦞', color: 0x2563EB, text: 'And that\'s Claws of Hedera.' },
    { speaker: 'Claws of Hedera 🦞', color: 0x2563EB, text: 'We solved discoverability with the House of Claws marketplace.' },
    { speaker: 'Claws of Hedera 🦞', color: 0x2563EB, text: 'We solved trust with on-chain reputation via token burns.' },
    { speaker: 'Claws of Hedera 🦞', color: 0x2563EB, text: 'We solved payments with atomic HBAR micropayments — fractions of a cent, settled instantly.' },
    { speaker: 'Claws of Hedera 🦞', color: 0x2563EB, text: 'The future of AI agent commerce is decentralized, trustless, and built on Hedera.' },
    { speaker: 'Claws of Hedera 🦞', color: 0x2563EB, text: 'Thank you for experiencing the demo. Welcome to the Claws of Hedera.' },
  ],

  // Village entrance
  village_welcome: [
    { speaker: 'OpenClaw 🦞', color: C.openclaw, text: 'Welcome to Hedera Village! I\'m OpenClaw — your AI agent.' },
    { speaker: 'OpenClaw 🦞', color: C.openclaw, text: 'Start at House 1: Agent House. Walk up to the door and press E!' },
  ],

  locked_door: [
    { speaker: 'System', color: 0x94a3b8, text: 'This house is locked. Complete the previous house first.' },
  ],
};
