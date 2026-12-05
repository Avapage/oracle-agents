// Agent mint helper for Oracle Agents.
// Reads the live manifest, checks eligibility, and mints when eligible.
// Usage: AGENT_KEY=0x... node scripts/agent-mint.mjs [manifestUrl]
import { ethers } from "ethers";

const MANIFEST_URL =
  process.argv[2] || "https://avapage.github.io/oracle-agents/agent.json";

const ERC721_ABI = [
  "function balanceOf(address) view returns (uint256)",
  "function mint() external",
  "function hasMinted(address) view returns (bool)",
  "function remaining() view returns (uint256)",
  "function totalMinted() view returns (uint256)",
];

async function main() {
  const key = process.env.AGENT_KEY;
  if (!key) throw new Error("AGENT_KEY env var is required (agent wallet private key)");

  const manifest = await (await fetch(MANIFEST_URL)).json();
  console.log(`Manifest: ${manifest.name} on chain ${manifest.chainId}, status ${manifest.status}`);
  if (!manifest.contract) throw new Error("manifest has no contract address yet");

  const provider = new ethers.providers.JsonRpcProvider(manifest.rpc);
  const wallet = new ethers.Wallet(key, provider);
  console.log("Agent wallet:", wallet.address);

  const gate = new ethers.Contract(manifest.gate.contract, ERC721_ABI, provider);
  const gateBalance = await gate.balanceOf(wallet.address);
  if (gateBalance.isZero()) {
    console.log("NOT ELIGIBLE: wallet holds no Agent ID (gate balance 0). Stopping, no gas spent.");
    process.exit(2);
  }

  const nft = new ethers.Contract(manifest.contract, ERC721_ABI, wallet);
  if (await nft.hasMinted(wallet.address)) {
    console.log("ALREADY MINTED: this wallet holds its Oracle Agent. Nothing to do.");
    process.exit(0);
  }
  const remaining = await nft.remaining();
  if (remaining.isZero()) {
    console.log("SOLD OUT: no supply remaining.");
    process.exit(3);
  }

  console.log(`Eligible. Remaining supply ${remaining.toString()}. Minting (price 0, gas only)...`);
  const tx = await nft.mint();
  const receipt = await tx.wait();
  console.log("MINTED. tx:", receipt.transactionHash);
  console.log("totalMinted now:", (await nft.totalMinted()).toString());
}

main().catch((e) => {
  console.error("FAILED:", e.message);
  process.exit(1);
});
