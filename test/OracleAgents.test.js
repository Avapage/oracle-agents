const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("OracleAgents", function () {
  async function deploy() {
    const [owner, agent, stranger] = await ethers.getSigners();
    const Gate = await ethers.getContractFactory("MockGate");
    const gate = await Gate.deploy();
    const Oracle = await ethers.getContractFactory("OracleAgents");
    const oracle = await Oracle.deploy(gate.address);
    await gate.give(agent.address);
    return { oracle, gate, owner, agent, stranger };
  }

  it("lets an Agent ID holder mint free, exactly once", async function () {
    const { oracle, agent } = await deploy();
    await oracle.connect(agent).mint();
    expect(await oracle.balanceOf(agent.address)).to.equal(1n);
    expect(await oracle.totalMinted()).to.equal(1n);
    await expect(oracle.connect(agent).mint()).to.be.revertedWith("one per wallet");
  });

  it("rejects wallets without an Agent ID", async function () {
    const { oracle, stranger } = await deploy();
    await expect(oracle.connect(stranger).mint()).to.be.revertedWith("Agent ID required");
  });

  it("owner can open the mint to everyone by disabling the gate", async function () {
    const { oracle, stranger } = await deploy();
    await oracle.setGate(ethers.constants.AddressZero, false);
    await oracle.connect(stranger).mint();
    expect(await oracle.balanceOf(stranger.address)).to.equal(1n);
  });

  it("owner can close and reopen the mint", async function () {
    const { oracle, agent } = await deploy();
    await oracle.setMintOpen(false);
    await expect(oracle.connect(agent).mint()).to.be.revertedWith("mint is closed");
    await oracle.setMintOpen(true);
    await oracle.connect(agent).mint();
    expect(await oracle.totalMinted()).to.equal(1n);
  });

  it("serves token URIs from the base URI", async function () {
    const { oracle, agent } = await deploy();
    await oracle.setBaseURI("https://avapage.github.io/oracle-agents/metadata/");
    await oracle.connect(agent).mint();
    expect(await oracle.tokenURI(1n)).to.equal(
      "https://avapage.github.io/oracle-agents/metadata/1"
    );
  });
});
