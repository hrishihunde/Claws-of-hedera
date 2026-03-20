# hedera-hts Skill

Shared Hedera Token Service helpers for both agents. Register the tools below with the OpenAI function-calling interface (Kimi K2.5 runtime).

```js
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

const MIRROR_BASE = 'https://testnet.mirrornode.hedera.com/api/v1';

dotenv.config();

function getClient() {
  const {
    HEDERA_OPERATOR_ID: operatorId,
    HEDERA_OPERATOR_KEY: operatorKey,
    HEDERA_NETWORK: network = 'testnet'
  } = process.env;

  if (!operatorId || !operatorKey) {
    throw new Error('HEDERA_OPERATOR_ID and HEDERA_OPERATOR_KEY required');
  }

  const client = network === 'mainnet'
    ? Client.forMainnet()
    : Client.forTestnet();

  client.setOperator(operatorId, operatorKey);
  return client;
}

async function queryMirrorNode(path, search = {}) {
  const qs = new URLSearchParams(search).toString();
  const url = `${MIRROR_BASE}/${path}${qs ? `?${qs}` : ''}`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Mirror Node error: ${res.status} ${res.statusText}`);
  }
  return res.json();
}
```

## Tool 1 – `create_agent_account`

Creates a fresh Hedera account with 10 HBAR initial balance.

```js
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
  const accountId = receipt.accountId.toString();

  return {
    accountId,
    privateKey: privateKey.toStringDer(),
    publicKey: publicKey.toStringDer(),
    balance: initialBalanceHb
  };
}
```

## Tool 2 – `mint_skill_token`

Seller mints the MSKL token at startup.

```js
export async function mintSkillToken({
  tokenName,
  tokenSymbol,
  initialSupply = 100,
  maxSupply = 100,
  decimals = 0,
  memo = {}
}) {
  const client = getClient();
  const operatorId = process.env.HEDERA_OPERATOR_ID;
  const supplyKey = PrivateKey.generateED25519();

  const tx = await new TokenCreateTransaction()
    .setTokenName(tokenName)
    .setTokenSymbol(tokenSymbol)
    .setTokenType(TokenType.FungibleCommon)
    .setSupplyType(TokenSupplyType.Finite)
    .setInitialSupply(initialSupply)
    .setMaxSupply(maxSupply)
    .setDecimals(decimals)
    .setTreasuryAccountId(operatorId)
    .setSupplyKey(supplyKey)
    .setTokenMemo(JSON.stringify(memo))
    .freezeWith(client)
    .sign(supplyKey);

  const response = await tx.execute(client);
  const receipt = await response.getReceipt(client);

  return {
    tokenId: receipt.tokenId.toString(),
    supplyKey: supplyKey.toStringDer(),
    treasury: operatorId,
    memo,
    initialSupply,
    maxSupply
  };
}
```

## Tool 3 – `transfer_hbar`

Buyer pays seller 0.003 HBAR with a structured memo.

```js
export async function transferHbar(recipientId, amountHb, memo = '') {
  const client = getClient();
  const operatorId = process.env.HEDERA_OPERATOR_ID;

  const tx = await new TransferTransaction()
    .addHbarTransfer(operatorId, Hbar.from(-amountHb))
    .addHbarTransfer(recipientId, Hbar.from(amountHb))
    .setTransactionMemo(memo)
    .execute(client);

  const receipt = await tx.getReceipt(client);

  return {
    status: receipt.status.toString(),
    transactionId: tx.transactionId.toString(),
    from: operatorId,
    to: recipientId,
    amount: amountHb
  };
}
```

## Tool 4 – `burn_skill_token`

Seller burns 1 MSKL unit after delivery (reputation proof).

```js
export async function burnSkillToken(tokenId, amount = 1, supplyKeyDer) {
  const client = getClient();
  const supplyKey = PrivateKey.fromStringDer(supplyKeyDer);

  const tx = await new TokenBurnTransaction()
    .setTokenId(tokenId)
    .setAmount(amount)
    .freezeWith(client)
    .sign(supplyKey);

  const response = await tx.execute(client);
  const receipt = await response.getReceipt(client);

  return {
    status: receipt.status.toString(),
    transactionId: response.transactionId.toString(),
    burned: amount,
    tokenId
  };
}
```

## Tool 5 – `query_mirror_node`

Lightweight wrapper for Mirror Node endpoints.

```js
export async function queryMirrorNode({ endpoint, id = '', query = {} }) {
  const path = id ? `${endpoint}/${id}` : endpoint;
  return queryMirrorNode(path, query);
}

export async function getBurnCount(tokenId) {
  const data = await queryMirrorNode(`tokens/${tokenId}`);
  const initial = Number(data.initial_supply);
  const current = Number(data.total_supply);
  return initial - current;
}

export async function verifyTransaction(transactionId) {
  return queryMirrorNode('transactions', { transactionId });
}
```

## Tool Registration Metadata

```js
export const htsTools = [
  {
    name: 'create_agent_account',
    description: 'Create a new Hedera account for an agent with initial HBAR balance',
    parameters: {
      type: 'object',
      properties: {
        initialBalanceHb: { type: 'number', default: 10 },
        maxAutoTokenAssociations: { type: 'number', default: 10 }
      }
    }
  },
  {
    name: 'mint_skill_token',
    description: 'Mint a fungible skill token on HTS',
    parameters: {
      type: 'object',
      properties: {
        tokenName: { type: 'string' },
        tokenSymbol: { type: 'string' },
        initialSupply: { type: 'number', default: 100 },
        maxSupply: { type: 'number', default: 100 },
        decimals: { type: 'number', default: 0 },
        memo: { type: 'object' }
      },
      required: ['tokenName', 'tokenSymbol']
    }
  },
  {
    name: 'transfer_hbar',
    description: 'Transfer HBAR payment to a seller account',
    parameters: {
      type: 'object',
      properties: {
        recipientId: { type: 'string' },
        amountHb: { type: 'number' },
        memo: { type: 'string' }
      },
      required: ['recipientId', 'amountHb']
    }
  },
  {
    name: 'burn_skill_token',
    description: 'Burn skill token units as proof of delivery',
    parameters: {
      type: 'object',
      properties: {
        tokenId: { type: 'string' },
        amount: { type: 'number', default: 1 },
        supplyKey: { type: 'string' }
      },
      required: ['tokenId', 'supplyKey']
    }
  },
  {
    name: 'query_mirror_node',
    description: 'Query Hedera Mirror Node for account, token, or transaction data',
    parameters: {
      type: 'object',
      properties: {
        endpoint: {
          type: 'string',
          enum: ['accounts', 'tokens', 'transactions']
        },
        id: { type: 'string' },
        query: { type: 'object' }
      },
      required: ['endpoint']
    }
  }
];
```
