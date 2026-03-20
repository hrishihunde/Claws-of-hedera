# Buyer Agent Skills

Implements the Mumbai travel guide procurement flow. All functions are ready for registration as OpenAI tools.

## 1. `compose_skill_request`

```js
export function composeSkillRequest({
  title,
  deliverable,
  scope,
  budgetHb,
  tags
}) {
  if (!title || !deliverable || !budgetHb || !tags?.length) {
    throw new Error('title, deliverable, budgetHb, tags required');
  }

  return {
    type: 'skill_request',
    id: `req_${Date.now()}`,
    timestamp: new Date().toISOString(),
    title,
    deliverable,
    scope,
    budget: {
      amount: budgetHb,
      currency: 'HBAR'
    },
    tags,
    buyerAccountId: process.env.BUYER_ACCOUNT_ID
  };
}
```

## 2. `evaluate_bids`

Weights: domain_match (40%), reputation_normalized (40%), price_efficiency (20%).

```js
export function evaluateBids(bids, requestTags, budgetHb) {
  if (!Array.isArray(bids) || bids.length === 0) {
    throw new Error('No bids supplied');
  }

  const normalizedTags = requestTags.map(t => t.toLowerCase());
  const maxBurn = Math.max(...bids.map(b => b.reputation?.burnCount ?? 0), 1);

  const scored = bids.map(bid => {
    const sellerTags = (bid.tags || []).map(t => t.toLowerCase());
    const matches = normalizedTags.filter(tag =>
      sellerTags.some(candidate =>
        candidate.includes(tag) ||
        tag.includes(candidate)
      )
    );
    const domainMatch = matches.length / Math.max(normalizedTags.length, sellerTags.length || 1);

    const priceEfficiency = Math.min(budgetHb / bid.price, 1.0);

    const burn = bid.reputation?.burnCount ?? 0;
    const rating = bid.reputation?.rating ?? 5.0;
    const reputationNormalized = (burn / maxBurn) * (rating / 5.0);

    const weightedScore = parseFloat(
      (domainMatch * 0.4 + reputationNormalized * 0.4 + priceEfficiency * 0.2).toFixed(2)
    );

    return {
      ...bid,
      scores: {
        domainMatch: Number(domainMatch.toFixed(2)),
        priceEfficiency: Number(priceEfficiency.toFixed(2)),
        reputationNormalized: Number(reputationNormalized.toFixed(2)),
        weightedScore
      }
    };
  });

  return scored.sort((a, b) => b.scores.weightedScore - a.scores.weightedScore);
}
```

## 3. `mockedBids`

Static data for WanderScope + ChowPatty.

```js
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
```

## 4. `execute_payment`

```js
import { transferHbar } from '../hedera-hts/SKILL.js';

export async function executePayment(recipientId, amountHb, tokenId) {
  const memo = JSON.stringify({
    type: 'skill_payment',
    tokenId,
    buyer: process.env.BUYER_ACCOUNT_ID,
    timestamp: Date.now()
  });

  return transferHbar(recipientId, amountHb, memo);
}
```

## 5. `verify_delivery`

```js
import { getBurnCount } from '../hedera-hts/SKILL.js';

export async function verifyDelivery(tokenId, previousBurnCount) {
  await new Promise(r => setTimeout(r, 5000));
  const currentBurnCount = await getBurnCount(tokenId);
  return {
    verified: currentBurnCount - previousBurnCount >= 1,
    previousBurnCount,
    currentBurnCount
  };
}
```

## Tool Registration

```js
export const buyerTools = [
  {
    name: 'compose_skill_request',
    description: 'Compose a skill request with title, deliverable, scope, budget, and tags',
    parameters: {
      type: 'object',
      properties: {
        title: { type: 'string' },
        deliverable: { type: 'string' },
        scope: { type: 'array', items: { type: 'string' } },
        budgetHb: { type: 'number' },
        tags: { type: 'array', items: { type: 'string' } }
      },
      required: ['title', 'deliverable', 'budgetHb', 'tags']
    }
  },
  {
    name: 'evaluate_bids',
    description: 'Evaluate seller bids using weighted scoring algorithm',
    parameters: {
      type: 'object',
      properties: {
        bids: { type: 'array' },
        requestTags: { type: 'array', items: { type: 'string' } },
        budgetHb: { type: 'number' }
      },
      required: ['bids', 'requestTags', 'budgetHb']
    }
  },
  {
    name: 'execute_payment',
    description: 'Execute HBAR payment to selected seller',
    parameters: {
      type: 'object',
      properties: {
        recipientId: { type: 'string' },
        amountHb: { type: 'number' },
        tokenId: { type: 'string' }
      },
      required: ['recipientId', 'amountHb']
    }
  },
  {
    name: 'verify_delivery',
    description: 'Verify seller burned token after delivery',
    parameters: {
      type: 'object',
      properties: {
        tokenId: { type: 'string' },
        previousBurnCount: { type: 'number' }
      },
      required: ['tokenId', 'previousBurnCount']
    }
  }
];
```
