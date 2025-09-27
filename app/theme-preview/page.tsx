'use client';

import { useTheme } from '../components/ThemeProvider';
import { AppHeader } from '../components/AppHeader';
import { DrawCard } from '../components/DrawCard';
import { StatsOverview } from '../components/StatsOverview';
import { MOCK_DRAWS, MOCK_STATS } from '@/lib/constants';
import { Palette, Eye } from 'lucide-react';

export default function ThemePreviewPage() {
  const { theme, setTheme } = useTheme();

  const themes = [
    { id: 'default', name: 'Finance Pro', description: 'Dark navy with gold accents' },
    { id: 'celo', name: 'Celo', description: 'Black with yellow highlights' },
    { id: 'solana', name: 'Solana', description: 'Purple gradient theme' },
    { id: 'base', name: 'Base', description: 'Base blue official colors' },
    { id: 'coinbase', name: 'Coinbase', description: 'Coinbase brand colors' },
  ];

  return (
    <div className="min-h-screen">
      <AppHeader />
      
      <main className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center space-x-3 mb-4">
            <div className="w-12 h-12 bg-gradient-to-br from-accent to-accent/70 rounded-xl flex items-center justify-center">
              <Palette className="w-6 h-6 text-bg" />
            </div>
            <h1 className="text-4xl font-bold text-gradient">Theme Preview</h1>
          </div>
          <p className="text-lg text-muted max-w-2xl mx-auto">
            Explore different visual themes for ChronoDraw. Each theme is optimized 
            for different blockchain ecosystems and user preferences.
          </p>
        </div>

        {/* Theme Selector */}
        <div className="mb-12">
          <h2 className="text-2xl font-semibold text-fg mb-6 flex items-center space-x-2">
            <Eye className="w-6 h-6 text-accent" />
            <span>Available Themes</span>
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {themes.map((themeOption) => (
              <button
                key={themeOption.id}
                onClick={() => setTheme(themeOption.id as any)}
                className={`p-4 rounded-xl border-2 transition-all duration-200 text-left ${
                  theme === themeOption.id
                    ? 'border-accent bg-accent/10 shadow-glow'
                    : 'border-border bg-surface hover:border-accent/50'
                }`}
              >
                <div className="flex items-center space-x-3 mb-2">
                  <div className={`w-4 h-4 rounded-full ${
                    theme === themeOption.id ? 'bg-accent' : 'bg-muted'
                  }`} />
                  <h3 className="font-semibold text-fg">{themeOption.name}</h3>
                </div>
                <p className="text-sm text-muted">{themeOption.description}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Live Preview */}
        <div className="space-y-8">
          <h2 className="text-2xl font-semibold text-fg">Live Preview</h2>
          
          {/* Stats Preview */}
          <div>
            <h3 className="text-lg font-medium text-fg mb-4">Statistics Overview</h3>
            <StatsOverview stats={MOCK_STATS} />
          </div>

          {/* Cards Preview */}
          <div>
            <h3 className="text-lg font-medium text-fg mb-4">Draw Cards</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {MOCK_DRAWS.slice(0, 3).map((draw) => (
                <DrawCard
                  key={draw.drawId}
                  draw={draw}
                  variant={draw.status}
                />
              ))}
            </div>
          </div>

          {/* Color Palette */}
          <div>
            <h3 className="text-lg font-medium text-fg mb-4">Color Palette</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {[
                { name: 'Background', class: 'bg-bg', var: '--color-bg' },
                { name: 'Foreground', class: 'bg-fg', var: '--color-fg' },
                { name: 'Accent', class: 'bg-accent', var: '--color-accent' },
                { name: 'Surface', class: 'bg-surface', var: '--color-surface' },
                { name: 'Border', class: 'bg-border', var: '--color-border' },
                { name: 'Muted', class: 'bg-muted', var: '--color-muted' },
              ].map((color) => (
                <div key={color.name} className="text-center">
                  <div className={`w-full h-16 rounded-lg ${color.class} border border-border mb-2`} />
                  <div className="text-sm font-medium text-fg">{color.name}</div>
                  <div className="text-xs text-muted font-mono">{color.var}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Component Variants */}
          <div>
            <h3 className="text-lg font-medium text-fg mb-4">Button Variants</h3>
            <div className="flex flex-wrap gap-4">
              <button className="btn-primary">Primary Button</button>
              <button className="btn-secondary">Secondary Button</button>
              <button className="btn-outline">Outline Button</button>
            </div>
          </div>

          {/* Status Badges */}
          <div>
            <h3 className="text-lg font-medium text-fg mb-4">Status Badges</h3>
            <div className="flex flex-wrap gap-3">
              <span className="status-verified">Verified</span>
              <span className="status-pending">Pending</span>
              <span className="status-failed">Failed</span>
              <span className="status-badge bg-blue-500/20 text-blue-400 border-blue-500/30">Active</span>
              <span className="status-badge bg-gray-500/20 text-gray-400 border-gray-500/30">Completed</span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
