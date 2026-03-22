import {
  AccountCreateTransaction,
  Client,
  Hbar,
  PrivateKey,
  TokenBurnTransaction,
  TokenCreateTransaction,
  TokenSupplyType,
  TokenType,
  TransferTransaction
} from '@hashgraph/sdk';
import dotenv from 'dotenv';

dotenv.config();

const MIRROR_BASE = 'https://testnet.mirrornode.hedera.com/api/v1';

function parseKey(raw) {
  if (!raw) return null;
  let key = raw.trim();
  if (key.startsWith('0x')) key = key.slice(2);
  if (key.startsWith('302a') || key.startsWith('302e')) return PrivateKey.fromString(key);
  if (key.length === 64) return PrivateKey.fromStringECDSA(key);
  return PrivateKey.fromString(key);
}

function getClient() {
  const { HEDERA_OPERATOR_ID, HEDERA_OPERATOR_KEY, HEDERA_NETWORK = 'testnet' } = process.env;
  if (!HEDERA_OPERATOR_ID || !HEDERA_OPERATOR_KEY) {
    throw new Error('HEDERA_OPERATOR_ID and HEDERA_OPERATOR_KEY required');
  }
  const client = HEDERA_NETWORK === 'mainnet' ? Client.forMainnet() : Client.forTestnet();
  client.setOperator(HEDERA_OPERATOR_ID, parseKey(HEDERA_OPERATOR_KEY));
  return client;
}

export async function createAgentAccount(initialBalanceHb = 10, maxAutoTokenAssociations = 10) {
  const client = getClient();
  const privateKey = PrivateKey.generateED25519();
  const publicKey = privateKey.publicKey;

  const tx = await new AccountCreateTransaction()
    .setKey(publicKey)
    .setInitialBalance(Hbar.from(initialBalanceHb))
    .setMaxAutomaticTokenAssociations(maxAutoTokenAssociations)
    .execute(client);

  const receipt = await tx.getReceipt(client);
  return {
    accountId: receipt.accountId.toString(),
    privateKey: privateKey.toStringDer(),
    publicKey: publicKey.toStringDer(),
    balance: initialBalanceHb
  };
}

export async function mintSkillToken(params) {
  const client = getClient();
  const operatorId = process.env.HEDERA_OPERATOR_ID;
  const supplyKey = PrivateKey.generateED25519();

  const tx = await new TokenCreateTransaction()
    .setTokenName(params.tokenName)
    .setTokenSymbol(params.tokenSymbol)
    .setTokenType(TokenType.FungibleCommon)
    .setSupplyType(TokenSupplyType.Finite)
    .setInitialSupply(params.initialSupply ?? 100)
    .setMaxSupply(params.maxSupply ?? params.initialSupply ?? 100)
    .setDecimals(params.decimals ?? 0)
    .setTreasuryAccountId(operatorId)
    .setSupplyKey(supplyKey)
    .setTokenMemo(JSON.stringify(params.memo ?? {}))
    .execute(client);

  const receipt = await tx.getReceipt(client);
  return {
    tokenId: receipt.tokenId.toString(),
    supplyKey: supplyKey.toStringDer(),
    treasury: operatorId
  };
}

export async function transferHbar(recipientId, amountHb, memo = '') {
  const client = getClient();
  const tx = await new TransferTransaction()
    .addHbarTransfer(process.env.HEDERA_OPERATOR_ID, Hbar.from(-amountHb))
    .addHbarTransfer(recipientId, Hbar.from(amountHb))
    .setTransactionMemo(memo)
    .execute(client);
  const receipt = await tx.getReceipt(client);
  return {
    status: receipt.status.toString(),
    transactionId: tx.transactionId.toString()
  };
}

export async function burnSkillToken(tokenId, amount = 1, supplyKeyDer) {
  const client = getClient();
  const supplyKey = parseKey(supplyKeyDer);
  const tx = await new TokenBurnTransaction()
    .setTokenId(tokenId)
    .setAmount(amount)
    .freezeWith(client);
  const signed = await tx.sign(supplyKey);
  const response = await signed.execute(client);
  const receipt = await response.getReceipt(client);
  return {
    status: receipt.status.toString(),
    transactionId: response.transactionId.toString()
  };
}

export async function queryMirrorNode(endpoint) {
  const res = await fetch(`${MIRROR_BASE}/${endpoint}`);
  if (!res.ok) throw new Error(`Mirror node error: ${res.status}`);
  return res.json();
}

export async function getBurnCount(tokenId) {
  const data = await queryMirrorNode(`tokens/${tokenId}`);
  return Number(data.initial_supply) - Number(data.total_supply);
}
