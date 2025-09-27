import { ethers } from "hardhat";

async function main() {
  console.log("Deploying ChronoDraw contracts...");

  // Get deployer
  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with account:", deployer.address);

  // Deploy DID Registry first
  console.log("Deploying DIDRegistry...");
  const DIDRegistry = await ethers.getContractFactory("DIDRegistry");
  const didRegistry = await DIDRegistry.deploy();
  await didRegistry.waitForDeployment();
  const didRegistryAddress = await didRegistry.getAddress();
  console.log("DIDRegistry deployed to:", didRegistryAddress);

  // Chainlink VRF configuration for Base
  const vrfCoordinator = "0x271682DEB8C4E0901D1a1550aD2e64D568E69909"; // Base mainnet
  const subscriptionId = 1234; // Replace with actual subscription ID
  const keyHash = "0x8af398995b04c28e9951adb9721ef74c74f93e6a478f39e7e0777be13527e7ef"; // 500 gwei key hash
  const platformWallet = deployer.address; // Replace with actual platform wallet

  // Deploy ChronoDraw
  console.log("Deploying ChronoDraw...");
  const ChronoDraw = await ethers.getContractFactory("ChronoDraw");
  const chronoDraw = await ChronoDraw.deploy(
    vrfCoordinator,
    subscriptionId,
    keyHash,
    platformWallet
  );
  await chronoDraw.waitForDeployment();
  const chronoDrawAddress = await chronoDraw.getAddress();
  console.log("ChronoDraw deployed to:", chronoDrawAddress);

  // Save deployment addresses
  const deploymentInfo = {
    network: await ethers.provider.getNetwork(),
    deployer: deployer.address,
    contracts: {
      DIDRegistry: didRegistryAddress,
      ChronoDraw: chronoDrawAddress,
    },
    timestamp: new Date().toISOString(),
  };

  console.log("Deployment completed!");
  console.log("Deployment info:", deploymentInfo);

  // Verify contracts on Etherscan (for mainnet)
  if (process.env.VERIFY_CONTRACTS === "true") {
    console.log("Verifying contracts on Etherscan...");

    try {
      await run("verify:verify", {
        address: didRegistryAddress,
        constructorArguments: [],
      });
      console.log("DIDRegistry verified");

      await run("verify:verify", {
        address: chronoDrawAddress,
        constructorArguments: [vrfCoordinator, subscriptionId, keyHash, platformWallet],
      });
      console.log("ChronoDraw verified");
    } catch (error) {
      console.error("Verification failed:", error);
    }
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

