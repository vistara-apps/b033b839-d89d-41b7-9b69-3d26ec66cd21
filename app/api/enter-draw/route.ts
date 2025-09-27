import { NextRequest, NextResponse } from 'next/server';
import { createWalletClient, http, parseEther } from 'viem';
import { base } from 'viem/chains';
import { privateKeyToAccount } from 'viem/accounts';

// Contract ABI - should be imported from a separate file
const ChronoDrawABI = [
  {
    inputs: [
      { internalType: 'uint256', name: '_drawId', type: 'uint256' },
      { internalType: 'bytes32', name: '_didToken', type: 'bytes32' },
    ],
    name: 'enterDraw',
    outputs: [],
    stateMutability: 'payable',
    type: 'function',
  },
];

// Contract address - should be set in environment variables
const CHRONODRAW_ADDRESS = process.env.NEXT_PUBLIC_CHRONODRAW_ADDRESS as `0x${string}`;

if (!CHRONODRAW_ADDRESS) {
  throw new Error('CHRONODRAW_ADDRESS environment variable is required');
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      drawId,
      entryFee,
      participantAddress,
      didToken,
    } = body;

    // Validate required fields
    if (!drawId || !entryFee || !participantAddress) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Convert entry fee to wei
    const entryFeeWei = parseEther(entryFee.toString());

    // In a production app, this would be called from the user's wallet
    // For now, we'll simulate it with a platform wallet
    const PLATFORM_PRIVATE_KEY = process.env.PLATFORM_PRIVATE_KEY as `0x${string}`;

    if (!PLATFORM_PRIVATE_KEY) {
      return NextResponse.json(
        { error: 'Platform wallet not configured' },
        { status: 500 }
      );
    }

    const account = privateKeyToAccount(PLATFORM_PRIVATE_KEY);

    const client = createWalletClient({
      account,
      chain: base,
      transport: http(process.env.BASE_RPC_URL || 'https://mainnet.base.org'),
    });

    // Call the smart contract
    const hash = await client.writeContract({
      address: CHRONODRAW_ADDRESS,
      abi: ChronoDrawABI,
      functionName: 'enterDraw',
      args: [
        BigInt(drawId),
        didToken || '0x0000000000000000000000000000000000000000000000000000000000000000',
      ],
      value: entryFeeWei,
    });

    // Wait for transaction confirmation
    const receipt = await client.waitForTransactionReceipt({ hash });

    return NextResponse.json({
      success: true,
      transactionHash: hash,
      blockNumber: receipt.blockNumber,
      participantAddress,
      drawId,
    });
  } catch (error) {
    console.error('Error entering draw:', error);
    return NextResponse.json(
      { error: 'Failed to enter draw', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

