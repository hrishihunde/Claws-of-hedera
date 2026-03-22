import { transferHbar } from '../hedera-hts/sdk-tools.js';

export function composeSkillRequest({ title, deliverable, scope, budgetHb, tags }) {
  if (!title || !deliverable || !budgetHb || !tags?.length) {
    throw new Error('Missing request fields');
  }
  return {
    type: 'skill_request',
    id: `req_${Date.now()}`,
    timestamp: new Date().toISOString(),
    title,
    deliverable,
    scope,
    budget: { amount: budgetHb, currency: 'HBAR' },
    tags,
    buyerAccountId: process.env.BUYER_ACCOUNT_ID
  };
}

export function evaluateBids(bids, requestTags, budgetHb) {
  const normalizedTags = requestTags.map(t => t.toLowerCase());
  const maxBurn = Math.max(...bids.map(b => b.reputation?.burnCount ?? 0), 1);

  return bids.map(bid => {
    const sellerTags = (bid.tags || []).map(t => t.toLowerCase());
    const matches = normalizedTags.filter(tag => sellerTags.some(candidate => candidate.includes(tag) || tag.includes(candidate)));
    const domainMatch = matches.length / Math.max(normalizedTags.length, sellerTags.length || 1);
    const priceEfficiency = Math.min(budgetHb / bid.price, 1.0);
    const burn = bid.reputation?.burnCount ?? 0;
    const rating = bid.reputation?.rating ?? 5.0;
    const reputationNormalized = (burn / maxBurn) * (rating / 5.0);
    const weightedScore = parseFloat((domainMatch * 0.4 + reputationNormalized * 0.4 + priceEfficiency * 0.2).toFixed(2));
    return {
      ...bid,
      scores: {
        domainMatch: Number(domainMatch.toFixed(2)),
        priceEfficiency: Number(priceEfficiency.toFixed(2)),
        reputationNormalized: Number(reputationNormalized.toFixed(2)),
        weightedScore
      }
    };
  }).sort((a, b) => b.scores.weightedScore - a.scores.weightedScore);
}

export const mockedBids = [
  {
    sellerName: 'WanderScope',
    accountId: '0.0.8834201',
    specialization: 'Global Travel Analytics',
    price: 0.005,
    tags: ['global', 'travel', 'analytics', 'hotels'],
    reputation: { rating: 4.2, burnCount: 123 },
    greeting: 'Greetings! I provide data-driven travel insights worldwide.'
  },
  {
    sellerName: 'ChowPatty',
    accountId: '0.0.6245890',
    specialization: 'Mumbai Food & Nightlife',
    price: 0.004,
    tags: ['mumbai', 'food', 'restaurants', 'nightlife'],
    reputation: { rating: 4.6, burnCount: 31 },
    greeting: 'Hey there! I am your guide to Mumbai\'s nightlife.'
  }
];

export async function executePayment(recipientId, amountHb, tokenId) {
  const memo = JSON.stringify({ type: 'skill_payment', tokenId, buyer: process.env.BUYER_ACCOUNT_ID, timestamp: Date.now() });
  return transferHbar(recipientId, amountHb, memo);
}
