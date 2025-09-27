import { expect } from "chai";
import { ethers } from "hardhat";
import { ChronoDraw } from "../typechain-types";
import { SignerWithAddress } from "@nomicfoundation/hardhat-ethers/signers";

describe("ChronoDraw", function () {
  let chronoDraw: ChronoDraw;
  let owner: SignerWithAddress;
  let organizer: SignerWithAddress;
  let participant: SignerWithAddress;
  let platformWallet: SignerWithAddress;

  // Mock VRF Coordinator values
  const mockVrfCoordinator = ethers.ZeroAddress;
  const mockSubscriptionId = 1;
  const mockKeyHash = ethers.keccak256(ethers.toUtf8Bytes("test"));

  beforeEach(async function () {
    [owner, organizer, participant, platformWallet] = await ethers.getSigners();

    const ChronoDrawFactory = await ethers.getContractFactory("ChronoDraw");
    chronoDraw = await ChronoDrawFactory.deploy(
      mockVrfCoordinator,
      mockSubscriptionId,
      mockKeyHash,
      platformWallet.address
    );
    await chronoDraw.waitForDeployment();
  });

  describe("Draw Creation", function () {
    it("Should create a draw successfully", async function () {
      const prizePool = ethers.parseEther("1.0");
      const entryFee = ethers.parseEther("0.01");
      const maxEntries = 100;
      const startTime = Math.floor(Date.now() / 1000);
      const endTime = startTime + 86400; // 1 day later
      const verificationRequirements = ethers.zeroPadValue("0x01", 32); // DID_VERIFICATION

      await expect(
        chronoDraw.connect(organizer).createDraw(
          "Test Draw",
          "A test lottery draw",
          prizePool,
          entryFee,
          maxEntries,
          startTime,
          endTime,
          verificationRequirements,
          { value: prizePool }
        )
      ).to.emit(chronoDraw, "DrawCreated");

      const draw = await chronoDraw.getDraw(1);
      expect(draw[2]).to.equal("Test Draw"); // title
      expect(draw[3]).to.equal("A test lottery draw"); // description
      expect(draw[4]).to.equal(prizePool); // prizePool
    });

    it("Should reject draw creation with insufficient prize pool", async function () {
      const prizePool = ethers.parseEther("1.0");
      const entryFee = ethers.parseEther("0.01");

      await expect(
        chronoDraw.connect(organizer).createDraw(
          "Test Draw",
          "A test lottery draw",
          prizePool,
          entryFee,
          100,
          Math.floor(Date.now() / 1000),
          Math.floor(Date.now() / 1000) + 86400,
          ethers.zeroPadValue("0x00", 32),
          { value: ethers.parseEther("0.5") } // Insufficient
        )
      ).to.be.revertedWith("Insufficient prize pool deposit");
    });
  });

  describe("Draw Entry", function () {
    beforeEach(async function () {
      // Create a draw first
      const prizePool = ethers.parseEther("1.0");
      const entryFee = ethers.parseEther("0.01");

      await chronoDraw.connect(organizer).createDraw(
        "Test Draw",
        "A test lottery draw",
        prizePool,
        entryFee,
        100,
        Math.floor(Date.now() / 1000),
        Math.floor(Date.now() / 1000) + 86400,
        ethers.zeroPadValue("0x00", 32),
        { value: prizePool }
      );
    });

    it("Should allow participant to enter draw", async function () {
      const entryFee = ethers.parseEther("0.01");

      await expect(
        chronoDraw.connect(participant).enterDraw(
          1,
          ethers.zeroPadValue("0x00", 32), // Mock DID token
          { value: entryFee }
        )
      ).to.emit(chronoDraw, "ParticipantEntered");

      const draw = await chronoDraw.getDraw(1);
      expect(draw[12]).to.equal(1); // participantCount
    });

    it("Should reject entry with insufficient fee", async function () {
      await expect(
        chronoDraw.connect(participant).enterDraw(
          1,
          ethers.zeroPadValue("0x00", 32),
          { value: ethers.parseEther("0.005") } // Insufficient
        )
      ).to.be.revertedWith("Insufficient entry fee");
    });
  });

  describe("Draw Completion", function () {
    beforeEach(async function () {
      // Create and populate a draw
      const prizePool = ethers.parseEther("1.0");
      const entryFee = ethers.parseEther("0.01");

      await chronoDraw.connect(organizer).createDraw(
        "Test Draw",
        "A test lottery draw",
        prizePool,
        entryFee,
        100,
        Math.floor(Date.now() / 1000) - 3600, // Started 1 hour ago
        Math.floor(Date.now() / 1000) - 1800, // Ended 30 min ago
        ethers.zeroPadValue("0x00", 32),
        { value: prizePool }
      );

      // Add a participant
      await chronoDraw.connect(participant).enterDraw(
        1,
        ethers.zeroPadValue("0x00", 32),
        { value: entryFee }
      );
    });

    it("Should complete draw and select winner", async function () {
      await expect(
        chronoDraw.connect(organizer).completeDraw(1)
      ).to.emit(chronoDraw, "DrawCompleted");

      const draw = await chronoDraw.getDraw(1);
      expect(draw[8]).to.equal(2); // DrawStatus.Completed
      expect(draw[13]).to.equal(participant.address); // winner
    });
  });
});

