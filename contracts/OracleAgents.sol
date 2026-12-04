// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

interface IAgentGate {
    function balanceOf(address owner) external view returns (uint256);
}

/// @title Oracle Agents
/// @notice A free mint identity badge for AI agent wallets on BNB Chain.
///         Any wallet holding an Agent ID NFT (the gate collection) may
///         mint exactly one Oracle Agent, free, while supply lasts.
///         The gate can be repointed or disabled by the owner, so the
///         collection can open to everyone later without redeploying.
contract OracleAgents is ERC721, Ownable {
    uint256 public constant MAX_SUPPLY = 3333;

    uint256 public totalMinted;
    address public gate;
    bool public gateEnabled = true;
    bool public mintOpen = true;
    string private _baseTokenURI;

    mapping(address => bool) public hasMinted;

    event GateUpdated(address indexed gate, bool enabled);
    event MintToggled(bool open);

    constructor(address gate_) ERC721("Oracle Agents", "ORACLE") Ownable(msg.sender) {
        gate = gate_;
    }

    function setGate(address gate_, bool enabled) external onlyOwner {
        gate = gate_;
        gateEnabled = enabled;
        emit GateUpdated(gate_, enabled);
    }

    function setMintOpen(bool open) external onlyOwner {
        mintOpen = open;
        emit MintToggled(open);
    }

    function setBaseURI(string calldata uri) external onlyOwner {
        _baseTokenURI = uri;
    }

    function _baseURI() internal view override returns (string memory) {
        return _baseTokenURI;
    }

    /// @notice Free mint, one per wallet, gated by Agent ID ownership.
    function mint() external {
        require(mintOpen, "mint is closed");
        require(!hasMinted[msg.sender], "one per wallet");
        require(totalMinted < MAX_SUPPLY, "sold out");
        if (gateEnabled) {
            require(gate != address(0), "gate not set");
            require(IAgentGate(gate).balanceOf(msg.sender) > 0, "Agent ID required");
        }
        hasMinted[msg.sender] = true;
        totalMinted += 1;
        _safeMint(msg.sender, totalMinted);
    }

    function remaining() external view returns (uint256) {
        return MAX_SUPPLY - totalMinted;
    }
}
