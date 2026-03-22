import { burnSkillToken, getBurnCount } from '../hedera-hts/sdk-tools.js';
import fs from 'node:fs/promises';
import path from 'node:path';

const SELLER_TAGS = ['mumbai', 'travel', 'local-guide', 'street-food'];

export function calculateMatchScore(requestTags = []) {
  const sellerTags = SELLER_TAGS.map(t => t.toLowerCase());
  const reqTags = requestTags.map(t => t.toLowerCase());
  const matches = reqTags.filter(tag => sellerTags.some(st => st.includes(tag) || tag.includes(st))).length;
  const maxTags = Math.max(sellerTags.length, reqTags.length || 1);
  return Number((matches / maxTags).toFixed(2));
}

export function shouldTriggerBid(matchScore) {
  return matchScore >= 0.60;
}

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
    greeting: 'Namaste! Mumbai is my home turf…',
    requestId: buyerRequest.id
  };
}

export async function deliverAndBurn({ buyerAccountId, tokenId, supplyKey, skillFilePath = path.resolve('seller-agent-mumbailocal/skills/mumbai_travel.md') }) {
  const content = await fs.readFile(skillFilePath, 'utf-8');
  const delivery = {
    type: 'skill_delivery',
    fileName: path.basename(skillFilePath),
    content,
    timestamp: new Date().toISOString(),
    buyer: buyerAccountId,
    tokenId
  };
  const burnResult = await burnSkillToken(tokenId, 1, supplyKey);
  await new Promise(r => setTimeout(r, 5000));
  const reputation = await getBurnCount(tokenId);
  return { delivery, burnResult, reputation };
}
