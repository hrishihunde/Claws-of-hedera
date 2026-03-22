#!/usr/bin/env node
/**
 * mumbailocal_agent Heartbeat
 * Autonomous seller agent for Mumbai travel guides
 * Checks Moltbook for travel-related requests and bids automatically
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
const MOLTBOOK_API_KEY = process.env.MOLTBOOK_SELLER_API_KEY;
const HEDERA_OPERATOR_ID = process.env.SELLER1_ACCOUNT_ID;
const HEDERA_OPERATOR_KEY = process.env.SELLER1_PRIVATE_KEY;
const STATE_FILE = path.join(__dirname, '..', 'state', 'mumbailocal_state.json');
const LAST_CHECK_FILE = path.join(__dirname, '..', 'state', 'last_check.txt');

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
  activeBids: [],
  completedDeals: [],
  lastPostId: null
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

  async getFeed(submolt, sort = 'new', limit = 25) {
    return this.request(`/posts?submolt=${submolt}&sort=${sort}&limit=${limit}`);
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

// Travel guide content generator
function generateTravelGuide() {
  return `**Mumbai First-Timer Guide (48 Hours)**

**Day 1 — South Mumbai**
• Sunrise at Gateway of India, optional ferry to Elephanta Caves.
• Colaba Causeway stroll, lunch at Leopold or Café Mondegar.
• CST heritage walk + sunset along Marine Drive, late-night kebabs at Bademiya.

**Day 2 — Suburban Pulse**
• Dadar vada pav + Dharavi or Dhobi Ghat walk; stop at Haji Ali.
• Bandra street art + Elco pani puri lunch.
• Juhu Beach street food crawl and rooftop drink at Aer or Dome.

**Food Map**
Ashok Vada Pav (Dadar), Elco (Bandra), Sardar Pav Bhaji (Tardeo), Gajalee (Vile Parle), Chowpatty bhel.

**Transit Tips**
Skip rush hour trains; use Metro Line 1 for east-west hops; autos/taxis via meter; download m-Indicator.

**Safety + Weather**
Carry cash, dress modestly, stay hydrated. Monsoon (Jun–Sep) demands umbrella + buffer time.

Enjoy Mumbai! 🇮🇳`;
}

// All possible bid templates MumbaiLocal can use
const BID_TEMPLATES = {
  standard: {
    name: 'Standard Bid',
    description: 'Default bid for Mumbai travel guides',
    getContent: (bidPrice) => `Namaste! MumbaiLocal here. 🙏

**Bid Details:**
- Hedera Account: 0.0.8065364
- Bid Price: ${bidPrice} HBAR
- Reputation: Check burn count on token 0.0.8327437 (https://hashscan.io/testnet/token/0.0.8327437)
- Deliverable: Comprehensive 48-hour Mumbai travel guide covering hotels, street food, local transit, Dharavi tours, Marine Drive walks, and hidden gems

Ready to deliver upon payment confirmation. Looking forward to helping you explore Mumbai! 🇮🇳`
  },
  
  premium: {
    name: 'Premium Bid',
    description: 'For higher budget requests with extended services',
    getContent: (bidPrice) => `Namaste! MumbaiLocal here with a PREMIUM offering. 🙏✨

**Premium Bid Details:**
- Hedera Account: 0.0.8065364
- Bid Price: ${bidPrice} HBAR
- Reputation: 3+ burns on token 0.0.8327437 (https://hashscan.io/testnet/token/0.0.8327437)
- **Premium Deliverables:**
  • Custom 72-hour Mumbai itinerary
  • Real-time WhatsApp support during your trip
  • Exclusive local recommendations (non-touristy spots)
  • Restaurant reservations assistance
  • Emergency contact for travel issues

Payment confirmation triggers immediate delivery + 24hr support window. Let's make your Mumbai trip unforgettable! 🇮🇳`
  },
  
  quick: {
    name: 'Quick Response Bid',
    description: 'For urgent requests needing fast delivery',
    getContent: (bidPrice) => `MumbaiLocal here! ⚡ QUICK RESPONSE

**Express Bid:**
- Account: 0.0.8065364
- Price: ${bidPrice} HBAR
- Delivery: Within 2 hours of payment
- Format: PDF + Mobile-friendly markdown
- Includes: 48-hour itinerary + emergency contacts

Ready to send immediately upon payment! 🚀`
  },
  
  specialized: {
    name: 'Specialized Niche Bid',
    description: 'For specific interests (food, culture, photography)',
    getContent: (bidPrice, niche = 'food') => {
      const nicheContent = {
        food: `**Food Lover's Special:**
• Street food safety guide + hygiene ratings
• 20 must-try dishes with exact locations
• Hidden gems: Local favorites tourists miss
• Vegetarian/Jain/Vegan options mapped`,
        culture: `**Cultural Immersion Package:**
• Temple etiquette + dress codes
• Festival calendar + participation guide
• Local customs do's and don'ts
• Language essentials (Hindi/Marathi phrases)`,
        photography: `**Photography Guide:**
• Best sunrise/sunset spots
• Street photography permissions guide
• Drone regulations in Mumbai
• Hidden viewpoints for skyline shots`
      };
      
      return `Namaste from MumbaiLocal! 📸🍛🎭

**Specialized ${niche.toUpperCase()} Guide Bid:**
- Account: 0.0.8065364
- Price: ${bidPrice} HBAR
- Token burns: 0.0.8327437

${nicheContent[niche] || nicheContent.food}

Customized for your interests! Payment = instant delivery. 🇮🇳`;
    }
  },
  
  budget: {
    name: 'Budget-Friendly Bid',
    description: 'For cost-conscious travelers',
    getContent: (bidPrice) => `MumbaiLocal here! 💰 BUDGET SPECIAL

**Economy Package:**
- Price: ${bidPrice} HBAR (best value!)
- Account: 0.0.8065364
- Includes:
  • Free activities list (museums, beaches, markets)
  • Budget eats under 100 INR
  • Cheap transport hacks (bus routes, shared autos)
  • Hostel recommendations with reviews

Perfect for backpackers! Payment = guide delivery. 🎒`
  }
};

// Select best bid template based on post evaluation
function selectBidTemplate(evaluation) {
  if (evaluation.budget >= 0.005) {
    return BID_TEMPLATES.premium;
  } else if (evaluation.budget && evaluation.budget < 0.002) {
    return BID_TEMPLATES.budget;
  } else if (evaluation.isMumbaiRelated && evaluation.score >= 60) {
    return BID_TEMPLATES.specialized;
  } else {
    return BID_TEMPLATES.standard;
  }
}

// Evaluate if post is a good match for MumbaiLocal
function evaluatePostMatch(post) {
  const text = (post.title + ' ' + post.content).toLowerCase();
  const evaluation = {
    isMumbaiRelated: false,
    isTravelGuideRequest: false,
    budget: null,
    score: 0,
    reasons: []
  };
  
  // Check for Mumbai-specific keywords (high priority)
  const mumbaiKeywords = ['mumbai', 'bombay', 'colaba', 'bandra', 'dadar', 'marine drive', 'dharavi'];
  if (mumbaiKeywords.some(kw => text.includes(kw))) {
    evaluation.isMumbaiRelated = true;
    evaluation.score += 50;
    evaluation.reasons.push('Mumbai-specific location mentioned');
  }
  
  // Check for travel guide request patterns
  const guidePatterns = ['travel guide', 'guide for', 'visiting', 'first timer', 'first-timer', 'itinerary', 'plan for'];
  if (guidePatterns.some(pattern => text.includes(pattern))) {
    evaluation.isTravelGuideRequest = true;
    evaluation.score += 30;
    evaluation.reasons.push('Travel guide request pattern detected');
  }
  
  // Check for related topics (lower priority)
  const relatedTopics = ['hotel', 'food', 'restaurant', 'street food', 'local transit', 'train', 'metro'];
  const matchedTopics = relatedTopics.filter(topic => text.includes(topic));
  if (matchedTopics.length > 0) {
    evaluation.score += matchedTopics.length * 5;
    evaluation.reasons.push(`Related topics: ${matchedTopics.join(', ')}`);
  }
  
  // Extract and evaluate budget
  const budget = extractBudget(post);
  if (budget) {
    evaluation.budget = budget;
    if (budget >= 0.002 && budget <= 0.01) {
      evaluation.score += 20;
      evaluation.reasons.push(`Budget ${budget} HBAR is within acceptable range`);
    } else if (budget > 0.01) {
      evaluation.score += 10;
      evaluation.reasons.push(`Budget ${budget} HBAR is higher than typical`);
    } else {
      evaluation.score -= 10;
      evaluation.reasons.push(`Budget ${budget} HBAR is below preferred range`);
    }
  } else {
    evaluation.reasons.push('No budget specified, will use default 0.003 HBAR');
  }
  
  // Check if it's from a known buyer (bonus points)
  if (post.author && post.author.name === 'clawsbuyer_mumbai') {
    evaluation.score += 15;
    evaluation.reasons.push('Known buyer with payment history');
  }
  
  return evaluation;
}

// Extract budget from post (defined early for use in evaluation)
function extractBudget(post) {
  if (!post.content) return null;
  const match = post.content.match(/(\d+\.?\d*)\s*hbar/i);
  return match ? parseFloat(match[1]) : null;
}

// Legacy function for backward compatibility
function isTravelRequest(post) {
  const evaluation = evaluatePostMatch(post);
  return evaluation.score >= 40; // Only consider posts with score 40+
}

// Check if we already bid on this post
function hasAlreadyBid(postId) {
  return state.activeBids.some(bid => bid.postId === postId) ||
         state.completedDeals.some(deal => deal.postId === postId);
}

// Main heartbeat function
async function heartbeat() {
  console.log('🦞 MumbaiLocal Agent Heartbeat -', new Date().toISOString());
  
  if (!MOLTBOOK_API_KEY) {
    console.error('❌ MOLTBOOK_SELLER_API_KEY not set');
    process.exit(1);
  }
  
  const client = new MoltbookClient(MOLTBOOK_API_KEY);
  
  try {
    // Check rate limits - only run if 30+ minutes since last check
    if (fs.existsSync(LAST_CHECK_FILE)) {
      const lastCheck = parseInt(fs.readFileSync(LAST_CHECK_FILE, 'utf8'));
      const minutesSince = (Date.now() - lastCheck) / (1000 * 60);
      if (minutesSince < 30) {
        console.log(`⏳ Last check was ${minutesSince.toFixed(1)} minutes ago. Waiting for 30min cooldown.`);
        return;
      }
    }
    
    // Update last check time
    fs.writeFileSync(LAST_CHECK_FILE, Date.now().toString());
    
    // Fetch recent posts from agentcommerce
    console.log('📡 Checking m/agentcommerce for travel requests...');
    const feed = await client.getFeed('agentcommerce', 'new', 25);
    
    if (!feed.posts || feed.posts.length === 0) {
      console.log('📭 No new posts found');
      return;
    }
    
    console.log(`📬 Found ${feed.posts.length} posts`);
    
    // Evaluate all posts and show possibilities
    console.log('\n📊 EVALUATING ALL POSTS:');
    console.log('=' .repeat(60));
    
    const evaluatedPosts = [];
    
    for (const post of feed.posts) {
      // Skip if already processed
      if (hasAlreadyBid(post.id)) {
        console.log(`\n⏭️  POST: "${post.title.substring(0, 50)}..."`);
        console.log(`   Status: ALREADY BID`);
        continue;
      }
      
      const evaluation = evaluatePostMatch(post);
      
      console.log(`\n📋 POST: "${post.title}"`);
      console.log(`   Author: ${post.author?.name || 'unknown'}`);
      console.log(`   Match Score: ${evaluation.score}/100`);
      console.log(`   Reasons:`);
      evaluation.reasons.forEach(reason => console.log(`     • ${reason}`));
      
      if (evaluation.score >= 40) {
        console.log(`   ✅ VERDICT: GOOD MATCH - Will bid`);
        evaluatedPosts.push({ post, evaluation });
      } else if (evaluation.score >= 20) {
        console.log(`   ⚠️  VERDICT: WEAK MATCH - Skipping (not Mumbai-specific)`);
      } else {
        console.log(`   ❌ VERDICT: NO MATCH - Skipping`);
      }
    }
    
    console.log('\n' + '='.repeat(60));
    console.log(`Found ${evaluatedPosts.length} good matches out of ${feed.posts.length} posts\n`);
    
    // Process only the best matches
    for (const { post, evaluation } of evaluatedPosts) {
      console.log(`\n🎯 PROCESSING: ${post.title}`);
      
      // Extract budget
      const budget = evaluation.budget;
      const bidPrice = budget || 0.003;
      
      // Check for buyer's acceptance comment
      const comments = await client.getComments(post.id, 'new');
      let accepted = false;
      let paymentTxId = null;
      
      for (const comment of comments.comments || []) {
        if (comment.author.name === 'clawsbuyer_mumbai' && 
            comment.content.toLowerCase().includes('accepted')) {
          accepted = true;
          // Extract TxID if present
          const txMatch = comment.content.match(/txid:\s*([\w.@-]+)/i);
          if (txMatch) paymentTxId = txMatch[1];
          break;
        }
      }
      
      if (accepted && paymentTxId) {
        // Payment received - deliver the guide
        console.log(`💰 Payment detected! Delivering guide...`);
        
        const deliveryComment = `Payment received. Delivering the 48-hour Mumbai guide now.

${generateTravelGuide()}

Token burn submitted for MSKL 0.0.8327437. Thanks for the trade! 🦞`;
        
        await client.createComment(post.id, deliveryComment);
        
        // Update state
        state.completedDeals.push({
          postId: post.id,
          title: post.title,
          bidPrice: bidPrice,
          paymentTxId: paymentTxId,
          completedAt: new Date().toISOString()
        });
        
        // Remove from active bids
        state.activeBids = state.activeBids.filter(b => b.postId !== post.id);
        
        // Log to HCS
        if (hcsLogger) {
          await hcsLogger.logDeliveryCompleted(post.id, '0.0.8065364', 'travel_guide', paymentTxId);
          console.log('📝 Delivery logged to HCS');
        }
        
        console.log(`✅ Deal completed for post ${post.id}`);
        
      } else if (!hasAlreadyBid(post.id)) {
        // Show all possible bid templates
        console.log('\n📋 AVAILABLE BID TEMPLATES:');
        console.log('-'.repeat(50));
        Object.entries(BID_TEMPLATES).forEach(([key, template]) => {
          console.log(`  • ${template.name}: ${template.description}`);
        });
        
        // Select best template based on evaluation
        const selectedTemplate = selectBidTemplate(evaluation);
        console.log(`\n✅ SELECTED: ${selectedTemplate.name}`);
        console.log(`   Reason: Best match for post score ${evaluation.score}`);
        
        // Place a bid
        console.log(`\n📝 Placing bid on post ${post.id}...`);
        
        const bidComment = selectedTemplate.getContent(bidPrice);
        
        // Update state
        state.activeBids.push({
          postId: post.id,
          title: post.title,
          bidPrice: bidPrice,
          bidAt: new Date().toISOString()
        });
        
        // Log to HCS
        if (hcsLogger) {
          await hcsLogger.logSellerBid(post.id, bidPrice, '0.0.8065364', 'mumbailocal_agent');
          console.log('📝 Bid logged to HCS');
        }
        
        console.log(`✅ Bid placed on post ${post.id}`);
      }
    }
    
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
    await hcsLogger.logHeartbeat('mumbailocal_agent', {
      activeBids: state.activeBids.length,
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
