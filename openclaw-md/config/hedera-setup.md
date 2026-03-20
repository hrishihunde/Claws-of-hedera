# Hedera Setup - Common Layer

Shared SDK utilities for the Buyer + MumbaiLocal Seller agents.

## 1. Dependencies

```bash
npm install @hashgraph/sdk dotenv
```

- Requires **Node.js ≥ 22** (matches OpenClaw v2026 runtime).
- `dotenv` only needed for local scripts; OpenClaw agents read env vars from `~/.openclaw/env` automatically.

## 2. Environment Variables

```
HEDERA_OPERATOR_ID=0.0.XXXXXXX
HEDERA_OPERATOR_KEY=0x<private-key-hex>
HEDERA_NETWORK=testnet
MOONSHOT_API_KEY=sk-...
```

The operator key is ED25519 or ECDSA-SECP256k1 in DER/hex format (prefix with `0x`).

## 3. Client Factory

```js
import { Client } from '@hashgraph/sdk';
import dotenv from 'dotenv';

dotenv.config();

export function createHederaClient() {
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
```

## 4. Account Creation (Touchpoint #1)

Both agents call `create_agent_account` during initialization. Parameters:

- `initialBalanceHb`: default `10`
- `maxAutoTokenAssociations`: default `10`

Implementation lives in `hedera-hts/SKILL.md`.

## 5. Mirror Node Queries

Base URL: `https://testnet.mirrornode.hedera.com`

Usage examples:

```js
const MIRROR = 'https://testnet.mirrornode.hedera.com/api/v1';

export async function getToken(tokenId) {
  const res = await fetch(`${MIRROR}/tokens/${tokenId}`);
  if (!res.ok) throw new Error(`Mirror Node error: ${res.status}`);
  return res.json();
}

export async function getAccount(accountId) {
  const res = await fetch(`${MIRROR}/accounts/${accountId}`);
  if (!res.ok) throw new Error(`Mirror Node error: ${res.status}`);
  return res.json();
}
```

Mirror Node is used for:

1. Verifying account creation
2. Fetching token supply + burn count (reputation)
3. Verifying HBAR payments
4. Auditing completed trades

## 6. HTS Touchpoints Recap

| # | Stage | Hedera Operation | Actor |
|---|-------|------------------|-------|
|1|Account bootstrap|`AccountCreateTransaction`|Buyer + Seller|
|2|Skill token mint|`TokenCreateTransaction`|Seller only|
|3|Payment|`TransferTransaction`|Buyer only|
|4|Delivery proof|`TokenBurnTransaction`|Seller only|

Hedera Consensus Service is **not** used in this MVP (stripped for simplicity per canonical decision.).