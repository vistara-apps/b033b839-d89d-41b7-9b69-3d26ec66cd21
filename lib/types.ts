export interface Draw {
  drawId: string;
  organizerWalletAddress: string;
  title: string;
  description: string;
  prizePool: string;
  entryFee: string;
  maxEntries: number;
  startTime: Date;
  endTime: Date;
  status: 'upcoming' | 'active' | 'completed' | 'cancelled';
  verificationRequirements: string[];
  randomnessProofUrl?: string;
  participantCount: number;
  winnerAddress?: string;
}

export interface Participant {
  participantId: string;
  drawId: string;
  userWalletAddress: string;
  entryTimestamp: Date;
  verificationStatus: 'verified' | 'pending' | 'failed';
  didToken?: string;
}

export interface Winner {
  winnerId: string;
  drawId: string;
  participantId: string;
  payoutTransactionHash: string;
  prizeAmount: string;
}

export interface DrawStats {
  totalDraws: number;
  activeDraws: number;
  totalPrizePool: string;
  totalParticipants: number;
}

export type DrawStatus = 'upcoming' | 'active' | 'completed' | 'cancelled';
export type VerificationStatus = 'verified' | 'pending' | 'failed';
