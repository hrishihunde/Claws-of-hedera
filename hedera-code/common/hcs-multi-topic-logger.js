/**
 * Hedera Consensus Service (HCS) Multi-Topic Logger
 * Separate topics for Requests, Bids, Payments, Deliveries
 */

import { Client, TopicMessageSubmitTransaction, TopicId, PrivateKey } from '@hashgraph/sdk';

class HCSMultiTopicLogger {
  constructor(operatorId, operatorKey) {
    // Handle key format (with or without 0x prefix)
    const keyString = operatorKey.startsWith('0x') ? operatorKey.slice(2) : operatorKey;
    const privateKey = PrivateKey.fromStringECDSA(keyString);
    
    this.client = Client.forTestnet();
    this.client.setOperator(operatorId, privateKey);
    
    // Separate topics for each event type
    this.topics = {
      requests: TopicId.fromString(process.env.HCS_REQUESTS_TOPIC_ID || '0.0.8331158'),
      bids: TopicId.fromString(process.env.HCS_BIDS_TOPIC_ID || '0.0.8331159'),
      payments: TopicId.fromString(process.env.HCS_PAYMENTS_TOPIC_ID || '0.0.8331160'),
      deliveries: TopicId.fromString(process.env.HCS_DELIVERIES_TOPIC_ID || '0.0.8331161')
    };
  }

  async logToTopic(topicType, eventType, data) {
    const logEntry = {
      timestamp: new Date().toISOString(),
      eventType: eventType,
      data: data,
      source: 'claws-of-hedera-agents'
    };

    const message = JSON.stringify(logEntry);
    const topicId = this.topics[topicType];

    if (!topicId) {
      throw new Error(`Unknown topic type: ${topicType}`);
    }

    try {
      const transaction = new TopicMessageSubmitTransaction()
        .setTopicId(topicId)
        .setMessage(message);

      const response = await transaction.execute(this.client);
      const receipt = await response.getReceipt(this.client);

      return {
        success: true,
        topicType: topicType,
        topicId: topicId.toString(),
        transactionId: response.transactionId.toString(),
        sequenceNumber: receipt.topicSequenceNumber.toString()
      };
    } catch (error) {
      console.error(`HCS ${topicType} logging failed:`, error.message);
      return {
        success: false,
        topicType: topicType,
        error: error.message
      };
    }
  }

  // Log to Requests Topic
  async logRequest(eventType, data) {
    return this.logToTopic('requests', eventType, data);
  }

  // Log to Bids Topic
  async logBid(eventType, data) {
    return this.logToTopic('bids', eventType, data);
  }

  // Log to Payments Topic
  async logPayment(eventType, data) {
    return this.logToTopic('payments', eventType, data);
  }

  // Log to Deliveries Topic
  async logDelivery(eventType, data) {
    return this.logToTopic('deliveries', eventType, data);
  }

  // Convenience methods for specific events
  async logBuyerRequest(data) {
    return this.logRequest('BUYER_REQUEST_POSTED', data);
  }

  async logSellerBid(data) {
    return this.logBid('SELLER_BID_PLACED', data);
  }

  async logPaymentProcessed(data) {
    return this.logPayment('PAYMENT_PROCESSED', data);
  }

  async logDeliveryCompleted(data) {
    return this.logDelivery('DELIVERY_COMPLETED', data);
  }
}

export { HCSMultiTopicLogger };
