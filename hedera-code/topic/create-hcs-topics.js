#!/usr/bin/env node
/**
 * Create 4 Separate HCS Topics for Different Event Types
 * 
 * Topic 1: Requests (0.0.xxxxx)
 * Topic 2: Bids (0.0.xxxxx)
 * Topic 3: Payments (0.0.xxxxx)
 * Topic 4: Deliveries (0.0.xxxxx)
 */

import { Client, TopicCreateTransaction } from '@hashgraph/sdk';
import dotenv from 'dotenv';
dotenv.config();

async function createTopic(client, name, description) {
  console.log(`\n📝 Creating topic: ${name}`);
  console.log(`   Description: ${description}`);
  
  const transaction = new TopicCreateTransaction()
    .setTopicMemo(description);

  const response = await transaction.execute(client);
  const receipt = await response.getReceipt(client);
  const topicId = receipt.topicId.toString();

  console.log(`   ✅ Created: ${topicId}`);
  console.log(`   🔗 HashScan: https://hashscan.io/testnet/topic/${topicId}`);
  
  return topicId;
}

async function main() {
  const operatorId = process.env.HEDERA_OPERATOR_ID;
  const operatorKey = process.env.HEDERA_OPERATOR_KEY;

  if (!operatorId || !operatorKey) {
    console.error('❌ HEDERA_OPERATOR_ID and HEDERA_OPERATOR_KEY must be set');
    process.exit(1);
  }

  const client = Client.forTestnet();
  const keyString = operatorKey.startsWith('0x') ? operatorKey.slice(2) : operatorKey;
  const { PrivateKey } = await import('@hashgraph/sdk');
  const privateKey = PrivateKey.fromStringECDSA(keyString);
  client.setOperator(operatorId, privateKey);

  console.log(`${'='.repeat(60)}`);
  console.log('Creating 4 HCS Topics for Claws of Hedera');
  console.log(`${'='.repeat(60)}`);

  const topics = {};

  // Topic 1: Requests
  topics.requests = await createTopic(
    client,
    'Claws Requests',
    'Claws of Hedera - Buyer Requests Topic'
  );

  // Topic 2: Bids
  topics.bids = await createTopic(
    client,
    'Claws Bids',
    'Claws of Hedera - Seller Bids Topic'
  );

  // Topic 3: Payments
  topics.payments = await createTopic(
    client,
    'Claws Payments',
    'Claws of Hedera - Payment Transactions Topic'
  );

  // Topic 4: Deliveries
  topics.deliveries = await createTopic(
    client,
    'Claws Deliveries',
    'Claws of Hedera - Delivery Confirmations Topic'
  );

  console.log(`\n${'='.repeat(60)}`);
  console.log('✅ All Topics Created!');
  console.log(`${'='.repeat(60)}\n`);

  console.log('Add these to your .env file:\n');
  console.log(`HCS_REQUESTS_TOPIC_ID=${topics.requests}`);
  console.log(`HCS_BIDS_TOPIC_ID=${topics.bids}`);
  console.log(`HCS_PAYMENTS_TOPIC_ID=${topics.payments}`);
  console.log(`HCS_DELIVERIES_TOPIC_ID=${topics.deliveries}\n`);

  // Save to file
  const fs = await import('fs');
  const envContent = `
# HCS Topics (Created: ${new Date().toISOString()})
HCS_REQUESTS_TOPIC_ID=${topics.requests}
HCS_BIDS_TOPIC_ID=${topics.bids}
HCS_PAYMENTS_TOPIC_ID=${topics.payments}
HCS_DELIVERIES_TOPIC_ID=${topics.deliveries}
`;

  fs.appendFileSync('.env', envContent);
  console.log('✅ Topics saved to .env file\n');
}

main().catch(console.error);
