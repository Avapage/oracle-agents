// Full testnet rehearsal on BSC testnet (chainId 97):
// deploys a MockGate as the Agent ID stand-in, deploys OracleAgents
// gated by it, sets the real metadata base URI, then mints one token
// from the deployer (who holds a gate token) to prove the whole flow.
const { ethers } = require("hardhat");

async function main() {
  const [deployer] = await ethers.getSigners();
  const balance = await deployer.getBalance();
  console.log("Deployer:", deployer.address);
  console.log("Balance:", ethers.utils.formatEther(balance), "tBNB");
  if (balance.isZero()) throw new Error("deployer has no testnet BNB yet");

  const Gate = await ethers.getContractFactory("MockGate");
  const gate = await Gate.deploy();
  await gate.deployed();
  console.log("MockGate:", gate.address);

  const giveTx = await gate.give(deployer.address);
  await giveTx.wait();
  console.log("Gate token given to deployer");

  const Oracle = await ethers.getContractFactory("OracleAgents");
  const oracle = await Oracle.deploy(gate.address);
  await oracle.deployed();
  console.log("OracleAgents:", oracle.address);

  const baseTx = await oracle.setBaseURI("https://avapage.github.io/oracle-agents/metadata/");
  await baseTx.wait();
  console.log("Base URI set");

  const mintTx = await oracle.mint();
  const receipt = await mintTx.wait();
  console.log("Proof mint tx:", receipt.transactionHash);
  console.log("totalMinted:", (await oracle.totalMinted()).toString());
  console.log("tokenURI(1):", await oracle.tokenURI(1));
  console.log("owner of #1:", await oracle.ownerOf(1));
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
