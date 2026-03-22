#!/usr/bin/env node
import {
  AccountId,
  Client,
  Hbar,
  PrivateKey,
  TokenBurnTransaction,
  TransferTransaction
} from '@hashgraph/sdk';
import dotenv from 'dotenv';

dotenv.config();

const REQUIRED = [
  'HEDERA_OPERATOR_ID',
  'HEDERA_OPERATOR_KEY',
  'SELLER1_ACCOUNT_ID',
  'SELLER1_TOKEN_ID',
  'SELLER1_SUPPLY_KEY'
];
for (const key of REQUIRED) {
  if (!process.env[key]) {
    console.error(`Missing ${key}`);
    process.exit(1);
  }
}

function parseKey(raw) {
  let key = raw.trim();
  if (key.startsWith('0x')) key = key.slice(2);
  if (key.startsWith('302a') || key.startsWith('302e')) {
    return PrivateKey.fromString(key);
  }
  if (key.length === 64) {
    return PrivateKey.fromStringECDSA(key);
  }
  throw new Error('Unsupported key format');
}

const operatorId = AccountId.fromString(process.env.HEDERA_OPERATOR_ID);
const operatorKey = parseKey(process.env.HEDERA_OPERATOR_KEY);
const sellerId = AccountId.fromString(process.env.SELLER1_ACCOUNT_ID);
const supplyKey = parseKey(process.env.SELLER1_SUPPLY_KEY);
const tokenId = process.env.SELLER1_TOKEN_ID;

const client = (process.env.HEDERA_NETWORK === 'mainnet'
  ? Client.forMainnet()
  : Client.forTestnet()).setOperator(operatorId, operatorKey);

async function getBurnCount() {
  const res = await fetch(`https://testnet.mirrornode.hedera.com/api/v1/tokens/${tokenId}`);
  if (!res.ok) throw new Error(`Mirror node error ${res.status}`);
  const data = await res.json();
  const initial = Number(data.initial_supply);
  const total = Number(data.total_supply);
  return initial - total;
}

async function main() {
  console.log('Starting payment + burn sequence...');
  const beforeBurn = await getBurnCount();
  console.log('Current burn count:', beforeBurn);

  console.log('Executing 0.003 HBAR transfer to seller...');
  const payTx = await new TransferTransaction()
    .addHbarTransfer(operatorId, Hbar.fromTinybars(-300_000))
    .addHbarTransfer(sellerId, Hbar.fromTinybars(300_000))
    .setTransactionMemo(JSON.stringify({ type: 'skill_payment', tokenId, ts: Date.now() }))
    .execute(client);
  const payReceipt = await payTx.getReceipt(client);
  console.log('Payment status:', payReceipt.status.toString());
  console.log('Transaction ID:', payTx.transactionId.toString());

  console.log('Waiting for mirror node sync...');
  await new Promise(r => setTimeout(r, 5000));

  console.log('Burning 1 MSKL token as proof of delivery...');
  let burnTx = await new TokenBurnTransaction()
    .setTokenId(tokenId)
    .setAmount(1)
    .freezeWith(client);
  burnTx = await burnTx.sign(supplyKey);
  const burnResponse = await burnTx.execute(client);
  const burnReceipt = await burnResponse.getReceipt(client);
  console.log('Burn status:', burnReceipt.status.toString());
  console.log('Burn transaction ID:', burnResponse.transactionId.toString());

  console.log('Waiting for mirror node sync...');
  await new Promise(r => setTimeout(r, 5000));
  const afterBurn = await getBurnCount();
  console.log('New burn count:', afterBurn);
}

main().catch(err => {
  console.error('Flow failed:', err);
  process.exit(1);
});
