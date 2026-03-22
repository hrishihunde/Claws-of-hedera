import {
  Client,
  PrivateKey,
  TokenCreateTransaction,
  TokenSupplyType,
  TokenType
} from '@hashgraph/sdk';
import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '.env') });

function parsePrivateKey(value) {
  if (!value) throw new Error('Missing private key');
  let clean = value.trim();

  if (clean.startsWith('0x')) clean = clean.slice(2);

  if (clean.length === 64) {
    const bytes = Buffer.from(clean, 'hex');
    return PrivateKey.fromBytesECDSA(bytes);
  }

  if (clean.startsWith('302e') || clean.startsWith('302f')) {
    return PrivateKey.fromString(`0x${clean}`);
  }

  return PrivateKey.fromString(clean);
}

function getEnv(name) {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is required`);
  return value.trim();
}

async function main() {
  const operatorId = getEnv('HEDERA_OPERATOR_ID');
  const operatorKey = parsePrivateKey(getEnv('HEDERA_OPERATOR_KEY'));
  const network = process.env.HEDERA_NETWORK === 'mainnet' ? 'mainnet' : 'testnet';

  const sellerAccountId = getEnv('SELLER1_ACCOUNT_ID');
  const sellerKey = parsePrivateKey(getEnv('SELLER1_PRIVATE_KEY'));

  const client = network === 'mainnet' ? Client.forMainnet() : Client.forTestnet();
  client.setOperator(operatorId, operatorKey);

  const memo = {
    skill: 'mumbai-travel-guide',
    type: 'skill',
    price: 300000,
    seller: sellerAccountId,
    v: 1
  };

  console.log('Operator pub:', operatorKey.publicKey.toStringRaw());
  console.log('Seller pub:', sellerKey.publicKey.toStringRaw());

  const supplyKey = PrivateKey.generateED25519();

  const frozen = await new TokenCreateTransaction()
    .setTokenName('MUMBAI_SKILL')
    .setTokenSymbol('MSKL')
    .setTokenType(TokenType.FungibleCommon)
    .setSupplyType(TokenSupplyType.Finite)
    .setInitialSupply(100)
    .setMaxSupply(100)
    .setDecimals(0)
    .setTreasuryAccountId(sellerAccountId)
    .setSupplyKey(supplyKey)
    .setTokenMemo(JSON.stringify(memo))
    .freezeWith(client);

  const signedByTreasury = await frozen.sign(sellerKey);
  const signedTx = await signedByTreasury.sign(operatorKey);

  const response = await signedTx.execute(client);
  const receipt = await response.getReceipt(client);
  const tokenId = receipt.tokenId?.toString();

  if (!tokenId) {
    throw new Error('Token ID missing from receipt');
  }

  console.log('Token minted successfully');
  console.log(`SELLER1_TOKEN_ID=${tokenId}`);
  console.log(`SELLER1_SUPPLY_KEY=${supplyKey.toStringDer()}`);
}

main().catch(err => {
  console.error('Mint failed:', err);
  process.exit(1);
});
