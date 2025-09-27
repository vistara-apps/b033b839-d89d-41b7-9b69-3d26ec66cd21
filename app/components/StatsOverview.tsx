'use client';

import { TrendingUp, Users, Trophy, Zap } from 'lucide-react';
import { DrawStats } from '@/lib/types';
import { formatEth } from '@/lib/utils';

interface StatsOverviewProps {
  stats: DrawStats;
}

export function StatsOverview({ stats }: StatsOverviewProps) {
  const statItems = [
    {
      label: 'Total Draws',
      value: stats.totalDraws.toLocaleString(),
      icon: Trophy,
      color: 'text-accent',
      bgColor: 'bg-accent/10',
      borderColor: 'border-accent/20',
    },
    {
      label: 'Active Draws',
      value: stats.activeDraws.toLocaleString(),
      icon: Zap,
      color: 'text-green-400',
      bgColor: 'bg-green-500/10',
      borderColor: 'border-green-500/20',
    },
    {
      label: 'Total Prize Pool',
      value: formatEth(stats.totalPrizePool),
      icon: TrendingUp,
      color: 'text-blue-400',
      bgColor: 'bg-blue-500/10',
      borderColor: 'border-blue-500/20',
    },
    {
      label: 'Participants',
      value: stats.totalParticipants.toLocaleString(),
      icon: Users,
      color: 'text-purple-400',
      bgColor: 'bg-purple-500/10',
      borderColor: 'border-purple-500/20',
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      {statItems.map((item, index) => (
        <div
          key={item.label}
          className={`metric-card rounded-xl border ${item.borderColor} ${item.bgColor} animate-slide-up`}
          style={{ animationDelay: `${index * 100}ms` }}
        >
          <div className="flex items-center justify-between mb-3">
            <div className={`p-2 rounded-lg ${item.bgColor} border ${item.borderColor}`}>
              <item.icon className={`w-5 h-5 ${item.color}`} />
            </div>
            <div className="text-right">
              <div className={`text-2xl font-bold ${item.color}`}>
                {item.value}
              </div>
            </div>
          </div>
          <div className="text-sm text-muted">{item.label}</div>
        </div>
      ))}
    </div>
  );
}
