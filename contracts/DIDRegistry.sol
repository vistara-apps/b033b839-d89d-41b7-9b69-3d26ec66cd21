// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/cryptography/ECDSA.sol";

contract DIDRegistry is Ownable {
    using ECDSA for bytes32;

    struct DIDDocument {
        address controller;
        string did;
        bytes32 publicKey;
        uint256 createdAt;
        uint256 updatedAt;
        bool active;
        mapping(string => string) attributes; // Additional verifiable attributes
    }

    mapping(bytes32 => DIDDocument) public dids;
    mapping(address => bytes32[]) public controllerDIDs;

    // Events
    event DIDCreated(bytes32 indexed didHash, address indexed controller, string did);
    event DIDUpdated(bytes32 indexed didHash, address indexed controller);
    event DIDDeactivated(bytes32 indexed didHash, address indexed controller);
    event AttributeSet(bytes32 indexed didHash, string key, string value);

    // Create a new DID
    function createDID(string memory _did, bytes32 _publicKey) external returns (bytes32) {
        bytes32 didHash = keccak256(abi.encodePacked(_did));
        require(dids[didHash].controller == address(0), "DID already exists");

        DIDDocument storage doc = dids[didHash];
        doc.controller = msg.sender;
        doc.did = _did;
        doc.publicKey = _publicKey;
        doc.createdAt = block.timestamp;
        doc.updatedAt = block.timestamp;
        doc.active = true;

        controllerDIDs[msg.sender].push(didHash);

        emit DIDCreated(didHash, msg.sender, _did);
        return didHash;
    }

    // Update DID attributes
    function setAttribute(bytes32 _didHash, string memory _key, string memory _value) external {
        require(dids[_didHash].controller == msg.sender, "Not controller");
        require(dids[_didHash].active, "DID not active");

        dids[_didHash].attributes[_key] = _value;
        dids[_didHash].updatedAt = block.timestamp;

        emit AttributeSet(_didHash, _key, _value);
    }

    // Verify DID ownership with signature
    function verifyDID(bytes32 _didHash, bytes memory _signature) external view returns (bool) {
        require(dids[_didHash].active, "DID not active");

        bytes32 messageHash = keccak256(abi.encodePacked("Verify ownership of DID", _didHash, msg.sender));
        bytes32 ethSignedMessageHash = messageHash.toEthSignedMessageHash();

        return dids[_didHash].publicKey == ECDSA.recover(ethSignedMessageHash, _signature);
    }

    // Check if DID has specific attribute
    function hasAttribute(bytes32 _didHash, string memory _key, string memory _expectedValue) external view returns (bool) {
        return keccak256(abi.encodePacked(dids[_didHash].attributes[_key])) == keccak256(abi.encodePacked(_expectedValue));
    }

    // Deactivate DID
    function deactivateDID(bytes32 _didHash) external {
        require(dids[_didHash].controller == msg.sender, "Not controller");

        dids[_didHash].active = false;
        dids[_didHash].updatedAt = block.timestamp;

        emit DIDDeactivated(_didHash, msg.sender);
    }

    // Get DID info
    function getDID(bytes32 _didHash) external view returns (
        address controller,
        string memory did,
        bytes32 publicKey,
        uint256 createdAt,
        uint256 updatedAt,
        bool active
    ) {
        DIDDocument storage doc = dids[_didHash];
        return (
            doc.controller,
            doc.did,
            doc.publicKey,
            doc.createdAt,
            doc.updatedAt,
            doc.active
        );
    }

    // Get controller's DIDs
    function getControllerDIDs(address _controller) external view returns (bytes32[] memory) {
        return controllerDIDs[_controller];
    }

    // Check if DID is active
    function isDIDActive(bytes32 _didHash) external view returns (bool) {
        return dids[_didHash].active;
    }
}

