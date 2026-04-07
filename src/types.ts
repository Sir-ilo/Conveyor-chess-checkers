export interface Team {
  id: string;
  name: string;
  player1: string;
  player2: string;
  points: number;
  position: number;
  category: string;
  initialCategory?: string;
  level: number;
  photoUrl?: string;
  createdBy: string;
  captainId: string;
  streak: number;
  revengeTrumps: number;
  shieldTrumps: number;
  shieldActive?: boolean;
  shieldTimeRemaining?: number; // in seconds
  shieldActivatedAt?: string; // ISO date
  leapOfFaithTrumps: number;
  monthlyMatches: number;
  lastDefendedAt?: string;
  isLocked: boolean;
  gatesOpen: boolean;
  hasKey: boolean;
  keyEarnedAt?: string;
  lastActivityAt: string;
  isBlocked?: boolean;
  hasPriority?: boolean;
  matchHistory: MatchHistory[];
  totalGames: number;
  wonGames: number;
  highestPosition: number;
  lowestPosition: number;
  underdogWins?: number;
  underdogVotedCount?: number;
  correctPredictionsCount?: number;
  votingStreak?: number;
  trumpsEarnedBreakdown?: {
    winStreak: number;
    monthlyGames: number;
    predictions: number;
  };
  lastMatchEffect?: 'up' | 'down' | 'defended' | 'failed';
  pendingUpdate?: {
    name?: string;
    player1?: string;
    player2?: string;
    photoUrl?: string;
    submittedAt: string;
  };
}

export interface MatchHistory {
  opponentName: string;
  result: string;
  date: string;
  wasWinner: boolean;
  isRevenge?: boolean;
}

export interface Challenge {
  id: string;
  challengerId: string;
  defenderId: string;
  challengerName: string;
  defenderName: string;
  status: 'pending' | 'accepted' | 'rejected' | 'played' | 'expired' | 'pending_validation' | 'conflict' | 'deleted' | 'disputed';
  createdAt: string;
  disputeReason?: string;
  disputedAt?: string;
  scheduledDate?: string;
  trunfoUsed?: 'revenge' | 'shield' | 'leap_of_faith';
  isRevenge?: boolean;
  winnerId?: string;
  result?: string;
  playedAt?: string;
  challengerUsedSubstitute?: boolean;
  defenderUsedSubstitute?: boolean;
  pendingResult?: {
    set1: string;
    set2: string;
    set3: string;
    winnerId: string;
    submittedBy: string;
    submittedAt: string;
    challengerUsedSubstitute?: boolean;
    defenderUsedSubstitute?: boolean;
  };
  disputedResults?: {
    teamId: string;
    set1: string;
    set2: string;
    set3: string;
    winnerId: string;
    timestamp: string;
    challengerUsedSubstitute?: boolean;
    defenderUsedSubstitute?: boolean;
  }[];
  matchDate?: string;
  matchTime?: string;
  matchCourt?: string;
  votes?: { [voterId: string]: string };
  voters?: string[];
  isUnderdog?: string | null;
  isPromotionMatch?: boolean;
  expiresAt?: string;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: 'admin' | 'player';
  teamId?: string;
  votingStreak?: number;
  correctPredictionsCount?: number;
  lastVotes?: { challengeId: string; teamId: string; isCorrect?: boolean }[];
}
