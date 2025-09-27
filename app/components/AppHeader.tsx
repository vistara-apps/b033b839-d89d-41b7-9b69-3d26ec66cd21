'use client';

import { ConnectWallet, Wallet } from '@coinbase/onchainkit/wallet';
import { Name, Avatar } from '@coinbase/onchainkit/identity';
import { Trophy, Zap } from 'lucide-react';
import { useTheme } from './ThemeProvider';

export function AppHeader() {
  const { theme, setTheme } = useTheme();

  return (
    <header className="glass-card border-b border-border/50 sticky top-0 z-50 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Logo and Brand */}
          <div className="flex items-center space-x-3">
            <div className="relative">
              <div className="w-10 h-10 bg-gradient-to-br from-accent to-accent/70 rounded-lg flex items-center justify-center">
                <Trophy className="w-6 h-6 text-bg" />
              </div>
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full flex items-center justify-center">
                <Zap className="w-2.5 h-2.5 text-white" />
              </div>
            </div>
            <div>
              <h1 className="text-xl font-bold text-gradient">ChronoDraw</h1>
              <p className="text-xs text-muted">Verifiably Fair Draws</p>
            </div>
          </div>

          {/* Theme Selector */}
          <div className="hidden md:flex items-center space-x-2">
            <select
              value={theme}
              onChange={(e) => setTheme(e.target.value as any)}
              className="bg-surface border border-border rounded-lg px-3 py-1 text-sm text-fg focus:border-accent focus:ring-2 focus:ring-accent/20"
            >
              <option value="default">Finance</option>
              <option value="celo">Celo</option>
              <option value="solana">Solana</option>
              <option value="base">Base</option>
              <option value="coinbase">Coinbase</option>
            </select>
          </div>

          {/* Wallet Connection */}
          <div className="flex items-center space-x-4">
            <Wallet>
              <ConnectWallet>
                <div className="flex items-center space-x-2 bg-surface hover:bg-surface/80 border border-border rounded-lg px-4 py-2 transition-all duration-200">
                  <Avatar className="w-6 h-6" />
                  <Name className="text-sm font-medium" />
                </div>
              </ConnectWallet>
            </Wallet>
          </div>
        </div>
      </div>
    </header>
  );
}
