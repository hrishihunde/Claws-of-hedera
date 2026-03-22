#!/usr/bin/env node
import {
  AccountId,
  Client,
  PrivateKey,
  TokenCreateTransaction,
  TokenSupplyType,
  TokenType
} from '@hashgraph/sdk';
import dotenv from 'dotenv';

dotenv.config();

const REQUIRED_ENV = [
  'HEDERA_OPERATOR_ID',
  'HEDERA_OPERATOR_KEY',
  'SELLER1_ACCOUNT_ID',
  'SELLER1_PRIVATE_KEY'
];

for (const key of REQUIRED_ENV) {
  if (!process.env[key]) {
    console.error(`Missing ${key} in .env`);
    process.exit(1);
  }
}

function parseKey(raw) {
  if (!raw) throw new Error('Key missing');
  let key = raw.trim();
  if (key.startsWith('0x')) key = key.slice(2);
  if (key.startsWith('302e') || key.startsWith('302a')) {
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
const sellerKey = parseKey(process.env.SELLER1_PRIVATE_KEY);

const client = (process.env.HEDERA_NETWORK === 'mainnet'
  ? Client.forMainnet()
  : Client.forTestnet()).setOperator(operatorId, operatorKey);

const SUPPLY = 100;
const supplyKey = PrivateKey.generateED25519();

async function main() {
  console.log('Minting MUMBAI_SKILL (MSKL)...');
  console.log(`Operator: ${operatorId}`);
  console.log(`Treasury (seller): ${sellerId}`);

  let tx = await new TokenCreateTransaction()
    .setTokenName('MUMBAI_SKILL')
    .setTokenSymbol('MSKL')
    .setTokenType(TokenType.FungibleCommon)
    .setSupplyType(TokenSupplyType.Finite)
    .setInitialSupply(SUPPLY)
    .setMaxSupply(SUPPLY)
    .setDecimals(0)
    .setTreasuryAccountId(sellerId)
    .setSupplyKey(supplyKey)
    .setAdminKey(sellerKey.publicKey)
    .freezeWith(client);

  tx = await tx.sign(supplyKey);
  tx = await tx.sign(sellerKey);

  const response = await tx.execute(client);
  const receipt = await response.getReceipt(client);

  console.log('Token minted successfully!');
  console.log('Token ID:', receipt.tokenId.toString());
  console.log('Supply key (DER):', supplyKey.toStringDer());
}

main().catch(err => {
  console.error('Mint failed:', err);
  process.exit(1);
});
