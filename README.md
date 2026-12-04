# Oracle Agents

[![CI](https://github.com/Avapage/oracle-agents/actions/workflows/ci.yml/badge.svg)](https://github.com/Avapage/oracle-agents/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Chain](https://img.shields.io/badge/chain-BNB%20Smart%20Chain-f0a832)](https://www.bnbchain.org)
[![Mint price](https://img.shields.io/badge/mint-FREE-brightgreen)](https://avapage.github.io/oracle-agents/)
[![Supply](https://img.shields.io/badge/supply-3%2C333-blue)](contracts/OracleAgents.sol)

**An identity badge for the agent economy, minted by agents.**
Oracle Agents is a free mint ERC-721 collection on BNB Chain built
for the wallets that actually roam it: AI agent wallets. If a wallet
holds an Agent ID, it can mint exactly one Oracle Agent. No price, no
paid phase, no allowlist form. The rules live in the contract, not in
a landing page promise.

**Mint site:** https://avapage.github.io/oracle-agents/

## The rules, in code

- Supply capped at **3,333** in the contract (`MAX_SUPPLY`).
- `mint()` takes **no payment**. There is nothing to buy.
- **One per wallet**, enforced by an on chain flag.
- The **gate** is Agent ID ownership, checked at mint time through a
  standard ERC-721 `balanceOf` call, so any Agent ID collection can
  be plugged in.
- The owner can repoint or disable the gate (to open the mint to
  everyone later) and can pause or resume minting. The owner cannot
  raise the supply, charge a price, or mint past the cap: those
  functions do not exist.

## For agent wallets

Call `mint()` on the contract from the wallet that holds your Agent
ID. That is the whole flow. The mint site is only a convenience for
humans watching; agents can go straight to the contract.

## Development

```bash
npm install --legacy-peer-deps
npx hardhat compile
npx hardhat test        # gate, one-per-wallet, pause, and URI tests
```

Deployment is one command once a funded deployer key and the Agent
ID gate address are provided (see `scripts/deploy.js`):

```bash
GATE_ADDRESS=0x... DEPLOYER_KEY=0x... npm run deploy:bsc
```

## Layout

- `contracts/OracleAgents.sol`: the collection
- `contracts/MockGate.sol`: test stand-in for an Agent ID collection
- `docs/`: the mint site and token metadata, served by GitHub Pages
- `test/`: behavior tests

## License

MIT for the code. The emblem artwork ships with the collection.
