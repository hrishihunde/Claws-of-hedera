#!/usr/bin/env node
/**
 * HCS Topic Viewer - Show all events by category
 * Organizes: REQUESTS, BIDS, PAYMENTS, DELIVERIES
 */

import dotenv from 'dotenv';
dotenv.config();

const C = {
  reset: '\x1b[0m', bright: '\x1b[1m', dim: '\x1b[2m',
  red: '\x1b[31m', green: '\x1b[32m', yellow: '\x1b[33m',
  blue: '\x1b[34m', magenta: '\x1b[35m', cyan: '\x1b[36m',
  bgBlue: '\x1b[44m', bgGreen: '\x1b[42m', bgYellow: '\x1b[43m', bgRed: '\x1b[41m'
};

async function fetchHCSTopic() {
  const topicId = process.env.HCS_TOPIC_ID || '0.0.8329305';
  const url = `https://testnet.mirrornode.hedera.com/api/v1/topics/${topicId}/messages?limit=100`;
  
  console.log(`${C.bright}${C.bgBlue}${C.white}`);
  console.log('╔════════════════════════════════════════════════════════════════════╗');
  console.log('║                                                                    ║');
  console.log('║              📊 HCS TOPIC AUDIT LOG VIEWER                         ║');
  console.log('║                                                                    ║');
  console.log('║         Topic: 0.0.8329305                                         ║');
  console.log('║         All Events: Requests | Bids | Payments | Deliveries        ║');
  console.log('║                                                                    ║');
  console.log('╚════════════════════════════════════════════════════════════════════╝');
  console.log(`${C.reset}\n`);
  
  try {
    const response = await fetch(url);
    const data = await response.json();
    
    if (!data.messages || data.messages.length === 0) {
      console.log(`${C.yellow}No messages found in topic${C.reset}`);
      return;
    }
    
    // Categorize messages
    const categories = {
      REQUESTS: [],
      BIDS: [],
      PAYMENTS: [],
      DELIVERIES: [],
      OTHER: []
    };
    
    data.messages.forEach(msg => {
      const decoded = JSON.parse(Buffer.from(msg.message, 'base64').toString());
      const event = {
        sequence: msg.sequence_number,
        timestamp: msg.consensus_timestamp,
        type: decoded.eventType,
        data: decoded.data,
        payer: msg.payer_account_id
      };
      
      // Categorize
      if (event.type.includes('REQUEST') || event.type.includes('HUMAN_COMMAND')) {
        categories.REQUESTS.push(event);
      } else if (event.type.includes('BID') || event.type.includes('EVALUATED')) {
        categories.BIDS.push(event);
      } else if (event.type.includes('PAYMENT')) {
        categories.PAYMENTS.push(event);
      } else if (event.type.includes('DELIVERY')) {
        categories.DELIVERIES.push(event);
      } else {
        categories.OTHER.push(event);
      }
    });
    
    // Display by category
    displayCategory('REQUESTS', categories.REQUESTS, C.bgBlue, C.blue, '📋');
    displayCategory('BIDS', categories.BIDS, C.bgYellow, C.yellow, '📝');
    displayCategory('PAYMENTS', categories.PAYMENTS, C.bgGreen, C.green, '💰');
    displayCategory('DELIVERIES', categories.DELIVERIES, C.bgRed, C.red, '📦');
    
    // Summary
    console.log(`\n${C.bright}${C.cyan}═══════════════════════════════════════════════════════════════════${C.reset}`);
    console.log(`${C.bright}SUMMARY:${C.reset}`);
    console.log(`  ${C.blue}📋 Requests:${C.reset} ${categories.REQUESTS.length}`);
    console.log(`  ${C.yellow}📝 Bids:${C.reset} ${categories.BIDS.length}`);
    console.log(`  ${C.green}💰 Payments:${C.reset} ${categories.PAYMENTS.length}`);
    console.log(`  ${C.red}📦 Deliveries:${C.reset} ${categories.DELIVERIES.length}`);
    console.log(`  ${C.dim}📊 Other:${C.reset} ${categories.OTHER.length}`);
    console.log(`  ${C.bright}Total Messages:${C.reset} ${data.messages.length}`);
    console.log(`${C.cyan}═══════════════════════════════════════════════════════════════════${C.reset}\n`);
    
    console.log(`${C.dim}View on HashScan:${C.reset}`);
    console.log(`${C.dim}https://hashscan.io/testnet/topic/${topicId}${C.reset}\n`);
    
  } catch (error) {
    console.error(`${C.red}Error fetching HCS topic:${C.reset}`, error.message);
  }
}

function displayCategory(name, events, bgColor, textColor, emoji) {
  if (events.length === 0) return;
  
  console.log(`\n${bgColor}${C.white} ${emoji} ${name} (${events.length}) ${C.reset}\n`);
  
  events.forEach(event => {
    const time = new Date(event.timestamp).toLocaleTimeString();
    console.log(`${textColor}┌─ Seq #${event.sequence} | ${time}${C.reset}`);
    console.log(`${textColor}│ Type: ${event.type}${C.reset}`);
    
    // Show relevant data
    if (event.data) {
      if (event.data.title) {
        console.log(`${textColor}│ Title: ${event.data.title}${C.reset}`);
      }
      if (event.data.budget || event.data.amount) {
        console.log(`${textColor}│ Amount: ${event.data.budget || event.data.amount} HBAR${C.reset}`);
      }
      if (event.data.seller || event.data.sellerName) {
        console.log(`${textColor}│ Seller: ${event.data.seller || event.data.sellerName}${C.reset}`);
      }
      if (event.data.buyer) {
        console.log(`${textColor}│ Buyer: ${event.data.buyer}${C.reset}`);
      }
      if (event.data.score) {
        console.log(`${textColor}│ Score: ${event.data.score}/100${C.reset}`);
      }
      if (event.data.txId) {
        console.log(`${textColor}│ TxID: ${event.data.txId}${C.reset}`);
      }
      if (event.data.filename) {
        console.log(`${textColor}│ File: ${event.data.filename}${C.reset}`);
      }
    }
    
    console.log(`${textColor}└─ Payer: ${event.payer}${C.reset}\n`);
  });
}

fetchHCSTopic();
