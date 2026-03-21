#!/usr/bin/env node
/**
 * Create HCS Topic for Agent Activity Logging
 */

import { Client, TopicCreateTransaction, PrivateKey } from '@hashgraph/sdk';
import dotenv from 'dotenv';
dotenv.config();

async function createHCSTopic() {
  const operatorId = process.env.HEDERA_OPERATOR_ID;
  const operatorKey = process.env.HEDERA_OPERATOR_KEY;

  if (!operatorId || !operatorKey) {
    console.error('❌ HEDERA_OPERATOR_ID and HEDERA_OPERATOR_KEY must be set in .env');
    process.exit(1);
  }

  const client = Client.forTestnet();
  
  // Handle key format (with or without 0x prefix)
  const keyString = operatorKey.startsWith('0x') ? operatorKey.slice(2) : operatorKey;
  const privateKey = PrivateKey.fromStringECDSA(keyString);
  
  client.setOperator(operatorId, privateKey);

  console.log('📝 Creating HCS Topic for agent activity logging...');

  try {
    const transaction = new TopicCreateTransaction()
      .setTopicMemo('Claws of Hedera - Agent Activity Audit Log');

    const response = await transaction.execute(client);
    const receipt = await response.getReceipt(client);
    const topicId = receipt.topicId.toString();

    console.log('✅ HCS Topic created!');
    console.log(`Topic ID: ${topicId}`);
    console.log(`\nAdd this to your .env file:`);
    console.log(`HCS_TOPIC_ID=${topicId}`);

    // Also log the topic creation
    console.log(`\n🔗 View on HashScan: https://hashscan.io/testnet/topic/${topicId}`);

  } catch (error) {
    console.error('❌ Error creating topic:', error.message);
    process.exit(1);
  }
}

createHCSTopic();
