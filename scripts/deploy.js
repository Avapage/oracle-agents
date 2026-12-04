// Deploy OracleAgents.
// Required env: GATE_ADDRESS (the Agent ID collection that gates the free mint)
// Optional env: BASE_URI (metadata base, can also be set later with setBaseURI)
const { ethers } = require("hardhat");

async function main() {
  const gate = process.env.GATE_ADDRESS;
  if (!gate) throw new Error("GATE_ADDRESS env var is required");
  const [deployer] = await ethers.getSigners();
  console.log("Deployer:", deployer.address);
  const balance = await deployer.getBalance();
  console.log("Balance:", ethers.utils.formatEther(balance), "BNB");
  const Oracle = await ethers.getContractFactory("OracleAgents");
  const oracle = await Oracle.deploy(gate);
  await oracle.deployed();
  const address = oracle.address;
  console.log("OracleAgents deployed to:", address);
  if (process.env.BASE_URI) {
    const tx = await oracle.setBaseURI(process.env.BASE_URI);
    await tx.wait();
    console.log("Base URI set to:", process.env.BASE_URI);
  }
  console.log("Contract:", address);
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
