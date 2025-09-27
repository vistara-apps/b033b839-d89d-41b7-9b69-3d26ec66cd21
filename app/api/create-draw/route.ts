import { NextRequest, NextResponse } from 'next/server';
import { createWalletClient, http, parseEther } from 'viem';
import { base } from 'viem/chains';
import { privateKeyToAccount } from 'viem/accounts';

// Contract ABI - should be imported from a separate file
const ChronoDrawABI = [
  {
    inputs: [
      { internalType: 'string', name: '_title', type: 'string' },
      { internalType: 'string', name: '_description', type: 'string' },
      { internalType: 'uint256', name: '_prizePool', type: 'uint256' },
      { internalType: 'uint256', name: '_entryFee', type: 'uint256' },
      { internalType: 'uint256', name: '_maxEntries', type: 'uint256' },
      { internalType: 'uint256', name: '_startTime', type: 'uint256' },
      { internalType: 'uint256', name: '_endTime', type: 'uint256' },
      { internalType: 'bytes32', name: '_verificationRequirements', type: 'bytes32' },
    ],
    name: 'createDraw',
    outputs: [{ internalType: 'uint256', name: '', type: 'uint256' }],
    stateMutability: 'payable',
    type: 'function',
  },
];

// Contract address - should be set in environment variables
const CHRONODRAW_ADDRESS = process.env.NEXT_PUBLIC_CHRONODRAW_ADDRESS as `0x${string}`;

if (!CHRONODRAW_ADDRESS) {
  throw new Error('CHRONODRAW_ADDRESS environment variable is required');
}

// Platform wallet for signing transactions
const PLATFORM_PRIVATE_KEY = process.env.PLATFORM_PRIVATE_KEY as `0x${string}`;

if (!PLATFORM_PRIVATE_KEY) {
  throw new Error('PLATFORM_PRIVATE_KEY environment variable is required');
}

const account = privateKeyToAccount(PLATFORM_PRIVATE_KEY);

const client = createWalletClient({
  account,
  chain: base,
  transport: http(process.env.BASE_RPC_URL || 'https://mainnet.base.org'),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      title,
      description,
      prizePool,
      entryFee,
      maxEntries,
      startTime,
      endTime,
      verificationRequirements,
      organizerAddress,
    } = body;

    // Validate required fields
    if (!title || !description || !prizePool || !entryFee || !maxEntries || !startTime || !endTime) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Convert verification requirements to bytes32 bitmask
    let verificationMask = BigInt(0);
    if (verificationRequirements && Array.isArray(verificationRequirements)) {
      verificationRequirements.forEach((req: string) => {
        switch (req) {
          case 'DID_VERIFICATION':
            verificationMask |= BigInt(1) << BigInt(0);
            break;
          case 'AGE_18_PLUS':
            verificationMask |= BigInt(1) << BigInt(1);
            break;
          case 'COMMUNITY_MEMBER':
            verificationMask |= BigInt(1) << BigInt(2);
            break;
          case 'KYC_VERIFIED':
            verificationMask |= BigInt(1) << BigInt(3);
            break;
          case 'UNIQUE_WALLET':
            verificationMask |= BigInt(1) << BigInt(4);
            break;
        }
      });
    }

    // Convert values to proper types
    const prizePoolWei = parseEther(prizePool.toString());
    const entryFeeWei = parseEther(entryFee.toString());
    const startTimeUnix = Math.floor(new Date(startTime).getTime() / 1000);
    const endTimeUnix = Math.floor(new Date(endTime).getTime() / 1000);

    // Call the smart contract
    const hash = await client.writeContract({
      address: CHRONODRAW_ADDRESS,
      abi: ChronoDrawABI,
      functionName: 'createDraw',
      args: [
        title,
        description,
        prizePoolWei,
        entryFeeWei,
        BigInt(maxEntries),
        BigInt(startTimeUnix),
        BigInt(endTimeUnix),
        `0x${verificationMask.toString(16).padStart(64, '0')}`,
      ],
      value: prizePoolWei, // Organizer must deposit the prize pool
    });

    // Wait for transaction confirmation
    const receipt = await client.waitForTransactionReceipt({ hash });

    // Extract draw ID from transaction logs (would need to parse logs in production)
    // For now, return a mock draw ID
    const drawId = Math.floor(Math.random() * 10000);

    return NextResponse.json({
      success: true,
      drawId,
      transactionHash: hash,
      blockNumber: receipt.blockNumber,
    });
  } catch (error) {
    console.error('Error creating draw:', error);
    return NextResponse.json(
      { error: 'Failed to create draw', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

