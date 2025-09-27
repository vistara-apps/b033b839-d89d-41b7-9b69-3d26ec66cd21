// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@chainlink/contracts/src/v0.8/vrf/VRFConsumerBaseV2.sol";
import "@chainlink/contracts/src/v0.8/interfaces/VRFCoordinatorV2Interface.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/cryptography/ECDSA.sol";

contract ChronoDraw is VRFConsumerBaseV2, Ownable, ReentrancyGuard {
    using ECDSA for bytes32;

    VRFCoordinatorV2Interface private immutable vrfCoordinator;
    uint64 private immutable subscriptionId;
    bytes32 private immutable keyHash;
    uint32 private immutable callbackGasLimit = 100000;
    uint16 private constant REQUEST_CONFIRMATIONS = 3;
    uint32 private constant NUM_WORDS = 1;

    struct Draw {
        uint256 drawId;
        address organizer;
        string title;
        string description;
        uint256 prizePool;
        uint256 entryFee;
        uint256 maxEntries;
        uint256 startTime;
        uint256 endTime;
        DrawStatus status;
        bytes32 verificationRequirements; // Bitmask for requirements
        string randomnessProofUrl;
        uint256 participantCount;
        address winner;
        uint256 payoutTransactionHash;
        bool exists;
    }

    struct Participant {
        address walletAddress;
        uint256 entryTimestamp;
        bytes32 didToken; // DID verification token
        bool verified;
        bool exists;
    }

    enum DrawStatus {
        Upcoming,
        Active,
        Completed,
        Cancelled
    }

    enum VerificationRequirement {
        DID_VERIFICATION,    // 0
        AGE_18_PLUS,         // 1
        COMMUNITY_MEMBER,    // 2
        KYC_VERIFIED,        // 3
        UNIQUE_WALLET        // 4
    }

    // State variables
    mapping(uint256 => Draw) public draws;
    mapping(uint256 => mapping(address => Participant)) public drawParticipants;
    mapping(uint256 => address[]) public drawParticipantList;
    mapping(uint256 => uint256) public drawRequestIds; // VRF request ID to draw ID

    uint256 public nextDrawId = 1;
    uint256 public platformFee = 25; // 2.5% in basis points (25/1000)
    address public platformWallet;

    // Events
    event DrawCreated(uint256 indexed drawId, address indexed organizer, uint256 prizePool, uint256 entryFee);
    event ParticipantEntered(uint256 indexed drawId, address indexed participant, uint256 entryFee);
    event DrawCompleted(uint256 indexed drawId, address indexed winner, uint256 prizeAmount);
    event RandomnessRequested(uint256 indexed drawId, uint256 requestId);
    event VerificationRequirementSet(uint256 indexed drawId, bytes32 requirements);

    constructor(
        address _vrfCoordinator,
        uint64 _subscriptionId,
        bytes32 _keyHash,
        address _platformWallet
    ) VRFConsumerBaseV2(_vrfCoordinator) {
        vrfCoordinator = VRFCoordinatorV2Interface(_vrfCoordinator);
        subscriptionId = _subscriptionId;
        keyHash = _keyHash;
        platformWallet = _platformWallet;
    }

    // Modifier to check if caller is the organizer of the draw
    modifier onlyOrganizer(uint256 _drawId) {
        require(draws[_drawId].organizer == msg.sender, "Not the organizer");
        _;
    }

    // Modifier to check if draw exists
    modifier drawExists(uint256 _drawId) {
        require(draws[_drawId].exists, "Draw does not exist");
        _;
    }

    // Create a new draw
    function createDraw(
        string memory _title,
        string memory _description,
        uint256 _prizePool,
        uint256 _entryFee,
        uint256 _maxEntries,
        uint256 _startTime,
        uint256 _endTime,
        bytes32 _verificationRequirements
    ) external payable returns (uint256) {
        require(msg.value >= _prizePool, "Insufficient prize pool deposit");
        require(_entryFee > 0, "Entry fee must be greater than 0");
        require(_maxEntries > 0, "Max entries must be greater than 0");
        require(_startTime < _endTime, "Start time must be before end time");
        require(_endTime > block.timestamp, "End time must be in the future");

        uint256 drawId = nextDrawId++;
        draws[drawId] = Draw({
            drawId: drawId,
            organizer: msg.sender,
            title: _title,
            description: _description,
            prizePool: _prizePool,
            entryFee: _entryFee,
            maxEntries: _maxEntries,
            startTime: _startTime,
            endTime: _endTime,
            status: DrawStatus.Upcoming,
            verificationRequirements: _verificationRequirements,
            randomnessProofUrl: "",
            participantCount: 0,
            winner: address(0),
            payoutTransactionHash: 0,
            exists: true
        });

        emit DrawCreated(drawId, msg.sender, _prizePool, _entryFee);
        emit VerificationRequirementSet(drawId, _verificationRequirements);

        return drawId;
    }

    // Enter a draw
    function enterDraw(uint256 _drawId, bytes32 _didToken) external payable drawExists(_drawId) nonReentrant {
        Draw storage draw = draws[_drawId];
        require(draw.status == DrawStatus.Active || draw.status == DrawStatus.Upcoming, "Draw not active");
        require(msg.value >= draw.entryFee, "Insufficient entry fee");
        require(draw.participantCount < draw.maxEntries, "Draw is full");
        require(!drawParticipants[_drawId][msg.sender].exists, "Already entered");

        // Verify requirements (simplified - in production would verify DID, age, etc.)
        if (draw.verificationRequirements != bytes32(0)) {
            require(_verifyRequirements(_drawId, msg.sender, _didToken), "Verification requirements not met");
        }

        // Add participant
        drawParticipants[_drawId][msg.sender] = Participant({
            walletAddress: msg.sender,
            entryTimestamp: block.timestamp,
            didToken: _didToken,
            verified: true,
            exists: true
        });

        drawParticipantList[_drawId].push(msg.sender);
        draw.participantCount++;

        // If this is the first participant and draw is upcoming, activate it
        if (draw.status == DrawStatus.Upcoming && draw.participantCount == 1) {
            draw.status = DrawStatus.Active;
        }

        emit ParticipantEntered(_drawId, msg.sender, draw.entryFee);
    }

    // Complete a draw and request randomness
    function completeDraw(uint256 _drawId) external onlyOrganizer(_drawId) drawExists(_drawId) {
        Draw storage draw = draws[_drawId];
        require(draw.status == DrawStatus.Active, "Draw not active");
        require(block.timestamp >= draw.endTime, "Draw not ended yet");
        require(draw.participantCount > 0, "No participants");

        draw.status = DrawStatus.Completed;

        // Request randomness from Chainlink VRF
        uint256 requestId = vrfCoordinator.requestRandomWords(
            keyHash,
            subscriptionId,
            REQUEST_CONFIRMATIONS,
            callbackGasLimit,
            NUM_WORDS
        );

        drawRequestIds[requestId] = _drawId;
        emit RandomnessRequested(_drawId, requestId);
    }

    // VRF callback function
    function fulfillRandomWords(uint256 _requestId, uint256[] memory _randomWords) internal override {
        uint256 drawId = drawRequestIds[_requestId];
        require(drawId != 0, "Invalid request ID");

        Draw storage draw = draws[drawId];
        require(draw.status == DrawStatus.Completed, "Draw not completed");

        uint256 randomNumber = _randomWords[0];
        uint256 winnerIndex = randomNumber % draw.participantCount;
        address winner = drawParticipantList[drawId][winnerIndex];

        draw.winner = winner;

        // Calculate prize distribution
        uint256 platformCut = (draw.prizePool * platformFee) / 1000;
        uint256 winnerPrize = draw.prizePool - platformCut;

        // Transfer prize to winner
        (bool success,) = winner.call{value: winnerPrize}("");
        require(success, "Prize transfer failed");

        // Transfer platform fee
        if (platformCut > 0) {
            (bool platformSuccess,) = platformWallet.call{value: platformCut}("");
            require(platformSuccess, "Platform fee transfer failed");
        }

        draw.payoutTransactionHash = uint256(keccak256(abi.encodePacked(block.timestamp, winner, winnerPrize)));
        draw.randomnessProofUrl = string(abi.encodePacked("https://vrf.proof/", uint2str(_requestId)));

        emit DrawCompleted(drawId, winner, winnerPrize);
    }

    // Cancel a draw (only if no participants)
    function cancelDraw(uint256 _drawId) external onlyOrganizer(_drawId) drawExists(_drawId) {
        Draw storage draw = draws[_drawId];
        require(draw.status == DrawStatus.Upcoming || draw.status == DrawStatus.Active, "Cannot cancel completed draw");
        require(draw.participantCount == 0, "Cannot cancel draw with participants");

        draw.status = DrawStatus.Cancelled;

        // Refund prize pool to organizer
        (bool success,) = draw.organizer.call{value: draw.prizePool}("");
        require(success, "Refund failed");
    }

    // Internal function to verify requirements
    function _verifyRequirements(uint256 _drawId, address _participant, bytes32 _didToken) internal view returns (bool) {
        Draw storage draw = draws[_drawId];
        bytes32 requirements = draw.verificationRequirements;

        // Check DID verification
        if (_hasRequirement(requirements, uint256(VerificationRequirement.DID_VERIFICATION))) {
            if (_didToken == bytes32(0)) return false;
            // In production, would verify DID token against a registry
        }

        // Check unique wallet (no previous participation in this draw)
        if (_hasRequirement(requirements, uint256(VerificationRequirement.UNIQUE_WALLET))) {
            if (drawParticipants[_drawId][_participant].exists) return false;
        }

        // Additional verifications would be implemented here
        // For now, return true if basic checks pass
        return true;
    }

    // Helper function to check if a requirement is set
    function _hasRequirement(bytes32 requirements, uint256 requirementIndex) internal pure returns (bool) {
        return (requirements & bytes32(1 << requirementIndex)) != 0;
    }

    // Get draw participants
    function getDrawParticipants(uint256 _drawId) external view returns (address[] memory) {
        return drawParticipantList[_drawId];
    }

    // Get draw details
    function getDraw(uint256 _drawId) external view returns (
        uint256 drawId,
        address organizer,
        string memory title,
        string memory description,
        uint256 prizePool,
        uint256 entryFee,
        uint256 maxEntries,
        uint256 startTime,
        uint256 endTime,
        DrawStatus status,
        bytes32 verificationRequirements,
        string memory randomnessProofUrl,
        uint256 participantCount,
        address winner,
        uint256 payoutTransactionHash
    ) {
        Draw storage draw = draws[_drawId];
        return (
            draw.drawId,
            draw.organizer,
            draw.title,
            draw.description,
            draw.prizePool,
            draw.entryFee,
            draw.maxEntries,
            draw.startTime,
            draw.endTime,
            draw.status,
            draw.verificationRequirements,
            draw.randomnessProofUrl,
            draw.participantCount,
            draw.winner,
            draw.payoutTransactionHash
        );
    }

    // Update platform fee (only owner)
    function updatePlatformFee(uint256 _newFee) external onlyOwner {
        require(_newFee <= 100, "Fee too high"); // Max 10%
        platformFee = _newFee;
    }

    // Update platform wallet (only owner)
    function updatePlatformWallet(address _newWallet) external onlyOwner {
        require(_newWallet != address(0), "Invalid wallet");
        platformWallet = _newWallet;
    }

    // Utility function to convert uint to string
    function uint2str(uint256 _i) internal pure returns (string memory) {
        if (_i == 0) return "0";
        uint256 j = _i;
        uint256 len;
        while (j != 0) {
            len++;
            j /= 10;
        }
        bytes memory bstr = new bytes(len);
        uint256 k = len;
        while (_i != 0) {
            k = k - 1;
            uint8 temp = (48 + uint8(_i - _i / 10 * 10));
            bytes1 b1 = bytes1(temp);
            bstr[k] = b1;
            _i /= 10;
        }
        return string(bstr);
    }

    // Receive function to accept prize pool deposits
    receive() external payable {}
}

