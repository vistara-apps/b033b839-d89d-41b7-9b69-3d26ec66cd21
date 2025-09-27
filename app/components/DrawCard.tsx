'use client';

import { Clock, Users, Shield, Trophy, ExternalLink } from 'lucide-react';
import { Draw } from '@/lib/types';
import { formatEth, formatDate, getTimeRemaining, calculateOdds } from '@/lib/utils';
import { DRAW_STATUS_COLORS } from '@/lib/constants';

interface DrawCardProps {
  draw: Draw;
  variant?: 'upcoming' | 'active' | 'completed';
  onEnter?: (drawId: string) => void;
  onView?: (drawId: string) => void;
}

export function DrawCard({ draw, variant = 'active', onEnter, onView }: DrawCardProps) {
  const isActive = draw.status === 'active';
  const isCompleted = draw.status === 'completed';
  const timeRemaining = getTimeRemaining(draw.endTime);
  const odds = calculateOdds(draw.participantCount, draw.maxEntries);

  return (
    <div className="metric-card rounded-xl border-gradient animate-fade-in group">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-2">
            <h3 className="text-lg font-semibold text-fg group-hover:text-accent transition-colors duration-200">
              {draw.title}
            </h3>
            <span className={`status-badge ${DRAW_STATUS_COLORS[draw.status]}`}>
              {draw.status}
            </span>
          </div>
          <p className="text-sm text-muted line-clamp-2">{draw.description}</p>
        </div>
        <div className="flex items-center space-x-1 text-accent">
          <Trophy className="w-5 h-5" />
          <span className="font-bold">{formatEth(draw.prizePool)}</span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="bg-bg/50 rounded-lg p-3">
          <div className="flex items-center space-x-2 mb-1">
            <Users className="w-4 h-4 text-accent" />
            <span className="text-xs text-muted">Participants</span>
          </div>
          <div className="text-lg font-semibold text-fg">
            {draw.participantCount}/{draw.maxEntries}
          </div>
          <div className="text-xs text-muted">Win odds: {odds}</div>
        </div>

        <div className="bg-bg/50 rounded-lg p-3">
          <div className="flex items-center space-x-2 mb-1">
            <Clock className="w-4 h-4 text-accent" />
            <span className="text-xs text-muted">
              {isCompleted ? 'Ended' : 'Time Left'}
            </span>
          </div>
          <div className="text-lg font-semibold text-fg">
            {isCompleted ? formatDate(draw.endTime) : timeRemaining}
          </div>
          <div className="text-xs text-muted">
            Entry: {formatEth(draw.entryFee)}
          </div>
        </div>
      </div>

      {/* Verification Requirements */}
      <div className="mb-4">
        <div className="flex items-center space-x-2 mb-2">
          <Shield className="w-4 h-4 text-accent" />
          <span className="text-xs text-muted">Requirements</span>
        </div>
        <div className="flex flex-wrap gap-1">
          {draw.verificationRequirements.map((req, index) => (
            <span
              key={index}
              className="px-2 py-1 bg-accent/10 text-accent text-xs rounded-full border border-accent/20"
            >
              {req}
            </span>
          ))}
        </div>
      </div>

      {/* Winner Display (for completed draws) */}
      {isCompleted && draw.winnerAddress && (
        <div className="mb-4 p-3 bg-green-500/10 border border-green-500/20 rounded-lg">
          <div className="flex items-center space-x-2 mb-1">
            <Trophy className="w-4 h-4 text-green-400" />
            <span className="text-sm font-medium text-green-400">Winner</span>
          </div>
          <div className="text-sm text-fg font-mono">
            {draw.winnerAddress.slice(0, 10)}...{draw.winnerAddress.slice(-8)}
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex space-x-3">
        {isActive && onEnter && (
          <button
            onClick={() => onEnter(draw.drawId)}
            className="btn-primary flex-1 flex items-center justify-center space-x-2"
          >
            <span>Enter Draw</span>
            <ExternalLink className="w-4 h-4" />
          </button>
        )}
        
        <button
          onClick={() => onView?.(draw.drawId)}
          className={`${isActive ? 'btn-outline' : 'btn-primary flex-1'} flex items-center justify-center space-x-2`}
        >
          <span>{isActive ? 'View Details' : 'View Draw'}</span>
          <ExternalLink className="w-4 h-4" />
        </button>
      </div>

      {/* Progress Bar */}
      <div className="mt-4">
        <div className="flex justify-between text-xs text-muted mb-1">
          <span>Progress</span>
          <span>{Math.round((draw.participantCount / draw.maxEntries) * 100)}%</span>
        </div>
        <div className="w-full bg-bg/50 rounded-full h-2">
          <div
            className="bg-gradient-to-r from-accent to-accent/70 h-2 rounded-full transition-all duration-500"
            style={{ width: `${(draw.participantCount / draw.maxEntries) * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
}
