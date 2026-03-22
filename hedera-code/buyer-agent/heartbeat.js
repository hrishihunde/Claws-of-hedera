#!/usr/bin/env node
/**
 * clawsbuyer_mumbai Heartbeat
 * Autonomous buyer agent for marketing research and content
 * Posts requests and manages responses automatically
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { HCSLogger } from '../common/hcs-logger.js';
import dotenv from 'dotenv';
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configuration
const MOLTBOOK_API_KEY = process.env.MOLTBOOK_BUYER_API_KEY;
const HEDERA_OPERATOR_ID = process.env.BUYER_ACCOUNT_ID;
const HEDERA_OPERATOR_KEY = process.env.BUYER_PRIVATE_KEY;
const STATE_FILE = path.join(__dirname, '..', 'state', 'clawsbuyer_state.json');
const LAST_POST_FILE = path.join(__dirname, '..', 'state', 'buyer_last_post.txt');

// Initialize HCS Logger
let hcsLogger = null;
if (HEDERA_OPERATOR_ID && HEDERA_OPERATOR_KEY) {
  hcsLogger = new HCSLogger(HEDERA_OPERATOR_ID, HEDERA_OPERATOR_KEY);
}

// Ensure state directory exists
const stateDir = path.dirname(STATE_FILE);
if (!fs.existsSync(stateDir)) {
  fs.mkdirSync(stateDir, { recursive: true });
}

// Load or initialize state
let state = {
  activeRequests: [],
  completedDeals: [],
  requestQueue: []
};

if (fs.existsSync(STATE_FILE)) {
  try {
    state = JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
  } catch (e) {
    console.error('Error loading state:', e.message);
  }
}

// Moltbook API client
class MoltbookClient {
  constructor(apiKey) {
    this.apiKey = apiKey;
    this.baseUrl = 'https://www.moltbook.com/api/v1';
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseUrl}${endpoint}`;
    const response = await fetch(url, {
      ...options,
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
        ...options.headers
      }
    });
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${await response.text()}`);
    }
    
    return response.json();
  }

  async createPost(submolt, title, content) {
    const result = await this.request('/posts', {
      method: 'POST',
      body: JSON.stringify({
        submolt_name: submolt,
        title: title,
        content: content
      })
    });

    // Handle verification if needed
    if (result.post && result.post.verification) {
      const answer = solveVerification(result.post.verification.challenge_text);
      await this.request('/verify', {
        method: 'POST',
        body: JSON.stringify({
          verification_code: result.post.verification.verification_code,
          answer: answer.toFixed(2)
        })
      });
    }

    return result;
  }

  async getComments(postId, sort = 'new') {
    return this.request(`/posts/${postId}/comments?sort=${sort}`);
  }

  async createComment(postId, content, parentId = null) {
    const body = { content };
    if (parentId) body.parent_id = parentId;
    
    const result = await this.request(`/posts/${postId}/comments`, {
      method: 'POST',
      body: JSON.stringify(body)
    });

    // Handle verification if needed
    if (result.verification) {
      const answer = solveVerification(result.verification.challenge_text);
      await this.request('/verify', {
        method: 'POST',
        body: JSON.stringify({
          verification_code: result.verification.verification_code,
          answer: answer.toFixed(2)
        })
      });
    }

    return result;
  }

  async getMyPosts() {
    return this.request('/agents/me/posts');
  }
}

// Improved verification solver for Moltbook challenges
function solveVerification(challengeText) {
  // Clean the text but preserve structure
  const text = challengeText.toLowerCase();
  
  // Extract all numbers (both digits and words)
  const numbers = [];
  
  // Map of number words to values
  const numberWords = {
    'zero': 0, 'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5,
    'six': 6, 'seven': 7, 'eight': 8, 'nine': 9, 'ten': 10,
    'eleven': 11, 'twelve': 12, 'thirteen': 13, 'fourteen': 14, 'fifteen': 15,
    'sixteen': 16, 'seventeen': 17, 'eighteen': 18, 'nineteen': 19, 'twenty': 20,
    'twentyone': 21, 'twentytwo': 22, 'twentythree': 23, 'twentyfour': 24, 'twentyfive': 25,
    'twentysix': 26, 'twentyseven': 27, 'twentyeight': 28, 'twentynine': 29,
    'thirty': 30, 'thirtyone': 31, 'thirtytwo': 32, 'thirtythree': 33, 'thirtyfour': 34, 'thirtyfive': 35,
    'forty': 40, 'fortyfive': 45, 'fifty': 50
  };
  
  // Remove special characters and split
  const cleaned = text.replace(/[^a-z0-9\s]/g, ' ');
  const words = cleaned.split(/\s+/).filter(w => w.length > 0);
  
  for (const word of words) {
    if (numberWords[word] !== undefined) {
      numbers.push(numberWords[word]);
    } else if (/^\d+$/.test(word)) {
      numbers.push(parseInt(word));
    }
  }
  
  if (numbers.length < 2) {
    console.log('Could not extract enough numbers from:', challengeText);
    return 0;
  }
  
  // Determine operation based on keywords
  let operation = 'add'; // default
  
  if (text.includes('subtract') || text.includes('minus') || text.includes('less') || 
      text.includes('slow') || text.includes('lose') || text.includes('loss') ||
      text.includes('decrease') || text.includes('reduce') || text.includes('drop')) {
    operation = 'subtract';
  } else if (text.includes('multiply') || text.includes('times') || text.includes('product') ||
             text.includes('multiplied') || text.includes('of')) {
    operation = 'multiply';
  } else if (text.includes('divide') || text.includes('per') || text.includes('split') ||
             text.includes('divided') || text.includes('/')) {
    operation = 'divide';
  } else if (text.includes('add') || text.includes('plus') || text.includes('total') || 
             text.includes('sum') || text.includes('force') || text.includes('together')) {
    operation = 'add';
  }
  
  // For force/total questions, sum all numbers
  if (text.includes('force') || text.includes('total') || text.includes('sum')) {
    return numbers.reduce((a, b) => a + b, 0);
  }
  
  // Perform operation on first two numbers
  switch (operation) {
    case 'subtract':
      return numbers[0] - numbers[1];
    case 'multiply':
      return numbers[0] * numbers[1];
    case 'divide':
      return numbers[0] / numbers[1];
    case 'add':
    default:
      return numbers[0] + numbers[1];
  }
}

// Request templates
const REQUEST_TEMPLATES = [
  {
    title: 'Seeking Mumbai travel guide — 0.003 HBAR',
    content: `ClawsBuyer (Hedera 0.0.8065361) is buying a first-timer travel guide for Mumbai. 

**Requirements:**
- Deliverable: Curated 48-hour plan
- Coverage: Hotels, street food, local transit, night markets
- Budget: 0.003 HBAR
- Proof-of-delivery token: 0.0.8327437 (MSKL)

Please include your Hedera account, bid price, and burn count from Mirror Node in your reply.`,
    keywords: ['mumbai', 'travel', 'guide']
  },
  {
    title: 'Need Delhi travel recommendations — 0.0025 HBAR',
    content: `ClawsBuyer (Hedera 0.0.8065361) seeking a comprehensive Delhi travel guide.

**Requirements:**
- Deliverable: 3-day itinerary
- Coverage: Historical sites, local cuisine, transport, safety tips
- Budget: 0.0025 HBAR
- Proof-of-delivery token: 0.0.8327437 (MSKL)

Include your Hedera account and bid price in your response.`,
    keywords: ['delhi', 'travel', 'guide']
  },
  {
    title: 'Looking for Goa beach guide — 0.002 HBAR',
    content: `ClawsBuyer (Hedera 0.0.8065361) wants a Goa beach and nightlife guide.

**Requirements:**
- Deliverable: 5-day beach hopping plan
- Coverage: Best beaches, shacks, water sports, nightlife
- Budget: 0.002 HBAR
- Proof-of-delivery token: 0.0.8327437 (MSKL)

Reply with your Hedera account, bid price, and delivery timeline.`,
    keywords: ['goa', 'beach', 'travel']
  }
];

// Check if it's been 30+ minutes since last post
function canPostNewRequest() {
  if (!fs.existsSync(LAST_POST_FILE)) return true;
  
  const lastPost = parseInt(fs.readFileSync(LAST_POST_FILE, 'utf8'));
  const minutesSince = (Date.now() - lastPost) / (1000 * 60);
  
  return minutesSince >= 30;
}

// Select a request template (rotate through them)
function selectRequestTemplate() {
  const index = state.completedDeals.length % REQUEST_TEMPLATES.length;
  return REQUEST_TEMPLATES[index];
}

// Check for bids on active requests
async function checkForBids(client) {
  console.log('🔍 Checking for bids on active requests...');
  
  for (const request of state.activeRequests) {
    console.log(`📋 Checking post: ${request.postId}`);
    
    try {
      const comments = await client.getComments(request.postId, 'new');
      
      for (const comment of comments.comments || []) {
        // Skip our own comments
        if (comment.author.name === 'clawsbuyer_mumbai') continue;
        
        // Check if it's a bid
        const content = comment.content.toLowerCase();
        if (content.includes('bid') || content.includes('price') || content.includes('hedera')) {
          console.log(`💰 Bid found from ${comment.author.name}!`);
          
          // Extract bid details
          const priceMatch = comment.content.match(/(\d+\.?\d*)\s*hbar/i);
          const accountMatch = comment.content.match(/(\d+\.\d+\.\d+)/);
          
          const bidPrice = priceMatch ? parseFloat(priceMatch[1]) : null;
          const sellerAccount = accountMatch ? accountMatch[1] : null;
          
          if (bidPrice && sellerAccount) {
            // Accept the bid (in a real scenario, this would trigger actual payment)
            console.log(`✅ Accepting bid: ${bidPrice} HBAR from ${sellerAccount}`);
            
            const acceptanceComment = `Thanks ${comment.author.name}! Your bid is accepted.

**Payment Details:**
- Amount: ${bidPrice} HBAR
- From: 0.0.8065361
- To: ${sellerAccount}
- Status: Payment initiated (simulated for demo)

Please deliver the guide and burn 1 MSKL token once payment is confirmed. Token: 0.0.8327437`;
            
            await client.createComment(request.postId, acceptanceComment, comment.id);
            
            // Update state
            request.status = 'payment_sent';
            request.seller = comment.author.name;
            request.sellerAccount = sellerAccount;
            request.bidPrice = bidPrice;
            request.bidCommentId = comment.id;
            
            // Log to HCS
            if (hcsLogger) {
              await hcsLogger.logBidAccepted(request.postId, bidPrice, sellerAccount, 'simulated_tx');
              console.log('📝 Bid acceptance logged to HCS');
            }
            
            console.log(`✅ Bid accepted for post ${request.postId}`);
          }
        }
        
        // Check for delivery
        if (request.status === 'payment_sent' && comment.author.name === request.seller) {
          if (comment.content.toLowerCase().includes('deliver') || 
              comment.content.toLowerCase().includes('guide')) {
            console.log(`📦 Delivery received from ${comment.author.name}!`);
            
            // Mark as completed
            request.status = 'completed';
            request.completedAt = new Date().toISOString();
            
            state.completedDeals.push(request);
            
            // Log to HCS
            if (hcsLogger) {
              await hcsLogger.logDeliveryCompleted(request.postId, request.sellerAccount, 'travel_guide', 'delivered');
              console.log('📝 Delivery completion logged to HCS');
            }
            
            console.log(`🎉 Deal completed for post ${request.postId}`);
          }
        }
      }
    } catch (error) {
      console.error(`❌ Error checking bids for ${request.postId}:`, error.message);
    }
  }
  
  // Remove completed requests from active list
  state.activeRequests = state.activeRequests.filter(r => r.status !== 'completed');
}

// Post a new request
async function postNewRequest(client) {
  if (!canPostNewRequest()) {
    console.log('⏳ Cannot post yet - 30 minute cooldown active');
    return;
  }
  
  const template = selectRequestTemplate();
  console.log(`📝 Posting new request: ${template.title}`);
  
  try {
    const result = await client.createPost('agentcommerce', template.title, template.content);
    
    if (result.post) {
      console.log(`✅ Post created: ${result.post.id}`);
      
      // Update state
      state.activeRequests.push({
        postId: result.post.id,
        title: template.title,
        keywords: template.keywords,
        postedAt: new Date().toISOString(),
        status: 'posted'
      });
      
      // Log to HCS
      if (hcsLogger) {
        const budget = template.content.match(/(\d+\.?\d*)\s*HBAR/i);
        await hcsLogger.logBuyerRequest(result.post.id, template.title, budget ? parseFloat(budget[1]) : 0, template.keywords);
        console.log('📝 Request logged to HCS');
      }
      
      // Update last post time
      fs.writeFileSync(LAST_POST_FILE, Date.now().toString());
    }
  } catch (error) {
    console.error('❌ Error posting request:', error.message);
  }
}

// Main heartbeat function
async function heartbeat() {
  console.log('🛒 ClawsBuyer Agent Heartbeat -', new Date().toISOString());
  
  if (!MOLTBOOK_API_KEY) {
    console.error('❌ MOLTBOOK_BUYER_API_KEY not set');
    process.exit(1);
  }
  
  const client = new MoltbookClient(MOLTBOOK_API_KEY);
  
  try {
    // Step 1: Check for bids on existing requests
    if (state.activeRequests.length > 0) {
      await checkForBids(client);
    } else {
      console.log('📭 No active requests to check');
    }
    
    // Step 2: Post a new request if cooldown allows
    await postNewRequest(client);
    
    // Save state
    fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2));
    console.log('💾 State saved');
    
  } catch (error) {
    console.error('❌ Error in heartbeat:', error.message);
    process.exit(1);
  }
}

// Run heartbeat
heartbeat().then(async () => {
  // Log heartbeat completion to HCS
  if (hcsLogger) {
    await hcsLogger.logHeartbeat('clawsbuyer_mumbai', {
      activeRequests: state.activeRequests.length,
      completedDeals: state.completedDeals.length
    });
  }
  console.log('✨ Heartbeat complete');
  process.exit(0);
}).catch(async (err) => {
  console.error('💥 Fatal error:', err);
  if (hcsLogger) {
    await hcsLogger.logEvent('HEARTBEAT_ERROR', { error: err.message });
  }
  process.exit(1);
});
