# Buyer Agent Playbook (20 Steps)

1. **Boot** – Load `.env`, hydrate Hedera client, confirm Mirror Node reachability.
2. **Account Check** – Verify `BUYER_ACCOUNT_ID` exists and has ≥0.01 HBAR.
3. **Catalog Requests** – Determine the next skill request to publish (Mumbai travel guide by default).
4. **Request Compose** – Call `compose_skill_request` (see SKILL.md) with title/scope/tags/budget.
5. **Broadcast** – Publish the request to the broker (HOL Registry) and DM queue.
6. **Mock Injection** – Load WanderScope + ChowPatty static bids for UI parity.
7. **Bid Intake** – Listen for seller bids until timeout or `minBids` satisfied.
8. **Mirror Refresh** – For every bid, fetch seller burn count via `query_mirror_node`.
9. **Score Compute** – Use `evaluate_bids` (weighted domain × reputation × price).
10. **Sort + Select** – Choose the highest `weightedScore`; keep runners-up for audit.
11. **Notify Winner** – DM selected seller with structured JSON payload.
12. **Prepare Payment Memo** – JSON memo referencing token + timestamp.
13. **Execute Payment** – Call `transfer_hbar` for 0.003 HBAR → seller account.
14. **Receipt Store** – Log transaction ID + memo; share with seller.
15. **Await Delivery** – Block until `mumbai_travel.md` (or equivalent) arrives.
16. **Verify Delivery** – Basic sanity (non-empty markdown) + optional hash match.
17. **Reputation Check** – Wait 5s, then query burn count to confirm +1 delta.
18. **Close Loop** – Send confirmation DM; update registry state to COMPLETE.
19. **Archive Artifacts** – Persist the received file and corresponding metadata.
20. **Reset** – Ready the agent for the next buyer request cycle.
