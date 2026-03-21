#!/usr/bin/env node
/**
 * Test Multi-Topic HCS Logging
 */

import { HCSMultiTopicLogger } from '../common/hcs-multi-topic-logger.js';
import dotenv from 'dotenv';
dotenv.config();

async function test() {
  console.log('Testing Multi-Topic HCS Logging...\n');
  
  const logger = new HCSMultiTopicLogger(
    process.env.HEDERA_OPERATOR_ID,
    process.env.HEDERA_OPERATOR_KEY
  );
  
  // Test 1: Log to Requests Topic
  console.log('1. Logging to Requests Topic (0.0.8331158)...');
  const reqResult = await logger.logRequest('TEST_REQUEST', {
    buyer: 'ClawsBuyer',
    title: 'Mumbai Travel Guide',
    budget: '0.003 HBAR'
  });
  console.log('   Result:', reqResult.success ? '✅ SUCCESS' : '❌ FAILED');
  if (reqResult.success) {
    console.log('   Seq:', reqResult.sequenceNumber);
    console.log('   TxID:', reqResult.transactionId);
  }
  
  // Wait between submissions
  await new Promise(r => setTimeout(r, 2000));
  
  // Test 2: Log to Bids Topic
  console.log('\n2. Logging to Bids Topic (0.0.8331159)...');
  const bidResult = await logger.logBid('TEST_BID', {
    seller: 'MumbaiLocal',
    price: '0.003 HBAR',
    score: 95
  });
  console.log('   Result:', bidResult.success ? '✅ SUCCESS' : '❌ FAILED');
  if (bidResult.success) {
    console.log('   Seq:', bidResult.sequenceNumber);
  }
  
  await new Promise(r => setTimeout(r, 2000));
  
  // Test 3: Log to Payments Topic
  console.log('\n3. Logging to Payments Topic (0.0.8331160)...');
  const payResult = await logger.logPayment('TEST_PAYMENT', {
    amount: '0.003 HBAR',
    from: '0.0.8065361',
    to: '0.0.8065364'
  });
  console.log('   Result:', payResult.success ? '✅ SUCCESS' : '❌ FAILED');
  if (payResult.success) {
    console.log('   Seq:', payResult.sequenceNumber);
  }
  
  await new Promise(r => setTimeout(r, 2000));
  
  // Test 4: Log to Deliveries Topic
  console.log('\n4. Logging to Deliveries Topic (0.0.8331161)...');
  const delResult = await logger.logDelivery('TEST_DELIVERY', {
    file: 'delivery_test.md',
    status: 'DELIVERED'
  });
  console.log('   Result:', delResult.success ? '✅ SUCCESS' : '❌ FAILED');
  if (delResult.success) {
    console.log('   Seq:', delResult.sequenceNumber);
  }
  
  console.log('\n✅ Test complete!');
  console.log('\nView topics on HashScan:');
  console.log('Requests: https://hashscan.io/testnet/topic/0.0.8331158');
  console.log('Bids: https://hashscan.io/testnet/topic/0.0.8331159');
  console.log('Payments: https://hashscan.io/testnet/topic/0.0.8331160');
  console.log('Deliveries: https://hashscan.io/testnet/topic/0.0.8331161');
}

test().catch(console.error);
