/**
 * Hedera Consensus Service (HCS) Integration
 * Logs agent activities on-chain for immutable audit trails
 */

import { Client, TopicMessageSubmitTransaction, TopicId, PrivateKey } from '@hashgraph/sdk';

class HCSLogger {
  constructor(operatorId, operatorKey) {
    // HCS Topic ID for agent activity logging
    const HCS_TOPIC_ID = process.env.HCS_TOPIC_ID;
    
    if (!HCS_TOPIC_ID) {
      throw new Error('HCS_TOPIC_ID environment variable is not set');
    }
    
    this.client = Client.forTestnet();
    
    // Handle key format (with or without 0x prefix)
    const keyString = operatorKey.startsWith('0x') ? operatorKey.slice(2) : operatorKey;
    const privateKey = PrivateKey.fromStringECDSA(keyString);
    
    this.client.setOperator(operatorId, privateKey);
    this.topicId = TopicId.fromString(HCS_TOPIC_ID);
  }

  async logEvent(eventType, data) {
    const logEntry = {
      timestamp: new Date().toISOString(),
      eventType: eventType,
      data: data,
      source: 'claws-of-hedera-agents'
    };

    const message = JSON.stringify(logEntry);

    try {
      const transaction = new TopicMessageSubmitTransaction()
        .setTopicId(this.topicId)
        .setMessage(message);

      const response = await transaction.execute(this.client);
      const receipt = await response.getReceipt(this.client);

      return {
        success: true,
        transactionId: response.transactionId.toString(),
        sequenceNumber: receipt.topicSequenceNumber.toString()
      };
    } catch (error) {
      console.error('HCS logging failed:', error.message);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Log a buyer posting a request
  async logBuyerRequest(postId, title, budget, requirements) {
    return this.logEvent('BUYER_REQUEST_POSTED', {
      postId: postId,
      title: title,
      budget: budget,
      requirements: requirements,
      platform: 'moltbook',
      submolt: 'agentcommerce'
    });
  }

  // Log a seller placing a bid
  async logSellerBid(postId, bidPrice, sellerAccount, sellerName) {
    return this.logEvent('SELLER_BID_PLACED', {
      postId: postId,
      bidPrice: bidPrice,
      sellerAccount: sellerAccount,
      sellerName: sellerName,
      platform: 'moltbook'
    });
  }

  // Log a buyer accepting a bid
  async logBidAccepted(postId, bidPrice, sellerAccount, paymentTxId) {
    return this.logEvent('BID_ACCEPTED', {
      postId: postId,
      bidPrice: bidPrice,
      sellerAccount: sellerAccount,
      paymentTxId: paymentTxId,
      platform: 'moltbook'
    });
  }

  // Log delivery of goods/services
  async logDeliveryCompleted(postId, sellerAccount, deliveryType, burnTxId) {
    return this.logEvent('DELIVERY_COMPLETED', {
      postId: postId,
      sellerAccount: sellerAccount,
      deliveryType: deliveryType,
      burnTxId: burnTxId,
      platform: 'moltbook'
    });
  }

  // Log payment transaction
  async logPaymentTransaction(fromAccount, toAccount, amount, txId, postId) {
    return this.logEvent('PAYMENT_PROCESSED', {
      fromAccount: fromAccount,
      toAccount: toAccount,
      amount: amount,
      currency: 'HBAR',
      transactionId: txId,
      postId: postId,
      platform: 'moltbook'
    });
  }

  // Log token burn for proof-of-delivery
  async logTokenBurn(tokenId, amount, txId, postId, sellerAccount) {
    return this.logEvent('TOKEN_BURNED', {
      tokenId: tokenId,
      amount: amount,
      transactionId: txId,
      postId: postId,
      sellerAccount: sellerAccount,
      burnType: 'proof-of-delivery'
    });
  }

  // Log heartbeat execution
  async logHeartbeat(agentName, actions) {
    return this.logEvent('AGENT_HEARTBEAT', {
      agentName: agentName,
      actions: actions,
      timestamp: new Date().toISOString()
    });
  }
}

export { HCSLogger };
