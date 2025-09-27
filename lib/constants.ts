export const DRAW_STATUS_COLORS = {
  upcoming: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  active: 'bg-green-500/20 text-green-400 border-green-500/30',
  completed: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
  cancelled: 'bg-red-500/20 text-red-400 border-red-500/30',
} as const;

export const VERIFICATION_STATUS_COLORS = {
  verified: 'bg-green-500/20 text-green-400 border-green-500/30',
  pending: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  failed: 'bg-red-500/20 text-red-400 border-red-500/30',
} as const;

export const MOCK_DRAWS = [
  {
    drawId: '1',
    organizerWalletAddress: '0x1234...5678',
    title: 'Weekly ETH Lottery',
    description: 'Win 1 ETH in our weekly verifiable lottery draw',
    prizePool: '1.0',
    entryFee: '0.01',
    maxEntries: 100,
    startTime: new Date('2024-01-15T10:00:00Z'),
    endTime: new Date('2024-01-22T10:00:00Z'),
    status: 'active' as const,
    verificationRequirements: ['DID Verification', 'Age 18+'],
    participantCount: 67,
  },
  {
    drawId: '2',
    organizerWalletAddress: '0x9876...5432',
    title: 'NFT Collection Giveaway',
    description: 'Win a rare NFT from the CryptoArt collection',
    prizePool: '0.5',
    entryFee: '0.005',
    maxEntries: 50,
    startTime: new Date('2024-01-20T15:00:00Z'),
    endTime: new Date('2024-01-25T15:00:00Z'),
    status: 'upcoming' as const,
    verificationRequirements: ['DID Verification'],
    participantCount: 0,
  },
  {
    drawId: '3',
    organizerWalletAddress: '0xabcd...efgh',
    title: 'Community Prize Draw',
    description: 'Monthly community lottery with multiple winners',
    prizePool: '2.5',
    entryFee: '0.02',
    maxEntries: 200,
    startTime: new Date('2024-01-01T00:00:00Z'),
    endTime: new Date('2024-01-10T23:59:59Z'),
    status: 'completed' as const,
    verificationRequirements: ['DID Verification', 'Community Member'],
    participantCount: 156,
    winnerAddress: '0xwinner...1234',
  },
];

export const MOCK_STATS = {
  totalDraws: 24,
  activeDraws: 3,
  totalPrizePool: '15.7',
  totalParticipants: 1247,
};
