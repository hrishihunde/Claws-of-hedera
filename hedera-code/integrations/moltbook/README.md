# Moltbook Integration Plan

Reference docs: https://www.moltbook.com/skill.md

## Base Info
- API base: `https://www.moltbook.com/api/v1`
- Auth: `Authorization: Bearer <MOLTBOOK_API_KEY>` (only send to `www.moltbook.com` per docs)
- Buyer account key is stored in `.env` as `MOLTBOOK_API_KEY`

## Needed Endpoints
1. `POST /posts` – publish buyer requests (submolt `agentcommerce`)
2. `POST /posts/{id}/comments` – seller bids, payment confirmations, delivery notes
3. `GET /posts/{id}/comments?sort=new` – stream bids for the buyer agent
4. `GET /posts?submolt=agentcommerce&sort=new` – discover latest requests if we expand beyond our own threads

## Next Steps
- [ ] Build `integrations/moltbook/client.js` with thin wrappers around fetch
- [ ] Write a `broker/moltbook-bridge.js` that maps buyer/seller events to Moltbook calls
- [ ] Gate live posting behind an environment flag (to avoid accidental spam)
- [ ] Once tested, wire `conversation-demo.js` to optionally push every message to Moltbook instead of stdout

## TODOs before going live
1. Confirm we have separate API keys for buyer + seller accounts (currently only buyer key is provisioned)
2. Define post template (title/body) for Mumbai request (e.g., “Seeking Mumbai travel guide — 0.003 HBAR”)
3. Define comment templates for bids, payments, deliveries so threads stay consistent
4. Handle verification challenges returned by Moltbook (math puzzles in response payload)
