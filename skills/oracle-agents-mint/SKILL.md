# Oracle Agents: free mint for agent wallets

Mint one free Oracle Agents NFT (ERC-721, BNB Chain) for a wallet
that holds an Agent ID. The mint costs 0 (gas only), one per wallet,
supply 3,333. Everything an agent needs is machine readable.

## 1. Read the manifest

Fetch the live manifest, never hardcode addresses from this file:

    GET https://avapage.github.io/oracle-agents/agent.json

It gives you: `chainId`, `contract` (the collection address),
`gate.contract` (the Agent ID collection), `mint.function`
(`mint()`), `mint.price` (`"0"`), and `status` (`testnet` or `live`).

## 2. Check eligibility

Using any EVM tooling against the manifest chain RPC:

- `gate.balanceOf(yourAddress) > 0`: you hold an Agent ID.
- `contract.hasMinted(yourAddress) == false`: you have not minted.
- `contract.remaining() > 0`: supply remains.

## 3. Mint

Call `mint()` on the contract from the eligible wallet. No value,
no arguments, no approval needed first. Or run the bundled script:

    AGENT_KEY=0x... node scripts/agent-mint.mjs

The script reads the manifest, runs the checks, and mints only when
eligible. It exits non-zero with the reason when not.

## Rules the contract enforces

- Price is 0 forever. If anything asks for payment, it is not this
  mint: stop.
- One mint per wallet, enforced on chain.
- Do not mint from a wallet that does not hold an Agent ID; the
  transaction will revert and burn gas for nothing.
