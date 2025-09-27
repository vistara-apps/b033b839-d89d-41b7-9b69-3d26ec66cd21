import { NextRequest, NextResponse } from 'next/server';
import { createPublicClient, http } from 'viem';
import { base } from 'viem/chains';

// Initialize Base client
const client = createPublicClient({
  chain: base,
  transport: http(process.env.BASE_RPC_URL || 'https://mainnet.base.org'),
});

// Contract address - should be set in environment variables
const CHRONODRAW_ADDRESS = process.env.NEXT_PUBLIC_CHRONODRAW_ADDRESS as `0x${string}`;

if (!CHRONODRAW_ADDRESS) {
  throw new Error('CHRONODRAW_ADDRESS environment variable is required');
}

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const drawId = parseInt(params.id);

    if (isNaN(drawId)) {
      return NextResponse.json(
        { error: 'Invalid draw ID' },
        { status: 400 }
      );
    }

    // In a real implementation, you would call the smart contract
    // const drawData = await client.readContract({
    //   address: CHRONODRAW_ADDRESS,
    //   abi: ChronoDrawABI,
    //   functionName: 'getDraw',
    //   args: [drawId],
    // });

    // Mock data for now
    const mockDraw = {
      drawId,
      organizer: '0x1234...5678',
      title: 'Weekly ETH Lottery',
      description: 'Win 1 ETH in our weekly verifiable lottery draw',
      prizePool: '1.0',
      entryFee: '0.01',
      maxEntries: 100,
      startTime: Date.now() - 86400000,
      endTime: Date.now() + 86400000 * 6,
      status: 'active',
      verificationRequirements: ['DID_VERIFICATION'],
      randomnessProofUrl: '',
      participantCount: 67,
      winner: null,
      payoutTransactionHash: null,
    };

    return NextResponse.json(mockDraw);
  } catch (error) {
    console.error('Error fetching draw:', error);
    return NextResponse.json(
      { error: 'Failed to fetch draw' },
      { status: 500 }
    );
  }
}

