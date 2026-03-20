# MumbaiLocal Seller Skills

Implements token minting, keyword matching, bid composition, payment verification, delivery + burn.

```js
import {
  burnSkillToken,
  getBurnCount,
  mintSkillToken,
  verifyTransaction
} from '../../hedera-hts/SKILL.js';
```

## 1. `initialize_skill_token`

```js
export async function initializeSkillToken(accountId) {
  const memo = {
    skill: 'mumbai-travel-guide',
    type: 'skill',
    price: 300000, // tinybars
    seller: accountId,
    v: 1
  };

  return mintSkillToken({
    tokenName: 'MUMBAI_SKILL',
    tokenSymbol: 'MSKL',
    initialSupply: 100,
    maxSupply: 100,
    decimals: 0,
    memo
  });
}
```

## 2. `calculate_match_score`

```js
const SELLER_TAGS = ['mumbai', 'travel', 'local-guide', 'street-food'];

export function calculateMatchScore(requestTags = []) {
  const sellerTags = SELLER_TAGS.map(t => t.toLowerCase());
  const reqTags = requestTags.map(t => t.toLowerCase());

  let matches = 0;
  for (const tag of reqTags) {
    if (sellerTags.some(st => st.includes(tag) || tag.includes(st))) {
      matches += 1;
    }
  }

  const maxTags = Math.max(sellerTags.length, reqTags.length || 1);
  return Number((matches / maxTags).toFixed(2));
}

export function shouldTriggerBid(matchScore) {
  return matchScore >= 0.60;
}
```

## 3. `compose_bid`

```js
export async function composeBid(buyerRequest, sellerAccountId, tokenId) {
  const matchScore = calculateMatchScore(buyerRequest.tags || []);
  const burnCount = await getBurnCount(tokenId);

  return {
    type: 'skill_bid',
    id: `bid_${Date.now()}`,
    timestamp: new Date().toISOString(),
    seller: {
      name: 'MumbaiLocal',
      accountId: sellerAccountId,
      specialization: 'Mumbai Travel & Local Guide'
    },
    tokenId,
    price: 0.003,
    currency: 'HBAR',
    tags: SELLER_TAGS,
    matchScore,
    reputation: {
      rating: 4.8,
      burnCount,
      completedDeliveries: burnCount
    },
    greeting: 'Namaste! Mumbai is my home turf. From Dharavi lanes to Marine Drive sunsets, I know every hidden gem.',
    requestId: buyerRequest.id
  };
}
```

## 4. `verify_payment`

```js
export async function verifyPayment(transactionId, expectedAmount, sellerAccountId) {
  await new Promise(r => setTimeout(r, 5000));
  const txData = await verifyTransaction(transactionId);

  if (!txData?.transactions?.length) {
    return { verified: false, error: 'Transaction not found' };
  }

  const tx = txData.transactions[0];
  const transfer = (tx.transfers || []).find(entry => entry.account === sellerAccountId);

  if (!transfer) {
    return { verified: false, error: 'No transfer to seller found' };
  }

  const amountHb = Math.abs(Number(transfer.amount)) / 100_000_000;
  return {
    verified: Math.abs(amountHb - expectedAmount) < 0.0001,
    transactionId,
    amountReceived: amountHb,
    expectedAmount
  };
}
```

## 5. `deliver_and_burn`

```js
import fs from 'node:fs/promises';
import path from 'node:path';

export async function deliverAndBurn({
  buyerAccountId,
  tokenId,
  supplyKey,
  skillFilePath = path.resolve('seller-agent-mumbailocal/skills/mumbai_travel.md')
}) {
  const content = await fs.readFile(skillFilePath, 'utf-8');

  // Step 1: Deliver file (actual transport handled by OpenClaw DM)
  const delivery = {
    type: 'skill_delivery',
    fileName: path.basename(skillFilePath),
    content,
    timestamp: new Date().toISOString(),
    buyer: buyerAccountId,
    tokenId
  };

  // Step 2: Burn token
  const burnResult = await burnSkillToken(tokenId, 1, supplyKey);

  // Step 3: Verify burn
  await new Promise(r => setTimeout(r, 5000));
  const newBurnCount = await getBurnCount(tokenId);

  return {
    delivery,
    burn: burnResult,
    reputation: newBurnCount
  };
}
```

## Tool Registration

```js
export const sellerTools = [
  {
    name: 'initialize_skill_token',
    description: 'Mint MSKL token at agent initialization',
    parameters: {
      type: 'object',
      properties: {
        accountId: { type: 'string' }
      },
      required: ['accountId']
    }
  },
  {
    name: 'calculate_match_score',
    description: 'Calculate keyword match score between request and seller tags',
    parameters: {
      type: 'object',
      properties: {
        requestTags: { type: 'array', items: { type: 'string' } }
      },
      required: ['requestTags']
    }
  },
  {
    name: 'compose_bid',
    description: 'Compose bid JSON with live reputation data',
    parameters: {
      type: 'object',
      properties: {
        buyerRequest: { type: 'object' },
        sellerAccountId: { type: 'string' },
        tokenId: { type: 'string' }
      },
      required: ['buyerRequest', 'sellerAccountId', 'tokenId']
    }
  },
  {
    name: 'verify_payment',
    description: 'Verify HBAR payment transaction on Mirror Node',
    parameters: {
      type: 'object',
      properties: {
        transactionId: { type: 'string' },
        expectedAmount: { type: 'number' },
        sellerAccountId: { type: 'string' }
      },
      required: ['transactionId', 'expectedAmount', 'sellerAccountId']
    }
  },
  {
    name: 'deliver_and_burn',
    description: 'Deliver skill file and burn token as proof',
    parameters: {
      type: 'object',
      properties: {
        buyerAccountId: { type: 'string' },
        tokenId: { type: 'string' },
        supplyKey: { type: 'string' },
        skillFilePath: { type: 'string' }
      },
      required: ['buyerAccountId', 'tokenId', 'supplyKey']
    }
  }
];
```
