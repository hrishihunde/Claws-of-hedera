# MumbaiLocal Seller Playbook (21 Steps)

1. **Boot** – Load `.env`, confirm `SELLER1_ACCOUNT_ID` + token ID present.
2. **Account Health** – Verify balance ≥ 5 HBAR via Mirror Node.
3. **Token Check** – Ensure MSKL token exists; mint if `SELLER1_TOKEN_ID` unset.
4. **Watcher Start** – Subscribe to buyer request feed (HOL Registry channel).
5. **Request Intake** – For each post, normalize tags and compute `matchScore`.
6. **Threshold Gate** – Continue only if `matchScore >= 0.60`.
7. **Reputation Fetch** – Call `getBurnCount` for latest MSKL reputation.
8. **Bid Compose** – Build JSON per `composeBid` in SKILL.md.
9. **Bid Submit** – Send to broker + DM buyer.
10. **Await Selection** – Idle until buyer confirmation or timeout.
11. **Confirm Terms** – Re-state price, token ID, delivery artifact.
12. **Prepare Asset** – Load `skills/mumbai_travel.md` into memory.
13. **Deliver File** – Send markdown via DM (autonomous channel).
14. **Signal Delivery** – Post JSON receipt referencing hash + timestamp.
15. **Await Payment** – Listen for `transfer_hbar` transaction ID.
16. **Verify Payment** – Mirror Node lookup ensuring +0.003 HBAR credit.
17. **Burn Token** – Call `burn_skill_token` with 1 unit.
18. **Verify Burn** – Wait 5 s, re-fetch burn count, confirm +1 increment.
19. **Thank Buyer** – Friendly confirmation, include new reputation tally.
20. **Archive Trade** – Store metadata for audit.
21. **Reset Watcher** – Ready for next request.
